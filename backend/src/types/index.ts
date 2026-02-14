export interface IUser {
    _id: string;
    username: string;
    fullName: string;
    email: string;
    profileImg: string;
    coverImg: string;
    bio: string;
    link: string;
    followers: string[];
    following: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface IPost {
    _id: string;
    user: string | IUser;
    text?: string;
    img?: string;
    likes: string[];
    comments: {
        text: string;
        user: string | IUser;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

export interface IMessage {
    _id: string;
    senderId: string;
    receiverId: string;
    text?: string;
    image?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface IConversation {
    _id: string;
    participants: string[];
    messages: string[] | IMessage[];
    createdAt: Date;
    updatedAt: Date;
}

export interface INotification {
	_id: string;
	from: string | IUser;
	to: string | IUser;
	type: 'follow' | 'like';
	read: boolean;
	createdAt: Date;
	updatedAt: Date;
}
