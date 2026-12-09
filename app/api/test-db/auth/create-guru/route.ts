import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";

export async function POST() {
  try {
    await connectDB();

    const name = "Budi Setiawan";
    const username = "guru";
    const email = "guru@sekolah.id";
    const password = "guru123";

    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Akun guru sudah tersedia" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const guru = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
      role: "GURU",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Akun GURU berhasil dibuat",
        user: {
          id: guru._id.toString(),
          name: guru.name,
          username: guru.username,
          email: guru.email,
          role: guru.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE GURU ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal membuat akun GURU" },
      { status: 500 }
    );
  }
}
