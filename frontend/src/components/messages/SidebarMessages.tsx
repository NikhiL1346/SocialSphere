import { useQuery } from "@tanstack/react-query";
import { useSocketContext } from "../../context/SocketContext";
import LoadingSpinner from "../common/LoadingSpinner";
import { User } from "../../types";

interface SidebarMessagesProps {
	onSelectConversation: (user: User) => void;
	selectedConversation: User | null;
}

const SidebarMessages = ({ onSelectConversation, selectedConversation }: SidebarMessagesProps) => {
	const { data: users, isLoading } = useQuery<User[]>({
		queryKey: ["sidebarUsers"],
		queryFn: async () => {
			const res = await fetch("/api/messages/users");
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to fetch users");
			return data;
		},
	});

	const { onlineUsers } = useSocketContext();

	return (
		<div className={`w-full md:w-80 border-r border-white/5 flex flex-col glass-card bg-black/40 rounded-none border-y-0 border-l-0 ${selectedConversation ? "hidden md:flex" : "flex"}`}>
			<div className='p-6 border-b border-white/5 backdrop-blur-md bg-black/60 sticky top-0 z-10'>
				<h1 className='text-xl font-black tracking-tight text-white'>Messages</h1>
			</div>

			<div className='flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar'>
				{isLoading ? (
					<div className='flex justify-center p-10'>
						<LoadingSpinner size='md' />
					</div>
				) : (
					users?.map((user) => {
						const isOnline = onlineUsers.includes(user._id);
						const isSelected = selectedConversation?._id === user._id;

						return (
							<div
								key={user._id}
								onClick={() => onSelectConversation(user)}
								className={`flex items-center gap-3 p-3 cursor-pointer rounded-2xl transition-all duration-300 group ${isSelected
										? "bg-blue-600/10 ring-1 ring-blue-500/20"
										: "hover:bg-white/5"
									}`}
							>
								<div className='relative flex-shrink-0'>
									<img
										src={user.profileImg || "/avatar-placeholder.png"}
										className={`w-12 h-12 rounded-xl object-cover ring-2 transition-all ${isSelected ? "ring-blue-500/50 scale-105" : "ring-white/5 group-hover:ring-white/10"
											}`}
										alt={user.fullName}
									/>
									{isOnline && (
										<div className='absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-[3px] border-black shadow-[0_0_8px_rgba(16,185,129,0.4)]'></div>
									)}
								</div>
								<div className='flex flex-col min-w-0'>
									<span className={`font-bold text-[15px] truncate transition-colors ${isSelected ? "text-blue-400" : "text-white group-hover:text-blue-400"}`}>
										{user.fullName}
									</span>
									<span className='text-gray-500 text-xs font-bold truncate tracking-wide'>@{user.username}</span>
								</div>
							</div>
						);
					})
				)}

				{!isLoading && users?.length === 0 && (
					<div className='flex flex-col items-center justify-center h-40 text-center p-6'>
						<p className='text-sm font-bold text-gray-600'>NO CONNECTIONS YET</p>
					</div>
				)}
			</div>
		</div>
	);
};

export default SidebarMessages;
