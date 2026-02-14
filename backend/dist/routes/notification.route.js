"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const notification_controller_js_1 = require("../controllers/notification.controller.js");
const protectRoute_js_1 = require("../middleware/protectRoute.js");
const router = express_1.default.Router();
router.get("/", protectRoute_js_1.protectRoute, notification_controller_js_1.getNotifications);
router.delete("/", protectRoute_js_1.protectRoute, notification_controller_js_1.deleteNotifications);
exports.default = router;
