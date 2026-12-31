
import Share from "../models/Share.js";
import crypto from "crypto";
import File from "../models/File.js";
import Tenant from "../models/Tenant.js";
import Activity from "../models/Activity.js";
import User from "../models/User.js";
import supabase from "../config/supabase.js";

// UPLOAD FILE
export const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a file"
            });
        }

        const user = await User.findById(req.user.id);

        const allowedTypes = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                message: "File type not allowed"
            });
        }

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "Join a tenant first"
            });
        }

        const tenant = await Tenant.findById(user.tenant);

        if (tenant.storageUsed + req.file.size > tenant.storageLimit) {
            return res.status(400).json({
                message: "Storage limit exceeded",
                used: tenant.storageUsed,
                limit: tenant.storageLimit
            });
        }

        const previousFile = await File.findOne({
            tenant: tenant._id,
            name: req.file.originalname,
            isLatest: true
        });

        const newVersion = previousFile
            ? previousFile.version + 1
            : 1;

        const filePath =
            `${tenant._id}/${Date.now()}-${req.file.originalname}`;

        const { error } = await supabase.storage
            .from("campusdrive-files")
            .upload(filePath, req.file.buffer, {
                contentType: req.file.mimetype
            });

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        if (previousFile) {
            previousFile.isLatest = false;
            await previousFile.save();
        }

        const file = await File.create({
            name: req.file.originalname,
            tenant: tenant._id,
            uploadedBy: user._id,
            storagePath: filePath,
            size: req.file.size,
            mimeType: req.file.mimetype,
            version: newVersion,
            isLatest: true
        });

        tenant.storageUsed += req.file.size;
        await tenant.save();

        // Keep only the latest 3 versions
        const versions = await File.find({
            tenant: tenant._id,
            name: req.file.originalname
        }).sort({ version: -1 });

        const oldVersions = versions.slice(3);

        for (const oldFile of oldVersions) {
            const { error: removeError } = await supabase.storage
                .from("campusdrive-files")
                .remove([oldFile.storagePath]);

            if (removeError) {
                return res.status(500).json({
                    message: "Old version cleanup failed"
                });
            }

            tenant.storageUsed = Math.max(
                0,
                tenant.storageUsed - oldFile.size
            );

            await File.findByIdAndDelete(oldFile._id);
        }

        await tenant.save();

        await Activity.create({
            tenant: tenant._id,
            user: user._id,
            action: "upload",
            file: file._id,
            details: `Uploaded ${file.name}`
        });

        res.status(201).json({
            message: "File uploaded successfully",
            file
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET FILES
export const getFiles = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const files = await File.find({
            tenant: user.tenant,
            isLatest: true
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: files.length,
            files
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// DELETE FILE AND ALL ITS VERSIONS
export const deleteFile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const file = await File.findOne({
            _id: req.params.id,
            tenant: user.tenant,
            isLatest: true
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        // Find all versions of this file
        const versions = await File.find({
            tenant: user.tenant,
            name: file.name
        });

        const paths = versions.map(item => item.storagePath);

        const totalSize = versions.reduce(
            (total, item) => total + item.size,
            0
        );

        // Delete all versions from Supabase
        const { error } = await supabase.storage
            .from("campusdrive-files")
            .remove(paths);

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        // Delete related share links
        const versionIds = versions.map(item => item._id);

        await Share.deleteMany({
            tenant: user.tenant,
            file: { $in: versionIds }
        });

        // Delete all version records
        await File.deleteMany({
            tenant: user.tenant,
            name: file.name
        });

        // Update storage usage
        const tenant = await Tenant.findById(user.tenant);

        tenant.storageUsed = Math.max(
            0,
            tenant.storageUsed - totalSize
        );

        await tenant.save();

        // Record activity
        await Activity.create({
            tenant: user.tenant,
            user: user._id,
            action: "delete",
            file: file._id,
            details: `Deleted ${file.name} and all its versions`
        });

        res.status(200).json({
            message: "File and all its versions deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// SHARE FILE
export const shareFile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const file = await File.findOne({
            _id: req.params.id,
            tenant: user.tenant
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        const token = crypto.randomBytes(24).toString("hex");

        const share = await Share.create({
            file: file._id,
            tenant: user.tenant,
            token,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000),
            createdBy: user._id
        });

        await Activity.create({
            tenant: user.tenant,
            user: user._id,
            action: "share",
            file: file._id,
            details: `Shared ${file.name}`
        });

        res.status(201).json({
            message: "Share link created",
            shareLink: `${req.protocol}://${req.get("host")}/s/${token}`,
            expiresAt: share.expiresAt
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// DOWNLOAD SHARED FILE
export const downloadSharedFile = async (req, res) => {
    try {
        const share = await Share.findOne({
            token: req.params.token
        }).populate("file");

        if (!share) {
            return res.status(404).json({
                message: "Share link not found"
            });
        }

        if (share.expiresAt < new Date()) {
            return res.status(410).json({
                message: "Share link has expired"
            });
        }

        if (!share.file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        const { data, error } = await supabase.storage
            .from("campusdrive-files")
            .createSignedUrl(share.file.storagePath, 60);

        if (error) {
            return res.status(500).json({
                message: error.message
            });
        }

        await Activity.create({
            tenant: share.tenant,
            user: share.createdBy,
            action: "download",
            file: share.file._id,
            details: `Downloaded ${share.file.name} using share link`
        });

        res.redirect(data.signedUrl);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET FILE VERSIONS
export const getFileVersions = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const file = await File.findOne({
            _id: req.params.id,
            tenant: user.tenant
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        const versions = await File.find({
            tenant: user.tenant,
            name: file.name
        }).sort({ version: -1 });

        res.status(200).json({
            count: versions.length,
            versions
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// RESTORE FILE VERSION
export const restoreFileVersion = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const oldFile = await File.findOne({
            _id: req.params.id,
            tenant: user.tenant
        });

        if (!oldFile) {
            return res.status(404).json({
                message: "Version not found"
            });
        }

        const latestFile = await File.findOne({
            tenant: user.tenant,
            name: oldFile.name,
            isLatest: true
        });

        if (latestFile) {
            latestFile.isLatest = false;
            await latestFile.save();
        }

        oldFile.isLatest = true;
        oldFile.version = latestFile
            ? latestFile.version + 1
            : oldFile.version;

        await oldFile.save();

        await Activity.create({
            tenant: user.tenant,
            user: user._id,
            action: "restore",
            file: oldFile._id,
            details: `Restored ${oldFile.name}`
        });

        res.status(200).json({
            message: "File version restored successfully",
            file: oldFile
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
