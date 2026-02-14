"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const search_controller_js_1 = require("../controllers/search.controller.js");
const protectRoute_js_1 = require("../middleware/protectRoute.js");
const router = express_1.default.Router();
router.get("/:query", protectRoute_js_1.protectRoute, search_controller_js_1.getSearchResults);
exports.default = router;
