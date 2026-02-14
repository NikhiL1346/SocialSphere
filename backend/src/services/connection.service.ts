import User from "../models/user.model.js";

class ConnectionService {
    async getFollowers(username: string) {
        const user: any = await User.findOne({ username }).populate('followers', '_id username fullName profileImg bio');
        if (!user) throw new Error("User not found");
        return user.followers;
    }

    async getFollowing(username: string) {
        const user: any = await User.findOne({ username }).populate('following', '_id username fullName profileImg bio');
        if (!user) throw new Error("User not found");
        return user.following;
    }
}

export default new ConnectionService();
