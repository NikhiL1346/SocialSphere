"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const connection_controller_js_1 = require("../controllers/connection.controller.js");
const protectRoute_js_1 = require("../middleware/protectRoute.js");
const router = express_1.default.Router();
router.get("/followers/:username", protectRoute_js_1.protectRoute, connection_controller_js_1.getFollowers);
router.get("/following/:username", protectRoute_js_1.protectRoute, connection_controller_js_1.getFollowing);
exports.default = router;
