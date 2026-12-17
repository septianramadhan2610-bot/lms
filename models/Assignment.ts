import mongoose, { Document, Model, Schema } from "mongoose";

export interface IAssignment extends Document {
  title: string;
  subject: string;
  description: string;
  classroom: string;
  classId?: mongoose.Types.ObjectId;
  dueDate: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    classroom: { type: String, required: true, trim: true },
    classId: { type: Schema.Types.ObjectId, ref: "DataMaster" },
    dueDate: { type: Date, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

AssignmentSchema.index({ classId: 1, dueDate: 1 });
AssignmentSchema.index({ classroom: 1, dueDate: 1 });

const Assignment: Model<IAssignment> =
  (mongoose.models.Assignment as Model<IAssignment>) ||
  mongoose.model<IAssignment>("Assignment", AssignmentSchema);

export default Assignment;
