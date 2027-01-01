
import mongoose from "mongoose";

// User Schema
const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: function () {
            return !this.googleId;
        },
        minLength: 8
    },
    googleId: {
        type: String,
        default: "",
    },
    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local",
    },
    gender: {
        type: String,
        // required: true,
        enum: ["male", "female", "other"],
    },
    profilePic: {
        type: String,
        default: "",
    },
    verifyOtp: {
        type: String,
        default: "",
    },
    verifyOtpExpireAt: {
        type: Number,
        default: 0,
    },
    isAccountVerified: {
        type: Boolean,
        default: false,
    },
    resetOtp: {
        type: String,
        default: "",
    },
    resetOtpExpireAt: {
        type: Number,
        default: 0,
    },
    tokenVersion: {
        type: Number,
        default: 0
    },
    pushSubscriptions: [
        {
            endpoint: { type: String, required: true },
            keys: {
                p256dh: { type: String, required: true },
                auth: { type: String, required: true },
            },
        },
    ],
    pingHistory: [
        {
            direction: { type: String, enum: ["sent", "received"], required: true },
            peerEmail: { type: String, required: true },
            peerName: { type: String, default: "" },
            message: { type: String, required: true },
            createdAt: { type: Date, default: Date.now },
        },
    ],
    // createdAt , updatedAt => Member since <createdAt>
}, { timestamps: true, });

// collection
const User = mongoose.model("User", userSchema);

export default User;