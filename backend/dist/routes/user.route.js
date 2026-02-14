"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const protectRoute_js_1 = require("../middleware/protectRoute.js");
const user_controller_js_1 = require("../controllers/user.controller.js");
const router = express_1.default.Router();
router.get("/profile/:username", protectRoute_js_1.protectRoute, user_controller_js_1.getUserProfile);
router.get("/suggested", protectRoute_js_1.protectRoute, user_controller_js_1.getSuggestedUsers);
router.post("/follow/:id", protectRoute_js_1.protectRoute, user_controller_js_1.followUnfollowUser);
router.post("/update", protectRoute_js_1.protectRoute, user_controller_js_1.updateUser);
exports.default = router;
