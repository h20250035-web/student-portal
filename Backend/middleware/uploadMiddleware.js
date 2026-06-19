const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadFolder = process.env.RENDER 
  ? "/opt/render/project/src/uploads" 
  : path.join(__dirname, "..", "uploads");
const submissionFolder = path.join(uploadFolder, "submissions");

if (!fs.existsSync(submissionFolder)) {
  fs.mkdirSync(submissionFolder, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, submissionFolder);
  },
  filename: function (req, file, cb) {
    // Sanitize filename: keep only alphanumeric, dash, underscore, dot
    const safeName = path.basename(file.originalname)
      .replace(/[^a-zA-Z0-9\-_.]/g, "_")
      .replace(/_+/g, "_")
      .replace(/\.{2,}/g, ".") // prevent path traversal via ../
      .substring(0, 200);
    const timestamp = Date.now();
    cb(null, `${timestamp}-${safeName}`);
  },
});

// H-7 fix: Validate BOTH MIME type AND file extension.
// MIME types alone are client-supplied and can be spoofed.
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const ALLOWED_EXTENSIONS = new Set([".pdf", ".xls", ".xlsx", ".doc", ".docx"]);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeOk = ALLOWED_MIME_TYPES.has(file.mimetype);
  const extOk = ALLOWED_EXTENSIONS.has(ext);

  if (mimeOk && extOk) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type. Allowed: PDF, XLS, XLSX, DOC, DOCX. Received: ext=${ext}, mime=${file.mimetype}`
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 5,                    // max 5 files per request
  },
});

module.exports = upload;
