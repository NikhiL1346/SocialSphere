"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cloudinary_1 = require("cloudinary");
const auth_route_js_1 = __importDefault(require("./routes/auth.route.js"));
const user_route_js_1 = __importDefault(require("./routes/user.route.js"));
const post_route_js_1 = __importDefault(require("./routes/post.route.js"));
const notification_route_js_1 = __importDefault(require("./routes/notification.route.js"));
const connection_route_js_1 = __importDefault(require("./routes/connection.route.js"));
const search_route_js_1 = __importDefault(require("./routes/search.route.js"));
const message_route_js_1 = __importDefault(require("./routes/message.route.js"));
const connectMongoDB_js_1 = __importDefault(require("./db/connectMongoDB.js"));
const socket_js_1 = require("./lib/socket.js");
const logger_js_1 = __importDefault(require("./utils/logger.js"));
dotenv_1.default.config();
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const PORT = process.env.PORT || 5000;
const __dirname = path_1.default.resolve();
socket_js_1.app.use(express_1.default.json({ limit: "10mb" }));
socket_js_1.app.use(express_1.default.urlencoded({ extended: true }));
socket_js_1.app.use((0, cookie_parser_1.default)());
socket_js_1.app.use("/api/auth", auth_route_js_1.default);
socket_js_1.app.use("/api/users", user_route_js_1.default);
socket_js_1.app.use("/api/posts", post_route_js_1.default);
socket_js_1.app.use("/api/notifications", notification_route_js_1.default);
socket_js_1.app.use("/api/connection", connection_route_js_1.default);
socket_js_1.app.use("/api/search", search_route_js_1.default);
socket_js_1.app.use("/api/messages", message_route_js_1.default);
if (process.env.NODE_ENV === "production") {
    socket_js_1.app.use(express_1.default.static(path_1.default.join(__dirname, "/frontend/dist")));
    socket_js_1.app.get("*", (req, res) => {
        res.sendFile(path_1.default.resolve(__dirname, "frontend", "dist", "index.html"));
    });
}
socket_js_1.server.listen(PORT, () => {
    logger_js_1.default.info(`Server is running on port ${PORT}`);
    (0, connectMongoDB_js_1.default)();
});
