
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tenant",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    action: {
        type: String,
        enum: ["upload", "download", "share", "restore", "delete"],
        required: true
    },

    file: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "File",
        default: null
    },

    details: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
