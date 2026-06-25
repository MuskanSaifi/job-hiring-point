import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    icon: { type: String, default: "" },
    image: { type: String, default: "" },
    iconPublicId: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    jobCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categorySchema.index({ isFeatured: -1, name: 1 });

export type CategoryDocument = InferSchemaType<typeof categorySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Category = models.Category || model("Category", categorySchema);
