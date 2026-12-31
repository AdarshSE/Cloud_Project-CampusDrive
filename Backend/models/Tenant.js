
import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    inviteCode: {
        type: String,
        required: true,
        unique: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    storageUsed: {
        type: Number,
        default: 0
    },

    storageLimit: {
        type: Number,
        default: 15 * 1024 * 1024
    }
}, {
    timestamps: true
});

const Tenant = mongoose.model("Tenant", tenantSchema);

export default Tenant;
