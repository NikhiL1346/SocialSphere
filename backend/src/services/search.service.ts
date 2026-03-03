import User from "../models/user.model.js";

class SearchService {
    async getSearchResults(query: string) {
        const regex = new RegExp(query, 'i');
        return await User.find({
            $or: [
                { username: { $regex: regex } },
                { fullName: { $regex: regex } },
            ]
        }).select('_id username fullName profileImg bio');
    }
}

export default new SearchService();
