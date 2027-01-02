
const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    // Basic identification
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Subject and topic
    subject: {
      type: String,
      required: true,
      trim: true,
    },

    topic: {
      type: String,
      required: true,
      trim: true,
    },

    // Type of learning material
    materialType: {
      type: String,
      required: true,
      enum: ["theory", "code", "problem", "interview", "quiz"],
    },

    // Actual learning content
    content: {
      type: String,
      required: true,
    },

    // Faculty who created the material
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Publication status
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
materialSchema.index({
  subject: 1,
  topic: 1,
  isPublished: 1,
});

materialSchema.index({
  createdBy: 1,
});

// Create and export model
const Material = mongoose.model("Material", materialSchema);

module.exports = Material;
