"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_js_1 = __importDefault(require("../models/user.model.js"));
class ConnectionService {
    async getFollowers(username) {
        const user = await user_model_js_1.default.findOne({ username }).populate('followers', '_id username fullName profileImg bio');
        if (!user)
            throw new Error("User not found");
        return user.followers;
    }
    async getFollowing(username) {
        const user = await user_model_js_1.default.findOne({ username }).populate('following', '_id username fullName profileImg bio');
        if (!user)
            throw new Error("User not found");
        return user.following;
    }
}
exports.default = new ConnectionService();
