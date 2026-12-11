import mongoose from "mongoose";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { connectDB } from "../../../../lib/mongodb";
import DataMaster from "../../../../models/DataMaster";
import User from "../../../../models/User";

type StudentToken = JwtPayload & { id: string; role: string };

function getStudentId(request: Request) {
  const token = request.headers.get("cookie")
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="))
    ?.slice("token=".length);
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET belum dikonfigurasi.");
  if (!token) return null;

  try {
    const payload = jwt.verify(decodeURIComponent(token), secret);
    if (typeof payload !== "object" || !("id" in payload) || !("role" in payload)) return null;
    const studentPayload = payload as StudentToken;
    if (studentPayload.role !== "MURID" || !mongoose.Types.ObjectId.isValid(studentPayload.id)) return null;
    return studentPayload.id;
  } catch {
    return null;
  }
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const studentId = getStudentId(request);
    if (!studentId) {
      return Response.json({ success: false, message: "Silakan masuk dengan akun siswa." }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ _id: studentId, role: "MURID" }).select("name email phone classId className");
    if (!user) {
      return Response.json({ success: false, message: "Akun siswa tidak ditemukan." }, { status: 404 });
    }

    const linkedRecord = await DataMaster.findOne({ category: "Siswa", accountId: user._id }).select("detail classId");
    const existingRecord = linkedRecord
      ? null
      : await DataMaster.findOne({ category: "Siswa", name: new RegExp(`^${escapeRegExp(user.name)}$`, "i") }).select("detail classId");
    const className = user.className || linkedRecord?.detail || existingRecord?.detail || "";

    return Response.json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        classId: user.classId?.toString() || linkedRecord?.classId?.toString() || existingRecord?.classId?.toString() || "",
        className,
      },
    });
  } catch (error) {
    console.error("GET Student Profile Error:", error);
    return Response.json({ success: false, message: "Gagal memuat profil siswa." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const studentId = getStudentId(request);
    if (!studentId) {
      return Response.json({ success: false, message: "Silakan masuk dengan akun siswa." }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ _id: studentId, role: "MURID" });
    if (!user) {
      return Response.json({ success: false, message: "Akun siswa tidak ditemukan." }, { status: 404 });
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : user.name;
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : user.email;
    const phone = typeof body.phone === "string" ? body.phone.trim() : user.phone || "";
    const classId = typeof body.classId === "string" ? body.classId : "";

    if (!name || !email || !classId || !mongoose.Types.ObjectId.isValid(classId)) {
      return Response.json({ success: false, message: "Nama, email, dan kelas aktif wajib dipilih." }, { status: 400 });
    }

    const duplicateEmail = await User.findOne({ _id: { $ne: user._id }, email }).select("_id");
    if (duplicateEmail) {
      return Response.json({ success: false, message: "Email sudah digunakan akun lain." }, { status: 409 });
    }

    const classroom = await DataMaster.findOne({ _id: classId, category: "Kelas", status: "Aktif" });
    if (!classroom) {
      return Response.json({ success: false, message: "Kelas tidak ditemukan atau sudah tidak aktif." }, { status: 404 });
    }

    let studentRecord = await DataMaster.findOne({ category: "Siswa", accountId: user._id });
    if (!studentRecord) {
      const existingRecords = await DataMaster.find({
        category: "Siswa",
        name: new RegExp(`^${escapeRegExp(user.name)}$`, "i"),
      }).limit(2);
      if (existingRecords.length > 1) {
        return Response.json({
          success: false,
          message: "Ada beberapa data siswa dengan nama yang sama. Minta admin menautkan akun siswa terlebih dahulu.",
        }, { status: 409         });
      }
      studentRecord = existingRecords[0] ?? null;
      if (studentRecord?.accountId && studentRecord.accountId.toString() !== user._id.toString()) {
        return Response.json({
          success: false,
          message: "Data siswa dengan nama ini sudah tertaut ke akun lain. Minta admin memeriksa Data Master.",
        }, { status: 409 });
      }
    }

    user.name = name;
    user.email = email;
    user.phone = phone;
    user.classId = classroom._id;
    user.className = classroom.name;
    await user.save();

    if (studentRecord) {
      studentRecord.accountId = user._id;
      studentRecord.name = name;
      studentRecord.detail = classroom.name;
      studentRecord.classId = classroom._id;
      await studentRecord.save();
    } else {
      await DataMaster.create({
        category: "Siswa",
        accountId: user._id,
        name,
        detail: classroom.name,
        status: "Aktif",
      });
    }

    return Response.json({
      success: true,
      message: "Profil dan kelas berhasil disinkronkan.",
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        classId: classroom._id.toString(),
        className: classroom.name,
      },
    });
  } catch (error) {
    console.error("PATCH Student Profile Error:", error);
    return Response.json({ success: false, message: "Gagal menyimpan profil dan kelas siswa." }, { status: 500 });
  }
}
