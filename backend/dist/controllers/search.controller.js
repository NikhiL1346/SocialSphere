"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSearchResults = void 0;
const search_service_js_1 = __importDefault(require("../services/search.service.js"));
const logger_js_1 = __importDefault(require("../utils/logger.js"));
const getSearchResults = async (req, res) => {
    try {
        const users = await search_service_js_1.default.getSearchResults(req.params.query);
        res.status(200).json(users);
    }
    catch (error) {
        logger_js_1.default.error(`Error in getSearchResults: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};
exports.getSearchResults = getSearchResults;
