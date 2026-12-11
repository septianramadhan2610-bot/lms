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
  accountId?: mongoose.Types.ObjectId;
  classId?: mongoose.Types.ObjectId;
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
    accountId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      sparse: true,
    },
    classId: {
      type: Schema.Types.ObjectId,
      ref: "DataMaster",
    },
  },
  {
    timestamps: true,
  }
);

DataMasterSchema.index({ accountId: 1 }, { unique: true, sparse: true });

const DataMaster: Model<IDataMaster> =
  (mongoose.models.DataMaster as Model<IDataMaster>) ||
  mongoose.model<IDataMaster>("DataMaster", DataMasterSchema);

export default DataMaster;