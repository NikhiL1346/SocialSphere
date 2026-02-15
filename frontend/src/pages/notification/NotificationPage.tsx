import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaHeart, FaComment } from "react-icons/fa";
import { Notification } from "../../types";
import { motion, AnimatePresence } from "framer-motion";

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
				style: { background: '#1A1A1A', color: '#fff', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }
			});
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	return (
		<div className='flex-grow min-h-screen bg-mesh'>
			{/* High-Fidelity Sticky Header */}
			<div className='sticky top-0 z-50 backdrop-blur-2xl bg-black/40 border-b border-white/5'>
				<div className='flex justify-between items-center px-8 py-6 max-w-2xl mx-auto'>
					<div>
						<h1 className='text-3xl font-black tracking-tighter text-white uppercase'>Transmissions</h1>
						<p className='text-[10px] font-black text-blue-500 tracking-[0.4em] uppercase mt-1 opacity-70'>Signal Monitor</p>
					</div>
					<div className='dropdown dropdown-end'>
						<motion.button
							whileHover={{ rotate: 90, scale: 1.1 }}
							whileTap={{ scale: 0.9 }}
							tabIndex={0}
							className='p-3 hover:bg-white/5 rounded-2xl text-gray-400 hover:text-white transition-all'
						>
							<IoSettingsOutline className='w-7 h-7' />
						</motion.button>
						<ul tabIndex={0} className='dropdown-content z-[100] menu p-3 glass-card bg-black/90 mt-4 shadow-2xl rounded-[2rem] w-64 border border-white/10 animate-in fade-in zoom-in duration-200'>
							<li>
								<motion.button
									whileHover={{ x: 5, backgroundColor: "rgba(239, 68, 68, 0.1)" }}
									onClick={() => deleteNotifications()}
									className='text-red-400 font-black tracking-widest uppercase text-xs py-4 rounded-2xl'
								>
									Purge Database
								</motion.button>
							</li>
						</ul>
					</div>
				</div>
			</div>

			<div className='max-w-2xl mx-auto px-6 py-10'>
				{isLoading && (
					<div className='flex justify-center py-40'>
						<LoadingSpinner size='lg' />
					</div>
				)}

				{!isLoading && notifications?.length === 0 && (
					<motion.div
						initial={{ opacity: 0, scale: 0.9 }}
						animate={{ opacity: 1, scale: 1 }}
						className='flex flex-col items-center justify-center py-40 text-center'
					>
						<div className='w-24 h-24 bg-white/[0.03] rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/5 shadow-2xl'>
							<IoNotificationsOutline className='w-10 h-10 text-gray-700' />
						</div>
						<h3 className='text-2xl font-black text-gray-400 mb-2 tracking-tight'>Radio Silence</h3>
						<p className='text-sm font-black text-gray-600 uppercase tracking-widest'>No incoming signals detected.</p>
					</motion.div>
				)}

				<div className='flex flex-col gap-4'>
					<AnimatePresence>
						{notifications?.map((notification, idx) => (
							<motion.div
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: idx * 0.05 }}
								key={notification._id}
								className='glass-card p-6 hover:bg-white/[0.04] border-white/5 group relative overflow-hidden'
							>
								<div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
								<div className='flex gap-6 items-center'>
									<div className='flex-shrink-0'>
										{notification.type === "follow" && (
											<div className='w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]'>
												<FaUser className='w-5 h-5 text-blue-500' />
											</div>
										)}
										{notification.type === "like" && (
											<div className='w-12 h-12 bg-pink-500/10 rounded-2xl flex items-center justify-center border border-pink-500/20 shadow-[0_0_15px_rgba(244,63,94,0.2)]'>
												<FaHeart className='w-5 h-5 text-pink-500' />
											</div>
										)}
										{notification.type === "comment" && (
											<div className='w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]'>
												<FaComment className='w-5 h-5 text-emerald-500' />
											</div>
										)}
									</div>

									<Link to={`/profile/${notification.from.username}`} className='flex items-center gap-6 min-w-0 flex-grow'>
										<div className="profile-ring opacity-50 group-hover:opacity-100 transition-all scale-90">
											<img
												src={notification.from.profileImg || "/avatar-placeholder.png"}
												className='w-14 h-14 rounded-full object-cover ring-4 ring-black'
												alt='user'
											/>
										</div>
										<div className='flex flex-col min-w-0'>
											<p className='text-lg font-medium leading-tight'>
												<span className='text-white font-black hover:text-blue-400 transition-colors'>@{notification.from.username}</span>
												<span className='text-gray-400 ml-3 font-semibold'>
													{notification.type === "follow" && "initiated a link."}
													{notification.type === "like" && "resonated with your sphere."}
													{notification.type === "comment" && "synced a response."}
												</span>
											</p>
										</div>
									</Link>

									<motion.div whileHover={{ scale: 1.1 }} className="opacity-0 group-hover:opacity-100 transition-opacity">
										<div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
									</motion.div>
								</div>
							</motion.div>
						))}
					</AnimatePresence>
				</div>
			</div>
		</div>
	);
};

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
