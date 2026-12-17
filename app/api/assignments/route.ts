import jwt, { type JwtPayload } from "jsonwebtoken";
import Assignment from "../../../models/Assignment";
import DataMaster from "../../../models/DataMaster";
import Submission from "../../../models/Submission";
import User from "../../../models/User";
import { connectDB } from "../../../lib/mongodb";

type AuthPayload = JwtPayload & { id: string; role: string };

function getPayload(request: Request) {
  const token = request.headers.get("cookie")
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="))
    ?.slice("token=".length);
  const secret = process.env.JWT_SECRET;
  if (!secret || !token) return null;

  try {
    const payload = jwt.verify(decodeURIComponent(token), secret);
    return typeof payload === "object" ? payload as AuthPayload : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const payload = getPayload(request);
    if (!payload?.id || payload.role !== "GURU") {
      return Response.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const classroom = typeof body.classroom === "string" ? body.classroom.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const dueDate = typeof body.dueDate === "string"
      ? new Date(`${body.dueDate}T23:59:59.999Z`)
      : new Date("");

    if (!title || !subject || !classroom || !description || Number.isNaN(dueDate.getTime())) {
      return Response.json({ success: false, message: "Judul, mata pelajaran, kelas, instruksi, dan tenggat wajib diisi." }, { status: 400 });
    }

    const isForAllClasses = classroom.toLowerCase() === "semua kelas";
    const escapedClassroom = classroom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const classroomRecord = isForAllClasses
      ? null
      : await DataMaster.findOne({
          category: "Kelas",
          name: new RegExp(`^${escapedClassroom}$`, "i"),
          status: "Aktif",
        }).select("_id name");
    if (!isForAllClasses && !classroomRecord) {
      return Response.json({ success: false, message: "Kelas tidak ditemukan atau tidak aktif." }, { status: 404 });
    }
    const assignment = await Assignment.create({
      title,
      subject,
      classroom,
      classId: classroomRecord?._id,
      description,
      dueDate,
      createdBy: payload.id,
    });

    return Response.json({ success: true, message: "Tugas berhasil dikirim.", data: assignment }, { status: 201 });
  } catch (error) {
    console.error("POST Assignment Error:", error);
    return Response.json({ success: false, message: "Gagal mengirim tugas." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const payload = getPayload(request);
    if (!payload?.id || payload.role !== "MURID") {
      return Response.json({ success: false, message: "Silakan masuk dengan akun siswa." }, { status: 401 });
    }

    await connectDB();
    const student = await User.findById(payload.id).select("name classId className");
    if (!student) {
      return Response.json({ success: false, message: "Akun siswa tidak ditemukan." }, { status: 404 });
    }

    const escapedName = String(student.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const studentRecord = await DataMaster.findOne({
      category: "Siswa",
      $or: [
        { accountId: student._id },
        { name: new RegExp(`^${escapedName}$`, "i") },
      ],
      status: "Aktif",
    }).select("detail classId");

    let classroomId = student.classId || studentRecord?.classId;
    let classroomName = student.className || studentRecord?.detail;

    if (!classroomId && classroomName) {
      const classroomRecord = await DataMaster.findOne({
        category: "Kelas",
        name: new RegExp(`^${String(classroomName).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
        status: "Aktif",
      }).select("_id name");
      if (classroomRecord) {
        classroomId = classroomRecord._id;
        classroomName = classroomRecord.name;
      }
    }

    if (classroomId || classroomName) {
      const updates: Record<string, unknown> = {};
      if (classroomId) updates.classId = classroomId;
      if (classroomName) updates.className = classroomName;
      await User.updateOne({ _id: student._id }, { $set: updates });
    }

    const allClassesName = /^Semua Kelas$/i;
    const filter: Record<string, unknown> = classroomId
      ? { $or: [
          { classId: classroomId },
          { classroom: allClassesName },
          ...(classroomName ? [{ classroom: new RegExp(`^${String(classroomName).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }] : []),
        ] }
      : classroomName
        ? { $or: [
            { classroom: allClassesName },
            { classroom: new RegExp(`^${String(classroomName).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
          ] }
        : {};

    const assignments = await Assignment.find(filter).sort({ dueDate: 1, createdAt: -1 });
    const submissions = await Submission.find({
      studentId: student._id,
      assignmentId: { $in: assignments.map((assignment) => assignment._id) },
    }).select("assignmentId fileName submittedAt");
    const submissionsByAssignment = new Map(
      submissions.map((submission) => [submission.assignmentId.toString(), submission])
    );
    const data = assignments.map((assignment) => ({
      ...assignment.toObject(),
      submission: submissionsByAssignment.get(assignment._id.toString()) ?? null,
    }));
    return Response.json({ success: true, data });
  } catch (error) {
    console.error("GET Assignment Error:", error);
    return Response.json({ success: false, message: "Gagal memuat tugas." }, { status: 500 });
  }
}
