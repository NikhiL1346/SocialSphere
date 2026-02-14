"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.logout = exports.login = exports.signup = void 0;
const auth_service_js_1 = __importDefault(require("../services/auth.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const signup = async (req, res) => {
    try {
        const user = await auth_service_js_1.default.signup(req.body, res);
        logger_js_1.default.info(`User signed up: ${user.username}`);
        res.status(201).json(user);
    }
    catch (error) {
        logger_js_1.default.error(`Error in signup controller: ${error.message}`);
        res.status(400).json({ error: error.message || "Internal Server Error" });
    }
};
exports.signup = signup;
const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await auth_service_js_1.default.login(username, password, res);
        logger_js_1.default.info(`User logged in: ${user.username}`);
        res.status(200).json(user);
    }
    catch (error) {
        logger_js_1.default.error(`Error in login controller: ${error.message}`);
        res.status(400).json({ error: error.message || "Internal Server Error" });
    }
};
exports.login = login;
const logout = async (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 });
        logger_js_1.default.info("User logged out");
        res.status(200).json({ message: "Logged out successfully" });
    }
    catch (error) {
        logger_js_1.default.error(`Error in logout controller: ${error.message}`);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.logout = logout;
const getMe = async (req, res) => {
    try {
        const user = await auth_service_js_1.default.getMe(req.user?._id);
        res.status(200).json(user);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getMe controller: ${error.message}`);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.getMe = getMe;
