export interface User {
    _id: string;
    username: string;
    fullName: string;
    email: string;
    profileImg?: string;
    coverImg?: string;
    bio?: string;
    link?: string;
    followers: string[];
    following: string[];
    createdAt: string;
    updatedAt: string;
}

export interface Post {
    _id: string;
    user: User;
    text?: string;
    img?: string;
    likes: string[];
    comments: Comment[];
    createdAt: string;
    updatedAt: string;
}

export interface Comment {
    _id: string;
    text: string;
    user: User;
}

export interface Message {
    _id: string;
    senderId: string;
    receiverId: string;
    text?: string;
    image?: string;
    createdAt: string;
    updatedAt: string;
    shouldShake?: boolean;
}

export interface Notification {
    _id: string;
    from: User;
    to: string;
    type: 'follow' | 'like' | 'comment';
    read: boolean;
    createdAt: string;
    updatedAt: string;
}
