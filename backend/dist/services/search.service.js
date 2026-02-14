"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_js_1 = __importDefault(require("../models/user.model.js"));
class SearchService {
    async getSearchResults(query) {
        const regex = new RegExp(query, 'i');
        return await user_model_js_1.default.find({ username: { $regex: regex } })
            .select('_id username fullName profileImg bio');
    }
}
exports.default = new SearchService();
