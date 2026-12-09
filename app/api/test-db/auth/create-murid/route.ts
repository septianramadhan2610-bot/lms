import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";

export async function POST() {
  try {
    await connectDB();

    const name = "Budi Santoso";
    const username = "murid";
    const email = "murid@sekolah.id";
    const password = "murid123";

    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Akun murid sudah tersedia" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const murid = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
      role: "MURID",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Akun MURID berhasil dibuat",
        user: {
          id: murid._id.toString(),
          name: murid.name,
          username: murid.username,
          email: murid.email,
          role: murid.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE MURID ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal membuat akun MURID" },
      { status: 500 }
    );
  }
}
