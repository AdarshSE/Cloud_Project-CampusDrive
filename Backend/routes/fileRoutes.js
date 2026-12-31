import express from "express";
import multer from "multer";
import {
    uploadFile,
    getFiles,
    deleteFile,
    shareFile,
    getFileVersions,
    restoreFileVersion
} from "../controllers/fileController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 15 * 1024 * 1024
    }
});

router.post(
    "/",
    authMiddleware,
    upload.single("file"),
    uploadFile
);

router.get("/", authMiddleware, getFiles);

router.delete("/:id", authMiddleware, deleteFile);

router.post("/:id/share", authMiddleware, shareFile);

router.get("/:id/versions", authMiddleware, getFileVersions);

router.post("/:id/versions/:version", authMiddleware, restoreFileVersion);

export default router;
