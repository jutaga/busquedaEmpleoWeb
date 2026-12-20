// middleware/subirCV.js
import multer from "multer";
import shortid from "shortid";

export const subirCV = multer({
  storage: multer.diskStorage({
    destination: "uploads/cv",
    filename: (req, file, cb) => cb(null, `${shortid.generate()}.pdf`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const esPdf = file.mimetype === "application/pdf";
    if (!esPdf) req.cvNoEsPdf = true;
    cb(null, esPdf);
  },
}).single("cv");
