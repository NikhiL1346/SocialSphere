import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSocketContext } from "../../context/SocketContext";
import useListenMessages from "../../hooks/useListenMessages";
import MessageInput from "./MessageInput";
import Message from "./Message";
import { IoArrowBack } from "react-icons/io5";
import { User, Message as MessageType } from "../../types";
import LoadingSpinner from "../common/LoadingSpinner";

interface MessageContainerProps {
	selectedConversation: User | null;
	onBack: () => void;
}

const MessageContainer = ({ selectedConversation, onBack }: MessageContainerProps) => {
	const queryClient = useQueryClient();
	const { socket } = useSocketContext();
	const lastMessageRef = useRef<HTMLDivElement>(null);

	const { data: messages, isLoading } = useQuery<MessageType[]>({
		queryKey: ["messages", selectedConversation?._id],
		queryFn: async () => {
			if (!selectedConversation) return [];
			const res = await fetch(`/api/messages/${selectedConversation._id}`);
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to fetch messages");
			return data;
		},
		enabled: !!selectedConversation,
	});

	useListenMessages();
	const [isTyping, setIsTyping] = useState(false);

	useEffect(() => {
		if (socket && selectedConversation) {
			const handleTyping = (senderId: string) => {
				if (senderId === selectedConversation._id) setIsTyping(true);
			};
			const handleStopTyping = (senderId: string) => {
				if (senderId === selectedConversation._id) setIsTyping(false);
			};

			socket.on("typing", handleTyping);
			socket.on("stopTyping", handleStopTyping);

			return () => {
				socket.off("typing", handleTyping);
				socket.off("stopTyping", handleStopTyping);
			};
		}
	}, [socket, selectedConversation]);

	useEffect(() => {
		if (messages) {
			const timer = setTimeout(() => {
				lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
			}, 100);
			return () => clearTimeout(timer);
		}
	}, [messages]);

	useEffect(() => {
		if (messages) {
			const timer = setTimeout(() => {
				lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
			}, 100);
			return () => clearTimeout(timer);
		}
	}, [messages]);

	if (!selectedConversation) {
		return (
			<div className='hidden md:flex flex-1 flex-col items-center justify-center text-center p-10 bg-[#0a0a0a]'>
				<div className='w-24 h-24 bg-white/5 rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/10'>
					<svg className='w-12 h-12 text-gray-600' fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
					</svg>
				</div>
				<h2 className='text-3xl font-black text-white/90 mb-3'>Communication Hub</h2>
				<p className='text-gray-500 font-bold max-w-xs text-base'>Select a connection from your sphere to start sharing moments.</p>
			</div>
		);
	}

	return (
		<div className='flex-1 flex flex-col h-full bg-[#0a0a0a] relative'>
			{/* Modern Sticky Header */}
			<div className='p-4 border-b border-white/5 backdrop-blur-md bg-black/60 sticky top-0 z-50 flex items-center justify-between'>
				<div className='flex items-center gap-4'>
					<button onClick={onBack} className='md:hidden p-2 hover:bg-white/5 rounded-xl transition-all active:scale-90 text-gray-400'>
						<IoArrowBack size={20} />
					</button>
					<div className='flex items-center gap-4'>
						<div className='relative'>
							<img
								src={selectedConversation.profileImg || "/avatar-placeholder.png"}
								className='w-13 h-13 rounded-2xl ring-2 ring-white/10 object-cover'
								alt={selectedConversation.fullName}
							/>
						</div>
						<div className='flex flex-col'>
							<span className='font-black text-lg text-white leading-tight'>{selectedConversation.fullName}</span>
							<span className='text-sm font-bold text-gray-500 tracking-wide'>@{selectedConversation.username}</span>
						</div>
					</div>
				</div>
			</div>

			{/* Messages Feed */}
			<div className='flex-1 overflow-y-auto px-4 py-6 space-y-6 custom-scrollbar'>
				{isLoading ? (
					<div className='flex flex-col items-center justify-center h-full gap-4'>
						<LoadingSpinner size='md' />
						<p className='text-xs font-bold text-gray-600 tracking-widest'>LOADING TIMELINE</p>
					</div>
				) : (
					messages?.map((message, idx) => (
						<div key={message._id} ref={idx === messages.length - 1 ? lastMessageRef : null} className='animate-in fade-in slide-in-from-bottom-2 duration-300'>
							<Message message={message} />
						</div>
					))
				)}

				{!isLoading && (!messages || messages.length === 0) && (
					<div className='flex flex-col items-center justify-center h-full text-center space-y-4'>
						<div className='p-4 bg-emerald-500/10 rounded-2xl'>
							<span className='text-2xl'>👋</span>
						</div>
						<div>
							<p className='text-gray-300 font-black'>A Fresh Connection!</p>
							<p className='text-xs text-gray-500 font-medium'>Send a sphere to break the ice.</p>
						</div>
					</div>
				)}
			</div>

			{isTyping && (
				<div className='px-4 pb-2'>
					<div className='flex items-center gap-2 text-gray-500 text-xs font-bold animate-pulse'>
						<div className="flex gap-1">
							<div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
							<div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
							<div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
						</div>
						{selectedConversation.fullName} is typing...
					</div>
				</div>
			)}

			<div className='p-4 bg-black/40 backdrop-blur-sm'>
				<MessageInput receiverId={selectedConversation._id} />
			</div>
		</div>
	);
};

export default MessageContainer;
