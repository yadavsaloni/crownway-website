const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');

const uploadsRoot = path.resolve(process.cwd(), 'uploads');
const cvDir = path.join(uploadsRoot, 'cvs');
const posterDir = path.join(uploadsRoot, 'posters');
const attachmentDir = path.join(uploadsRoot, 'attachments');
const certDir = path.join(uploadsRoot, 'certificates');
const documentsDir = path.resolve(process.cwd(), 'storage/documents');

fs.mkdirSync(cvDir, { recursive: true });
fs.mkdirSync(posterDir, { recursive: true });
fs.mkdirSync(attachmentDir, { recursive: true });
fs.mkdirSync(certDir, { recursive: true });
fs.mkdirSync(documentsDir, { recursive: true });

function makeStorage(targetDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, targetDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`);
    },
  });
}

function makeUpload(targetDir, allowedExts, maxMb, errorMsg) {
  return multer({
    storage: makeStorage(targetDir),
    limits: { fileSize: maxMb * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowedExts.includes(ext)) {
        return cb(new Error(errorMsg));
      }
      return cb(null, true);
    },
  });
}

const cvUpload = makeUpload(
  cvDir,
  ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
  5,
  'Only PDF, DOC, DOCX, JPG, or PNG files are allowed for CV upload.'
);

const posterUpload = makeUpload(
  posterDir,
  ['.jpg', '.jpeg', '.png', '.webp'],
  5,
  'Only JPG, JPEG, PNG, or WEBP images are allowed.'
);

const attachmentUpload = makeUpload(
  attachmentDir,
  ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
  5,
  'Only PDF, DOC, DOCX, JPG, or PNG files are allowed.'
);

const certUpload = makeUpload(
  certDir,
  ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
  10,
  'Only PDF, JPG, JPEG, PNG, or WEBP files are allowed for certificates.'
);

const documentUpload = makeUpload(
  documentsDir,
  ['.pdf', '.jpg', '.jpeg', '.png'],
  10,
  'Only PDF, JPG, JPEG, or PNG files are allowed for Visa/Passport/Travel documents.'
);

module.exports = {
  cvUpload,
  posterUpload,
  attachmentUpload,
  certUpload,
  documentUpload,
  uploadsRoot,
  documentsDir,
};
