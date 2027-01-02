
const mongoose = require("mongoose");
const Material = require("../models/Material");

// ==========================================
// 1. CREATE MATERIAL
// Faculty can create learning materials
// ==========================================

const createMaterial = async (req, res) => {
  try {
    if (req.user.role !== "faculty") {
      return res.status(403).json({
        success: false,
        message: "Only faculty members can create materials.",
      });
    }

    const {
      title,
      description,
      subject,
      topic,
      materialType,
      content,
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !subject ||
      !topic ||
      !materialType ||
      !content
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    const material = await Material.create({
      title,
      description,
      subject,
      topic,
      materialType,
      content,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Material created successfully.",
      material,
    });
  } catch (error) {
    console.error("Create material error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ==========================================
// 2. GET ALL MATERIALS
// Admin: All materials
// Faculty: Own materials
// Student: Published materials only
// ==========================================

const getAllMaterials = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const {
      subject,
      topic,
      materialType,
      search,
    } = req.query;

    const filter = {};

    // Role-based filtering
    if (req.user.role === "student") {
      filter.isPublished = true;
    } else if (req.user.role === "faculty") {
      filter.createdBy = req.user._id;
    }

    // Optional filters
    if (subject) {
      filter.subject = subject;
    }

    if (topic) {
      filter.topic = topic;
    }

    if (materialType) {
      filter.materialType = materialType;
    }

    if (search) {
      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
        { topic: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const [materials, totalMaterials] = await Promise.all([
      Material.find(filter)
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Material.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      totalMaterials,
      currentPage: page,
      totalPages: Math.ceil(totalMaterials / limit),
      materials,
    });
  } catch (error) {
    console.error("Get all materials error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ==========================================
// 3. GET MATERIAL BY ID
// ==========================================

const getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    const material = await Material.findById(id).populate(
      "createdBy",
      "name email role"
    );

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    // Students can access published materials only
    if (
      req.user.role === "student" &&
      !material.isPublished
    ) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    // Faculty can access their own materials only
    if (
      req.user.role === "faculty" &&
      material.createdBy._id.toString() !==
        req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this material.",
      });
    }

    return res.status(200).json({
      success: true,
      material,
    });
  } catch (error) {
    console.error("Get material by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ==========================================
// 4. UPDATE MATERIAL
// Faculty can update their own materials
// Admin can update any material
// ==========================================

const updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    const material = await Material.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    if (!["admin", "faculty"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update materials.",
      });
    }

    if (
      req.user.role === "faculty" &&
      material.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own materials.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "subject",
      "topic",
      "materialType",
      "content",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        material[field] = req.body[field];
      }
    });

    await material.save();

    return res.status(200).json({
      success: true,
      message: "Material updated successfully.",
      material,
    });
  } catch (error) {
    console.error("Update material error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ==========================================
// 5. DELETE MATERIAL
// Faculty can delete their own materials
// Admin can delete any material
// ==========================================

const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    const material = await Material.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    if (!["admin", "faculty"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete materials.",
      });
    }

    if (
      req.user.role === "faculty" &&
      material.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own materials.",
      });
    }

    await material.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Material deleted successfully.",
    });
  } catch (error) {
    console.error("Delete material error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ==========================================
// 6. PUBLISH / UNPUBLISH MATERIAL
// Faculty can manage their own materials
// Admin can manage any material
// ==========================================

const publishMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    if (typeof isPublished !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false.",
      });
    }

    if (!["admin", "faculty"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to publish materials.",
      });
    }

    const material = await Material.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    if (
      req.user.role === "faculty" &&
      material.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only publish your own materials.",
      });
    }

    material.isPublished = isPublished;

    await material.save();

    return res.status(200).json({
      success: true,
      message: isPublished
        ? "Material published successfully."
        : "Material unpublished successfully.",
      material,
    });
  } catch (error) {
    console.error("Publish material error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// ==========================================
// EXPORT ALL CONTROLLERS
// ==========================================

module.exports = {
  createMaterial,
  getAllMaterials,
  getMaterialById,
  updateMaterial,
  deleteMaterial,
  publishMaterial,
};
