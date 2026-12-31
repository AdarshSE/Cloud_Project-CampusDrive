
import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tenant",
        required: true
    },

    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    storagePath: {
        type: String,
        required: true
    },

    size: {
        type: Number,
        required: true
    },

    mimeType: {
        type: String,
        required: true
    },

    version: {
        type: Number,
        default: 1
    },

    isLatest: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const File = mongoose.model("File", fileSchema);

export default File;
