import { createContext, useState, useEffect, useContext, ReactNode } from "react";
import io, { Socket } from "socket.io-client";
import { useQuery } from "@tanstack/react-query";
import { User } from "../types";

interface SocketContextValue {
	socket: Socket | null;
	onlineUsers: string[];
}

const SocketContext = createContext<SocketContextValue>({
	socket: null,
	onlineUsers: [],
});

export const useSocketContext = () => {
	return useContext(SocketContext);
};

interface SocketContextProviderProps {
	children: ReactNode;
}

export const SocketContextProvider = ({ children }: SocketContextProviderProps) => {
	const [socket, setSocket] = useState<Socket | null>(null);
	const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
	const { data: authUser } = useQuery<User>({ queryKey: ["authUser"] });

	useEffect(() => {
		if (authUser) {
			const newSocket = io("http://localhost:5000", {
				query: {
					userId: authUser._id,
				},
			});

			setSocket(newSocket);

			newSocket.on("getOnlineUsers", (users: string[]) => {
				setOnlineUsers(users);
			});

			return () => {
				newSocket.close();
			};
		} else {
			if (socket) {
				socket.close();
				setSocket(null);
			}
		}
	}, [authUser]);

	return (
		<SocketContext.Provider value={{ socket, onlineUsers }}>
			{children}
		</SocketContext.Provider>
	);
};
