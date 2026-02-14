"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFollowing = exports.getFollowers = void 0;
const connection_service_js_1 = __importDefault(require("../services/connection.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const getFollowers = async (req, res) => {
    try {
        const followers = await connection_service_js_1.default.getFollowers(req.params.username);
        res.status(200).json(followers);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getFollowers: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
exports.getFollowers = getFollowers;
const getFollowing = async (req, res) => {
    try {
        const following = await connection_service_js_1.default.getFollowing(req.params.username);
        res.status(200).json(following);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getFollowing: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
exports.getFollowing = getFollowing;
