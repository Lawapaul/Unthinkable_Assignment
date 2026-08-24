import multer from "multer";
import { ValidationError } from "../utils/errors.js";

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new ValidationError("Only image uploads are allowed"));
    }
    cb(null, true);
  }
});
