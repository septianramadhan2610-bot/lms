import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";

export async function POST() {
  try {
    console.log("=== MULAI CREATE ADMIN ===");

    // Connect MongoDB
    await connectDB();

    console.log("=== MONGODB TERHUBUNG ===");

    const name = "Administrator";
    const username = "admin";
    const email = "admin@gmail.com";
    const password = "admin123";

    // Cek apakah akun sudah ada
    const existingUser = await User.findOne({
      $or: [
        { username },
        { email },
      ],
    });

    console.log(
      "USER LAMA:",
      existingUser
        ? {
            username: existingUser.username,
            email: existingUser.email,
            role: existingUser.role,
          }
        : null
    );

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Username atau email sudah digunakan",
        },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // Buat Admin
    const admin = await User.create({
      name,
      username,
      email,
      password: hashedPassword,
      role: "ADMIN",
    });

    console.log("=== ADMIN BERHASIL DIBUAT ===");
    console.log({
      id: admin._id.toString(),
      username: admin.username,
      email: admin.email,
      role: admin.role,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Akun ADMIN berhasil dibuat",
        user: {
          id: admin._id.toString(),
          name: admin.name,
          username: admin.username,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("=== CREATE ADMIN ERROR ===");
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal membuat akun ADMIN",
      },
      { status: 500 }
    );
  }
}