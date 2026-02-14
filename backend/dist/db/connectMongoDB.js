import mongoose from "mongoose";
import logger from "../utils/logger.js";
const connectMongoDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        logger.info(`MongoDB connected: ${conn.connection.host}`);
    }
    catch (error) {
        logger.error(`Error connection to mongoDB: ${error.message}`);
        process.exit(1);
    }
};
export default connectMongoDB;
