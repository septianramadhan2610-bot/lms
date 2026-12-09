import mongoose, { Schema, Document, Model } from "mongoose";

export type DataCategory =
  | "Siswa"
  | "Guru"
  | "Kelas"
  | "Mata Pelajaran";

export interface IDataMaster extends Document {
  category: DataCategory;
  name: string;
  detail: string;
  status: "Aktif" | "Nonaktif";
  createdAt: Date;
  updatedAt: Date;
}

const DataMasterSchema = new Schema<IDataMaster>(
  {
    category: {
      type: String,
      enum: ["Siswa", "Guru", "Kelas", "Mata Pelajaran"],
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    detail: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["Aktif", "Nonaktif"],
      default: "Aktif",
    },
  },
  {
    timestamps: true,
  }
);

const DataMaster: Model<IDataMaster> =
  (mongoose.models.DataMaster as Model<IDataMaster>) ||
  mongoose.model<IDataMaster>("DataMaster", DataMasterSchema);

export default DataMaster;