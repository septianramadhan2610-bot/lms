import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";

type ManagedRole = "ADMIN" | "GURU";

function isManagedRole(role: unknown): role is ManagedRole {
  return role === "ADMIN" || role === "GURU";
}

export async function GET(request: Request) {
  try {
    await connectDB();

    const requestedRole = new URL(request.url).searchParams.get("role") || "ADMIN";
    if (!isManagedRole(requestedRole)) {
      return Response.json({ success: false, message: "Role yang diminta tidak valid" }, { status: 400 });
    }

    const users = await User.find({ role: requestedRole })
      .select("name username email role createdAt updatedAt")
      .sort({ createdAt: -1 });
    return Response.json({ success: true, data: users });
  } catch (error) {
    console.error("GET Managed Users Error:", error);
    return Response.json({ success: false, message: "Gagal mengambil data pengguna" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim().toLowerCase();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === undefined ? "ADMIN" : body.role;

    if (!isManagedRole(role)) {
      return Response.json({ success: false, message: "Role yang dipilih tidak valid" }, { status: 400 });
    }

    if (!name || !username || !email || !password) {
      return Response.json({ success: false, message: `Nama, username, email, dan password wajib diisi` }, { status: 400 });
    }
    if (password.length < 6) {
      return Response.json({ success: false, message: "Password minimal 6 karakter" }, { status: 400 });
    }

    const duplicate = await User.findOne({ $or: [{ username }, { email }] });
    if (duplicate) {
      return Response.json({ success: false, message: "Username atau email sudah digunakan" }, { status: 409 });
    }

    const user = await User.create({
      name,
      username,
      email,
      password: await bcrypt.hash(password, 10),
      role,
    });

    return Response.json({
      success: true,
      message: `${role === "ADMIN" ? "Administrator" : "Guru"} berhasil ditambahkan`,
      data: { _id: user._id, name: user.name, username: user.username, email: user.email, role: user.role },
    }, { status: 201 });
  } catch (error) {
    console.error("POST Managed User Error:", error);
    return Response.json({ success: false, message: "Gagal menambahkan pengguna" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { id, name, username, email, password } = body;
    const role = body.role === undefined ? "ADMIN" : body.role;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: "ID administrator tidak valid" }, { status: 400 });
    }
    if (!isManagedRole(role)) {
      return Response.json({ success: false, message: "Role yang dipilih tidak valid" }, { status: 400 });
    }

    const current = await User.findOne({ _id: id, role });
    if (!current) {
      return Response.json({ success: false, message: "Pengguna tidak ditemukan" }, { status: 404 });
    }

    const normalizedName = name !== undefined ? String(name).trim() : current.name;
    const normalizedUsername = username !== undefined ? String(username).trim().toLowerCase() : current.username;
    const normalizedEmail = email !== undefined ? String(email).trim().toLowerCase() : current.email;

    if (!normalizedName || !normalizedUsername || !normalizedEmail) {
      return Response.json({ success: false, message: "Nama, username, dan email wajib diisi" }, { status: 400 });
    }

    const duplicate = await User.findOne({
      _id: { $ne: id },
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    });
    if (duplicate) {
      return Response.json({ success: false, message: "Username atau email sudah digunakan" }, { status: 409 });
    }

    const update: Record<string, unknown> = {
      name: normalizedName,
      username: normalizedUsername,
      email: normalizedEmail,
      role,
    };

    if (password !== undefined && String(password).length > 0) {
      if (String(password).length < 6) {
        return Response.json({ success: false, message: "Password minimal 6 karakter" }, { status: 400 });
      }
      update.password = await bcrypt.hash(String(password), 10);
    }

    const updated = await User.findByIdAndUpdate(id, update, { new: true, runValidators: true })
      .select("name username email role createdAt updatedAt");

    return Response.json({
      success: true,
      message: `${role === "ADMIN" ? "Administrator" : "Guru"} berhasil diperbarui`,
      data: updated,
    });
  } catch (error) {
    console.error("PATCH Managed User Error:", error);
    return Response.json({ success: false, message: "Gagal memperbarui pengguna" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const role = searchParams.get("role") || "ADMIN";

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: "ID administrator tidak valid" }, { status: 400 });
    }
    if (!isManagedRole(role)) {
      return Response.json({ success: false, message: "Role yang diminta tidak valid" }, { status: 400 });
    }

    if (role === "ADMIN" && await User.countDocuments({ role: "ADMIN" }) <= 1) {
      return Response.json({ success: false, message: "Minimal harus tersisa satu akun administrator" }, { status: 400 });
    }

    const deleted = await User.findOneAndDelete({ _id: id, role });
    if (!deleted) {
      return Response.json({ success: false, message: "Pengguna tidak ditemukan" }, { status: 404 });
    }

    return Response.json({ success: true, message: `${role === "ADMIN" ? "Administrator" : "Guru"} berhasil dihapus` });
  } catch (error) {
    console.error("DELETE Managed User Error:", error);
    return Response.json({ success: false, message: "Gagal menghapus pengguna" }, { status: 500 });
  }
}
