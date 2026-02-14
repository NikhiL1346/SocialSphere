import Notification from "../models/notification.model.js";

class NotificationService {
    async getNotifications(userId: string) {
        const notifications = await Notification.find({ to: userId }).populate({
            path: "from",
            select: "username profileImg",
        });

        await Notification.updateMany({ to: userId }, { read: true });
        return notifications;
    }

    async deleteNotifications(userId: string) {
        await Notification.deleteMany({ to: userId });
        return { message: "Notifications deleted successfully" };
    }
}

export default new NotificationService();
