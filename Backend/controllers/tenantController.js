
import Tenant from "../models/Tenant.js";
import User from "../models/User.js";

// JOIN TENANT
export const joinTenant = async (req, res) => {
    try {
        const { inviteCode } = req.body;

        if (!inviteCode) {
            return res.status(400).json({
                message: "Invite code is required"
            });
        }

        const tenant = await Tenant.findOne({ inviteCode });

        if (!tenant) {
            return res.status(404).json({
                message: "Invalid invite code"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.tenant = tenant._id;
        user.role = "member";

        await user.save();

        res.status(200).json({
            message: "Joined tenant successfully",
            tenant: tenant.name,
            role: user.role
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


export const getStorageUsage = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const tenant = await Tenant.findById(user.tenant);

        res.status(200).json({
            used: tenant.storageUsed,
            limit: tenant.storageLimit,
            remaining: tenant.storageLimit - tenant.storageUsed,
            usedMB: (tenant.storageUsed / (1024 * 1024)).toFixed(2),
            limitMB: (tenant.storageLimit / (1024 * 1024)).toFixed(2)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const getActivityLogs = async (req, res) => {
    try {
        const Activity = (await import("../models/Activity.js")).default;

        const user = await User.findById(req.user.id);

        if (!user || !user.tenant) {
            return res.status(400).json({
                message: "You are not part of any tenant"
            });
        }

        const logs = await Activity.find({
            tenant: user.tenant
        })
        .populate("user", "name email")
        .populate("file", "name")
        .sort({ createdAt: -1 });

        res.status(200).json({
            count: logs.length,
            logs
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


