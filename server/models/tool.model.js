
import mongoose from "mongoose";

const toolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    websiteUrl: {
      type: String,
      required: true,
      trim: true,
    },

    logoUrl: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "Uncategorized",
      trim: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    pricing: {
      type: String,
      enum: ["free", "freemium", "paid", "open-source", "unknown"],
      default: "unknown",
    },

    features: {
      type: [String],
      default: [],
    },

    source: {
      type: String,
      default: "",
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Tool = mongoose.model("Tool", toolSchema);

export default Tool;
