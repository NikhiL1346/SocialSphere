import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaHeart, FaComment } from "react-icons/fa";
import { Notification } from "../../types";

const NotificationPage = () => {
	const queryClient = useQueryClient();
	const { data: notifications, isLoading } = useQuery<Notification[]>({
		queryKey: ["notifications"],
		queryFn: async () => {
			try {
				const res = await fetch("/api/notifications");
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
	});

	const { mutate: deleteNotifications } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch("/api/notifications", {
					method: "DELETE",
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("Notifications cleared", {
				style: { background: '#1A1A1A', color: '#fff', borderRadius: '12px' }
			});
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	return (
		<div className='flex-grow min-h-screen'>
			{/* Sticky Header with Glassmorphism */}
			<div className='sticky top-0 z-40 backdrop-blur-md bg-black/60 border-b border-white/5'>
				<div className='flex justify-between items-center p-4 max-w-2xl mx-auto'>
					<h1 className='text-xl font-bold tracking-tight text-white'>Notifications</h1>
					<div className='dropdown dropdown-end'>
						<button
							tabIndex={0}
							className='p-2 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-all active:scale-90'
						>
							<IoSettingsOutline className='w-6 h-6' />
						</button>
						<ul tabIndex={0} className='dropdown-content z-[100] menu p-2 glass-card bg-[#1A1A1A]/90 mt-2 shadow-2xl rounded-2xl w-56 border-white/10'>
							<li>
								<button
									onClick={() => deleteNotifications()}
									className='text-red-400 hover:text-red-300 hover:bg-red-500/10 font-medium py-3'
								>
									Clear all notifications
								</button>
							</li>
						</ul>
					</div>
				</div>
			</div>

			<div className='max-w-2xl mx-auto'>
				{isLoading && (
					<div className='flex justify-center py-20'>
						<LoadingSpinner size='lg' />
					</div>
				)}

				{!isLoading && notifications?.length === 0 && (
					<div className='flex flex-col items-center justify-center py-32 text-center px-4'>
						<div className='w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-4'>
							<IoNotificationsOutline className='w-8 h-8 text-gray-600' />
						</div>
						<h3 className='text-lg font-bold text-gray-300 mb-1'>Nothing here yet</h3>
						<p className='text-sm text-gray-500'>When you get notifications, they'll show up here.</p>
					</div>
				)}

				<div className='flex flex-col'>
					{notifications?.map((notification) => (
						<div
							key={notification._id}
							className='border-b border-white/5 p-4 hover:bg-white/[0.02] transition-colors group'
						>
							<div className='flex gap-4'>
								<div className='flex-shrink-0 pt-1'>
									{notification.type === "follow" && (
										<div className='w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center'>
											<FaUser className='w-4 h-4 text-blue-500' />
										</div>
									)}
									{notification.type === "like" && (
										<div className='w-8 h-8 bg-pink-500/10 rounded-lg flex items-center justify-center'>
											<FaHeart className='w-4 h-4 text-pink-500' />
										</div>
									)}
									{notification.type === "comment" && (
										<div className='w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center'>
											<FaComment className='w-4 h-4 text-emerald-500' />
										</div>
									)}
								</div>

								<Link to={`/profile/${notification.from.username}`} className='flex items-center gap-3 min-w-0'>
									<img
										src={notification.from.profileImg || "/avatar-placeholder.png"}
										className='w-10 h-10 rounded-xl object-cover ring-2 ring-white/5'
										alt='user'
									/>
									<div className='flex flex-col min-w-0'>
										<p className='text-[15px]'>
											<span className='font-bold text-white hover:underline'>@{notification.from.username}</span>
											<span className='text-gray-400 ml-1.5 font-medium'>
												{notification.type === "follow" && "followed you"}
												{notification.type === "like" && "liked your sphere"}
												{notification.type === "comment" && "commented on your sphere"}
											</span>
										</p>
									</div>
								</Link>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

// Helper for the empty state
const IoNotificationsOutline = ({ className }: { className?: string }) => (
	<svg
		className={className}
		stroke="currentColor"
		fill="none"
		strokeWidth="2"
		viewBox="0 0 24 24"
		aria-hidden="true"
		height="1em"
		width="1em"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
	</svg>
);

export default NotificationPage;
