import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useFollow from "../../hooks/useFollow";
import RightPanelSkeleton from "../skeletons/RightPanelSkeleton";
import LoadingSpinner from "./LoadingSpinner";
import { User } from "../../types";
import { motion } from "framer-motion";

const RightPanel = () => {
	const { data: suggestedUsers, isLoading } = useQuery<User[]>({
		queryKey: ["suggestedUsers"],
		queryFn: async () => {
			try {
				const res = await fetch("/api/users/suggested");
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong!");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
	});

	const { follow, isPending } = useFollow();

	if (!isLoading && suggestedUsers?.length === 0) return null;

	return (
		<div className='hidden xl:block w-[450px] sticky top-0 h-screen p-10 select-none'>
			<motion.div
				initial={{ opacity: 0, x: 20 }}
				animate={{ opacity: 1, x: 0 }}
				className='glass-card p-10 h-fit bg-white/[0.02] border-white/5 relative overflow-hidden group'
			>
				<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

				<div className='flex items-center justify-between mb-8 relative z-10'>
					<div className="flex flex-col">
						<h2 className='font-bold text-xs uppercase tracking-widest text-gray-500'>Proximity</h2>
						<h3 className='font-bold text-xl tracking-tight text-white mt-1'>Who to Orbit</h3>
					</div>
					<div className='w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)] animate-pulse' />
				</div>

				<div className='space-y-8 relative z-10'>
					{isLoading && (
						<div className='space-y-8'>
							<RightPanelSkeleton />
							<RightPanelSkeleton />
							<RightPanelSkeleton />
						</div>
					)}
					{!isLoading &&
						suggestedUsers?.map((user, idx) => (
							<motion.div
								initial={{ opacity: 0, x: 10 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: idx * 0.1 }}
								className='flex items-center justify-between gap-6 group/item'
								key={user._id}
							>
								<Link to={`/profile/${user.username}`} className='flex gap-4 items-center min-w-0 flex-grow'>
									<div className='profile-ring scale-95 group-hover/item:scale-100 transition-transform duration-300'>
										<img
											src={user.profileImg || "/avatar-placeholder.png"}
											className='w-12 h-12 rounded-full object-cover ring-2 ring-black'
											alt={user.fullName}
										/>
									</div>
									<div className='flex flex-col min-w-0'>
										<span className='font-bold text-base text-white truncate leading-none transition-colors group-hover/item:text-blue-400 tracking-tight'>
											{user.fullName}
										</span>
										<span className='text-[10px] font-medium text-gray-500 uppercase tracking-widest truncate mt-1.5 opacity-80'>@{user.username}</span>
									</div>
								</Link>
								<motion.button
									whileHover={{ scale: 1.05 }}
									whileTap={{ scale: 0.95 }}
									className='btn-primary-modern !py-2 !px-5 !text-xs !rounded-xl shadow-md h-9'
									onClick={(e) => {
										e.preventDefault();
										follow(user._id);
									}}
								>
									{isPending ? <LoadingSpinner size='xs' /> : "Sync"}
								</motion.button>
							</motion.div>
						))}
				</div>

				<div className='mt-12 pt-8 border-t border-white/5 relative z-10'>
					<div className='flex flex-wrap gap-x-6 gap-y-4 text-[10px] font-black text-gray-600 uppercase tracking-[0.2em]'>
						<a href="#" className='hover:text-blue-400 transition-colors'>Protocol</a>
						<a href="#" className='hover:text-blue-400 transition-colors'>Confidential</a>
						<a href="#" className='hover:text-blue-400 transition-colors'>Transmission</a>
						<p className='w-full text-blue-500/30 mt-2 font-black tracking-widest leading-none'>ENGINE: 2.0.4-REVA</p>
						<p className='w-full text-white/10 font-black tracking-tighter text-4xl mt-4 select-none'>SPHERE</p>
					</div>
				</div>
			</motion.div>
		</div>
	);
};

export default RightPanel;
