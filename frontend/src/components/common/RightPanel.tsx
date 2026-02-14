import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useFollow from "../../hooks/useFollow";
import RightPanelSkeleton from "../skeletons/RightPanelSkeleton";
import LoadingSpinner from "./LoadingSpinner";
import { User } from "../../types";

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
		<div className='hidden xl:block w-[350px] sticky top-0 h-screen p-6'>
			<div className='glass-card p-6 h-fit bg-white/[0.01] border-white/5'>
				<div className='flex items-center justify-between mb-8'>
					<h2 className='font-black text-xs uppercase tracking-[0.2em] text-gray-500'>Suggested</h2>
					<div className='w-1 h-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' />
				</div>

				<div className='space-y-6'>
					{isLoading && (
						<div className='space-y-6'>
							<RightPanelSkeleton />
							<RightPanelSkeleton />
							<RightPanelSkeleton />
						</div>
					)}
					{!isLoading &&
						suggestedUsers?.map((user) => (
							<div
								className='flex items-center justify-between gap-4 group/item'
								key={user._id}
							>
								<Link to={`/profile/${user.username}`} className='flex gap-3 items-center min-w-0 flex-grow'>
									<div className='relative flex-shrink-0'>
										<img
											src={user.profileImg || "/avatar-placeholder.png"}
											className='w-11 h-11 rounded-xl object-cover ring-2 ring-white/5 group-hover/item:ring-blue-500/30 transition-all'
											alt={user.fullName}
										/>
									</div>
									<div className='flex flex-col min-w-0'>
										<span className='font-bold text-[14px] text-white truncate leading-tight transition-colors group-hover/item:text-blue-400'>
											{user.fullName}
										</span>
										<span className='text-[12px] font-bold text-gray-500 truncate mt-0.5 tracking-tight'>@{user.username}</span>
									</div>
								</Link>
								<button
									className='btn-primary-modern !py-1.5 !px-5 !text-[11px] !rounded-xl pointer-events-auto active:scale-95'
									onClick={(e) => {
										e.preventDefault();
										follow(user._id);
									}}
								>
									{isPending ? <LoadingSpinner size='xs' /> : "Connect"}
								</button>
							</div>
						))}
				</div>

				<div className='mt-8 pt-6 border-t border-white/5'>
					<div className='flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest'>
						<a href="#" className='hover:text-gray-400'>Terms</a>
						<a href="#" className='hover:text-gray-400'>Privacy</a>
						<a href="#" className='hover:text-gray-400'>Ads Info</a>
						<p className='ml-auto text-blue-500/40'>© 2024 SPHERE</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default RightPanel;
