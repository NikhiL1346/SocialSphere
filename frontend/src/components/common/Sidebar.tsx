import X2Svg from "../svgs/X2";
import { MdHomeFilled } from "react-icons/md";
import { IoNotifications, IoSearchSharp } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import { BiLogOut, BiMessageDetail } from "react-icons/bi";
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
		{ icon: MdHomeFilled, label: "Home", href: "/", active: location.pathname === "/" },
		{ icon: IoNotifications, label: "Notifications", href: "/notifications", active: location.pathname === "/notifications" },
		{ icon: BiMessageDetail, label: "Messages", href: "/messages", active: location.pathname === "/messages" },
		{ icon: FaUser, label: "Profile", href: `/profile/${authUser?.username}`, active: location.pathname === `/profile/${authUser?.username}` },
	];

	return (
		<div className='flex flex-col h-screen sticky top-0 px-4 py-6 w-full'>
			<div className='flex items-center gap-3 px-4 mb-10'>
				<div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20'>
					<X2Svg className='w-6 h-6 fill-white' />
				</div>
				<span className='text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 hidden lg:block'>
					Sphere
				</span>
			</div>

			<nav className='flex-grow space-y-2'>
				{navItems.map((item) => (
					<Link
						key={item.label}
						to={item.href}
						className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 group
                            ${item.active
								? "bg-white/10 text-white"
								: "text-gray-400 hover:bg-white/5 hover:text-white"}`}
					>
						<item.icon className={`w-6 h-6 transition-transform duration-200 group-hover:scale-110 ${item.active ? "text-blue-500" : ""}`} />
						<span className='text-[17px] font-medium hidden lg:block'>{item.label}</span>
					</Link>
				))}

				<button
					onClick={() => setOverlay(true)}
					className='w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-gray-400 hover:bg-white/5 hover:text-white transition-all duration-200 group'
				>
					<IoSearchSharp className='w-6 h-6 transition-transform duration-200 group-hover:scale-110' />
					<span className='text-[17px] font-medium hidden lg:block'>Search</span>
				</button>
			</nav>

			{authUser && (
				<div className='mt-auto pt-6 border-t border-white/5'>
					<div className='flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-white/5 transition-all duration-200'>
						<Link to={`/profile/${authUser.username}`} className='flex items-center gap-3 min-w-0'>
							<img
								src={authUser.profileImg || "/avatar-placeholder.png"}
								className='w-10 h-10 rounded-xl object-cover ring-2 ring-white/5'
								alt='profile'
							/>
							<div className='hidden lg:block min-w-0'>
								<p className='text-sm font-bold truncate'>{authUser.fullName}</p>
								<p className='text-xs text-gray-500 truncate'>@{authUser.username}</p>
							</div>
						</Link>
						<button
							onClick={() => logout()}
							className='p-2 hover:bg-white/10 rounded-lg text-gray-500 hover:text-red-400 transition-colors'
						>
							<BiLogOut className='w-5 h-5' />
						</button>
					</div>
				</div>
			)}

			{/* Modern Search Overlay */}
			{showOverlay && (
				<div
					className='fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4 animate-in fade-in duration-200'
					onClick={() => setOverlay(false)}
				>
					<div className='absolute inset-0 bg-black/60 backdrop-blur-sm' />
					<div
						className='glass-card w-full max-w-xl h-[500px] flex flex-col p-4 relative'
						onClick={(e) => e.stopPropagation()}
					>
						<div className='relative mb-4'>
							<IoSearchSharp className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5' />
							<input
								autoFocus
								type='text'
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className='input-modern pl-12 h-12 text-base'
								placeholder='Search spheres...'
							/>
						</div>

						<div className='flex-grow overflow-y-auto custom-scrollbar space-y-2'>
							{isLoadingResults ? (
								<div className='flex items-center justify-center h-40'>
									<div className='w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin' />
								</div>
							) : searchResults.length > 0 ? (
								searchResults.map((user) => (
									<Link
										key={user._id}
										to={`/profile/${user.username}`}
										onClick={() => setOverlay(false)}
										className='flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all duration-200 active:scale-[0.98]'
									>
										<img
											src={user.profileImg || "/avatar-placeholder.png"}
											className='w-12 h-12 rounded-xl object-cover ring-1 ring-white/10'
											alt={user.username}
										/>
										<div className='flex-grow min-w-0'>
											<p className='font-bold text-sm'>{user.fullName}</p>
											<p className='text-xs text-gray-500'>@{user.username}</p>
										</div>
									</Link>
								))
							) : searchQuery && (
								<div className='text-center py-10'>
									<p className='text-gray-500 text-sm'>No users matching "{searchQuery}"</p>
								</div>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default Sidebar;
