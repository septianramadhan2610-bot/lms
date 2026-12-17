import jwt, { type JwtPayload } from "jsonwebtoken";
import mongoose from "mongoose";
import Assignment from "../../../../../models/Assignment";
import DataMaster from "../../../../../models/DataMaster";
import Submission from "../../../../../models/Submission";
import User from "../../../../../models/User";
import { connectDB } from "../../../../../lib/mongodb";

type AuthPayload = JwtPayload & { id: string; role: string };
type RouteContext = { params: Promise<{ assignmentId: string }> };

function getStudentId(request: Request) {
  const token = request.headers.get("cookie")
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="))
    ?.slice("token=".length);
  const secret = process.env.JWT_SECRET;
  if (!secret || !token) return null;

  try {
    const payload = jwt.verify(decodeURIComponent(token), secret);
    if (typeof payload !== "object") return null;
    const auth = payload as AuthPayload;
    return auth.role === "MURID" && mongoose.Types.ObjectId.isValid(auth.id)
      ? auth.id
      : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const studentId = getStudentId(request);
    if (!studentId) {
      return Response.json({ success: false, message: "Silakan masuk dengan akun murid." }, { status: 401 });
    }

    const { assignmentId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return Response.json({ success: false, message: "ID tugas tidak valid." }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return Response.json({ success: false, message: "Pilih file jawaban terlebih dahulu." }, { status: 400 });
    }

    const allowedTypes = new Set([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ]);
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !["pdf", "doc", "docx", "jpg", "jpeg", "png"].includes(extension) || !allowedTypes.has(file.type)) {
      return Response.json({ success: false, message: "Format file harus PDF, DOC, DOCX, JPG, atau PNG." }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return Response.json({ success: false, message: "Ukuran file maksimal 10 MB." }, { status: 413 });
    }

    await connectDB();
    const assignment = await Assignment.findById(assignmentId).select("classId classroom dueDate");
    if (!assignment) {
      return Response.json({ success: false, message: "Tugas tidak ditemukan." }, { status: 404 });
    }

    const student = await User.findById(studentId).select("name classId className");
    if (!student) {
      return Response.json({ success: false, message: "Akun murid tidak ditemukan." }, { status: 404 });
    }

    const escapedName = String(student.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const studentRecord = await DataMaster.findOne({
      category: "Siswa",
      $or: [{ accountId: student._id }, { name: new RegExp(`^${escapedName}$`, "i") }],
      status: "Aktif",
    }).select("detail classId");
    const studentClassId = student.classId || studentRecord?.classId;
    const studentClassName = student.className || studentRecord?.detail;
    const forAllClasses = /^Semua Kelas$/i.test(assignment.classroom);
    const sameClass = assignment.classId && studentClassId
      ? assignment.classId.toString() === studentClassId.toString()
      : Boolean(studentClassName && assignment.classroom.toLowerCase() === studentClassName.toLowerCase());

    if (!forAllClasses && !sameClass) {
      return Response.json({ success: false, message: "Tugas ini bukan untuk kelas akun murid ini." }, { status: 403 });
    }
    if (assignment.dueDate.getTime() < Date.now()) {
      return Response.json({ success: false, message: "Tenggat pengumpulan tugas sudah lewat." }, { status: 409 });
    }

    const submission = await Submission.findOneAndUpdate(
      { assignmentId: assignment._id, studentId: student._id },
      {
        $set: {
          fileName: file.name,
          contentType: file.type,
          fileData: Buffer.from(await file.arrayBuffer()),
          submittedAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).select("fileName submittedAt");

    return Response.json({
      success: true,
      message: "Jawaban berhasil dikirim.",
      data: { fileName: submission.fileName, submittedAt: submission.submittedAt },
    });
  } catch (error) {
    console.error("POST Assignment Submission Error:", error);
    return Response.json({ success: false, message: "Gagal mengirim jawaban." }, { status: 500 });
  }
}
