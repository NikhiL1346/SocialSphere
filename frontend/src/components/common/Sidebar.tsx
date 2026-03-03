import { motion, AnimatePresence } from "framer-motion";
import X2Svg from "../svgs/X2";
import { MdHomeFilled, MdExplore } from "react-icons/md";
import { IoNotifications, IoSearchSharp, IoChatbubbleEllipses } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useState, useEffect } from "react";
import { User } from "../../types";

const Sidebar = () => {
	const queryClient = useQueryClient();
	const location = useLocation();
	const { mutate: logout } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch("/api/auth/logout", {
					method: "POST",
				});
				const data = await res.json();
				if (!res.ok) {
					throw new Error(data.error || "Something went wrong");
				}
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
		onError: () => {
			toast.error("Logout failed");
		},
	});

	const { data: authUser } = useQuery<User>({ queryKey: ["authUser"] });
	const [showOverlay, setOverlay] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [searchResults, setSearchResults] = useState<User[]>([]);
	const [isLoadingResults, setIsLoadingResults] = useState(false);

	const fetchSearchResults = async (query: string) => {
		if (!query.trim()) {
			setSearchResults([]);
			return;
		}

		try {
			setIsLoadingResults(true);
			const res = await fetch(`/api/search/${query}`);
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to fetch search results");
			setSearchResults(data || []);
		} catch (error) {
			console.error("Error fetching search results:", error);
		} finally {
			setIsLoadingResults(false);
		}
	};

	useEffect(() => {
		const debounceTimeout = setTimeout(() => {
			if (searchQuery) fetchSearchResults(searchQuery);
		}, 500);
		return () => clearTimeout(debounceTimeout);
	}, [searchQuery]);

	const navItems = [
		{ icon: MdHomeFilled, label: "Home", href: "/", active: location.pathname === "/" && !showOverlay },
		{ icon: MdExplore, label: "Explore", href: "#", active: showOverlay },
		{ icon: IoNotifications, label: "Notifications", href: "/notifications", active: location.pathname === "/notifications" && !showOverlay },
		{ icon: IoChatbubbleEllipses, label: "Messages", href: "/messages", active: location.pathname === "/messages" && !showOverlay },
		{ icon: FaUser, label: "Profile", href: `/profile/${authUser?.username}`, active: location.pathname === `/profile/${authUser?.username}` && !showOverlay },
	];

	return (
		<>
			<div className='flex flex-col h-screen sticky top-0 px-6 py-8 w-full select-none z-[100]'>
				<div className='flex items-center gap-4 px-2 mb-10 group cursor-pointer'>
					<Link to='/'>
						<motion.div
							whileHover={{ rotate: 5, scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
							onClick={() => setOverlay(false)}
							className='w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20'
						>
							<X2Svg className='w-7 h-7 fill-white' />
						</motion.div>
					</Link>
					<div className='hidden lg:flex flex-col'>
						<span className='text-2xl font-bold text-white tracking-tight leading-none'>
							Sphere
						</span>
						<span className='text-[10px] font-bold text-blue-500 tracking-widest uppercase mt-1 opacity-80'>
							Social Engine
						</span>
					</div>
				</div>

				<nav className='flex-grow space-y-3'>
					{navItems.map((item) => {
						const isSearch = item.label === "Explore";
						const content = (
							<motion.div
								whileHover={{ x: 5 }}
								whileTap={{ scale: 0.98 }}
								className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                                ${item.active
										? "bg-blue-600/20 text-blue-500 border border-blue-500/30"
										: "text-gray-400 hover:text-white hover:bg-white/[0.03] border border-transparent"}`}
							>
								{item.active && (
									<motion.div
										layoutId="sidebar-active"
										className="absolute inset-y-2 left-0 w-1.5 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
									/>
								)}
								<item.icon className={`w-7 h-7 transition-all duration-200 ${item.active ? "text-blue-500 scale-110" : "group-hover:text-blue-400"}`} />
								<span className={`text-lg font-bold hidden lg:block tracking-tight ${item.active ? "text-white" : "opacity-90 grayscale group-hover:grayscale-0"}`}>
									{item.label}
								</span>
							</motion.div>
						);

						return isSearch ? (
							<button key={item.label} onClick={() => setOverlay(true)} className="w-full text-left">
								{content}
							</button>
						) : (
							<Link key={item.label} to={item.href} onClick={() => setOverlay(false)} className="block">
								{content}
							</Link>
						);
					})}
				</nav>

				{authUser && (
					<div className='mt-auto pt-8 border-t border-white/5'>
						<motion.div
							whileHover={{ backgroundColor: "rgba(255,255,255,0.05)" }}
							className='flex items-center justify-between gap-3 p-4 rounded-xl transition-all duration-200'
						>
							<Link to={`/profile/${authUser.username}`} className='flex items-center gap-4 min-w-0'>
								<div className="profile-ring">
									<img
										src={authUser.profileImg || "/avatar-placeholder.png"}
										className='w-10 h-10 rounded-full object-cover ring-2 ring-black'
										alt='profile'
									/>
								</div>
								<div className='hidden lg:block min-w-0'>
									<p className='text-base font-bold truncate leading-tight'>{authUser.fullName}</p>
									<p className='text-xs font-medium text-gray-500 truncate mt-0.5'>@{authUser.username}</p>
								</div>
							</Link>
							<motion.button
								whileHover={{ scale: 1.1, color: "#f87171" }}
								whileTap={{ scale: 0.9 }}
								onClick={() => logout()}
								className='p-2 text-gray-500 transition-colors'
							>
								<BiLogOut className='w-6 h-6' />
							</motion.button>
						</motion.div>
					</div>
				)}
			</div>

			{/* Modern Search Overlay */}
			<AnimatePresence>
				{showOverlay && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className='fixed inset-0 z-[90] flex items-start justify-center pt-20 px-4'
						onClick={() => setOverlay(false)}
					>
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							exit={{ scale: 0.9, opacity: 0 }}
							className='absolute inset-0 bg-black/60 backdrop-blur-2xl'
						/>
						<motion.div
							initial={{ y: 20, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							exit={{ y: 20, opacity: 0 }}
							className='glass-card w-full max-w-xl h-[500px] flex flex-col p-6 relative'
							onClick={(e) => e.stopPropagation()}
						>
							<div className='relative mb-6'>
								<IoSearchSharp className='absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6' />
								<input
									autoFocus
									type='text'
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									className='input-modern pl-14 h-14 text-lg'
									placeholder='Search spheres...'
								/>
							</div>

							<div className='flex-grow overflow-y-auto custom-scrollbar space-y-3 pr-2'>
								{isLoadingResults ? (
									<div className='flex items-center justify-center h-40'>
										<div className='w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin' />
									</div>
								) : searchResults.length > 0 ? (
									searchResults.map((user) => (
										<Link
											key={user._id}
											to={`/profile/${user.username}`}
											onClick={() => setOverlay(false)}
											className='flex items-center gap-5 p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 transition-all duration-300 active:scale-[0.98] group'
										>
											<div className="profile-ring opacity-50 group-hover:opacity-100 transition-opacity">
												<img
													src={user.profileImg || "/avatar-placeholder.png"}
													className='w-12 h-12 rounded-full object-cover ring-2 ring-black'
													alt={user.username}
												/>
											</div>
											<div className='flex-grow min-w-0'>
												<p className='font-black text-base leading-tight'>{user.fullName}</p>
												<p className='text-xs font-black text-gray-500 uppercase tracking-widest mt-0.5'>@{user.username}</p>
											</div>
										</Link>
									))
								) : searchQuery && (
									<div className='text-center py-10'>
										<p className='text-gray-500 font-bold'>No users matching "{searchQuery}"</p>
									</div>
								)}
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
};

export default Sidebar;
