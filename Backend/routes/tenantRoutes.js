
import express from "express";
import {
    joinTenant,
    getStorageUsage,
    getActivityLogs
} from "../controllers/tenantController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/join", authMiddleware, joinTenant);

router.get("/:id/usage", authMiddleware, getStorageUsage);

router.get("/activity", authMiddleware, getActivityLogs);

export default router;
