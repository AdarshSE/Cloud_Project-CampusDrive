import { downloadSharedFile } from "./controllers/fileController.js";
import fileRoutes from "./routes/fileRoutes.js";
import tenantRoutes from "./routes/tenantRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import connectDB from "./config/db.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/tenants", tenantRoutes);

app.use("/api/files", fileRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to CampusDrive API");
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "CampusDrive backend is running",
        problem: 3
    });
});

app.get("/s/:token", downloadSharedFile);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
