import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateTokenAndSetCookie } from "../lib/utils/generateToken.js";
import { Response } from "express";

class AuthService {
    async signup(userData: any, res: Response) {
        const { fullName, username, email, password } = userData;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error("Invalid email format");
        }

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            throw new Error("Username is already taken");
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            throw new Error("Email is already taken");
        }

        if (password.length < 6) {
            throw new Error("Password must be at least 6 characters long");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            fullName,
            username,
            email,
            password: hashedPassword,
        });

        await newUser.save();
        generateTokenAndSetCookie(newUser._id as any, res);

        return {
            _id: newUser._id,
            fullName: newUser.fullName,
            username: newUser.username,
            email: newUser.email,
            followers: newUser.followers,
            following: newUser.following,
            profileImg: newUser.profileImg,
            coverImg: newUser.coverImg,
        };
    }

    async login(username: string, password: string, res: Response) {
        const user: any = await User.findOne({ username });
        const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");

        if (!user || !isPasswordCorrect) {
            throw new Error("Invalid username or password");
        }

        generateTokenAndSetCookie(user._id, res);

        return {
            _id: user._id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            followers: user.followers,
            following: user.following,
            profileImg: user.profileImg,
            coverImg: user.coverImg,
        };
    }

    async getMe(userId: string) {
        const user = await User.findById(userId).select("-password");
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }
}

export default new AuthService();
