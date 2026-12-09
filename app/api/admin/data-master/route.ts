
import DataMaster from "../../../../models/DataMaster";
import mongoose from "mongoose";
import { connectDB } from "../../../../lib/mongodb";
// GET: Mengambil data dari MongoDB
export async function GET(request: Request) {
  try {
    await connectDB();

  
const { searchParams } = new URL(request.url);
const category = searchParams.get("category");

const allowedCategories = [
  "Siswa",
  "Guru",
  "Kelas",
  "Mata Pelajaran",
] as const;

type DataCategory = (typeof allowedCategories)[number];

if (
  category &&
  !allowedCategories.includes(category as DataCategory)
) {
  return Response.json(
    {
      success: false,
      message: "Kategori tidak valid",
    },
    { status: 400 }
  );
}

const filter: { category?: DataCategory } = category
  ? { category: category as DataCategory }
  : {};

const data = await DataMaster.find(filter).sort({
  createdAt: -1,
});


    return Response.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("GET Data Master Error:", error);

    return Response.json(
      {
        success: false,
        message: "Gagal mengambil data",
      },
      { status: 500 }
    );
  }
}

// POST: Menambahkan data baru
export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    const { category, name, detail, status } = body;

    if (!category || !name || !detail) {
      return Response.json(
        {
          success: false,
          message: "Kategori, nama, dan detail wajib diisi",
        },
        { status: 400 }
      );
    }

    const allowedCategories = [
      "Siswa",
      "Guru",
      "Kelas",
      "Mata Pelajaran",
    ];

    if (!allowedCategories.includes(category)) {
      return Response.json(
        {
          success: false,
          message: "Kategori tidak valid",
        },
        { status: 400 }
      );
    }

    const newData = await DataMaster.create({
      category,
      name,
      detail,
      status: status || "Aktif",
    });

    return Response.json(
      {
        success: true,
        message: "Data berhasil ditambahkan",
        data: newData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Data Master Error:", error);

    return Response.json(
      {
        success: false,
        message: "Gagal menambahkan data",
      },
      { status: 500 }
    );
  }
}

// PATCH: Mengubah data
export async function PATCH(request: Request) {
  try {
    await connectDB();

    const body = await request.json();
    const { id, category, name, detail, status } = body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        {
          success: false,
          message: "ID data tidak valid",
        },
        { status: 400 }
      );
    }

    const updatedData = await DataMaster.findByIdAndUpdate(
      id,
      {
        ...(category !== undefined && { category }),
        ...(name !== undefined && { name }),
        ...(detail !== undefined && { detail }),
        ...(status !== undefined && { status }),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedData) {
      return Response.json(
        {
          success: false,
          message: "Data tidak ditemukan",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Data berhasil diperbarui",
      data: updatedData,
    });
  } catch (error) {
    console.error("PATCH Data Master Error:", error);

    return Response.json(
      {
        success: false,
        message: "Gagal memperbarui data",
      },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus data
export async function DELETE(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        {
          success: false,
          message: "ID data tidak valid",
        },
        { status: 400 }
      );
    }

    const deletedData = await DataMaster.findByIdAndDelete(id);

    if (!deletedData) {
      return Response.json(
        {
          success: false,
          message: "Data tidak ditemukan",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Data berhasil dihapus",
    });
  } catch (error) {
    console.error("DELETE Data Master Error:", error);

    return Response.json(
      {
        success: false,
        message: "Gagal menghapus data",
      },
      { status: 500 }
    );
  }
}
