const path = require("path");
const fs = require("fs");

const asyncHandler = require("../middleware/asyncHandler");

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No image uploaded",
    });
  }

  const relativePath = `/uploads/${path.basename(req.file.path)}`;

  res.status(201).json({
    success: true,
    data: {
      url: `${req.protocol}://${req.get("host")}${relativePath}`,
      path: relativePath,
      filename: req.file.filename,
      size: req.file.size,
    },
  });
});

const ensureUploadsDir = () => {
  const uploadDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
};

ensureUploadsDir();

module.exports = {
  uploadImage,
};
