"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_js_1 = __importDefault(require("../models/user.model.js"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const generateToken_js_1 = require("../lib/utils/generateToken.js");
class AuthService {
    async signup(userData, res) {
        const { fullName, username, email, password } = userData;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error("Invalid email format");
        }
        const existingUser = await user_model_js_1.default.findOne({ username });
        if (existingUser) {
            throw new Error("Username is already taken");
        }
        const existingEmail = await user_model_js_1.default.findOne({ email });
        if (existingEmail) {
            throw new Error("Email is already taken");
        }
        if (password.length < 6) {
            throw new Error("Password must be at least 6 characters long");
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        const newUser = new user_model_js_1.default({
            fullName,
            username,
            email,
            password: hashedPassword,
        });
        await newUser.save();
        (0, generateToken_js_1.generateTokenAndSetCookie)(newUser._id, res);
        return {
            _id: newUser._id,
            fullName: newUser.fullName,
            username: newUser.username,
            email: newUser.email,
            followers: newUser.followers,
            following: newUser.following,
            profileImg: newUser.profileImg,
            coverImg: newUser.coverImg,
        };
    }
    async login(username, password, res) {
        const user = await user_model_js_1.default.findOne({ username });
        const isPasswordCorrect = await bcryptjs_1.default.compare(password, user?.password || "");
        if (!user || !isPasswordCorrect) {
            throw new Error("Invalid username or password");
        }
        (0, generateToken_js_1.generateTokenAndSetCookie)(user._id, res);
        return {
            _id: user._id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            followers: user.followers,
            following: user.following,
            profileImg: user.profileImg,
            coverImg: user.coverImg,
        };
    }
    async getMe(userId) {
        const user = await user_model_js_1.default.findById(userId).select("-password");
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }
}
exports.default = new AuthService();
