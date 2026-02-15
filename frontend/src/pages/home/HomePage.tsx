import { useState } from "react";
import { MdOutlineExplore, MdPeople } from "react-icons/md";
import Posts from "../../components/common/Posts";
import CreatePost from "./CreatePost";
import { motion, AnimatePresence } from "framer-motion";

const HomePage = () => {
	const [feedType, setFeedType] = useState<"forYou" | "following">("forYou");

	return (
		<div className='flex-grow min-h-screen bg-mesh'>
			{/* High-Fidelity Sticky Header */}
			<div className='sticky top-0 z-40 w-full backdrop-blur-md bg-black/60 border-b border-white/5'>
				<div className='flex items-center justify-between px-6 py-3 lg:hidden'>
					<span className='text-2xl font-bold text-gradient uppercase tracking-tight'>Sphere</span>
				</div>
				<div className='flex w-full'>
					{[
						{ type: "forYou" as const, label: "For You", icon: MdOutlineExplore },
						{ type: "following" as const, label: "Following", icon: MdPeople },
					].map((tab) => (
						<button
							key={tab.type}
							className={`flex-1 p-4 transition-all duration-300 relative group overflow-hidden
								${feedType === tab.type ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
							onClick={() => setFeedType(tab.type)}
						>
							<div className='flex items-center justify-center gap-3 relative z-10'>
								<tab.icon className={`w-6 h-6 transition-all duration-300 
									${feedType === tab.type ? "text-blue-500 scale-105" : "group-hover:scale-105"}`}
								/>
								<span className={`font-bold text-lg tracking-tight transition-all duration-300 ${feedType === tab.type ? "opacity-100" : "opacity-70"}`}>
									{tab.label}
								</span>
							</div>

							{feedType === tab.type && (
								<motion.div
									layoutId="header-active-tab"
									className='absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-blue-500 rounded-t-full shadow-[0_-2px_10px_rgba(59,130,246,0.5)]'
								/>
							)}

							<div className='absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none' />
						</button>
					))}
				</div>
			</div>

			<div className='max-w-3xl mx-auto'>
				{/* High-Fidelity Create Post Area */}
				<div className='p-8'>
					<CreatePost />
				</div>

				{/* Feed Section */}
				<AnimatePresence mode="wait">
					<motion.div
						key={feedType}
						initial={{ opacity: 0, scale: 0.98 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 1.02 }}
						transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
						className='px-8 pb-20'
					>
						<Posts feedType={feedType} />
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
};

export default HomePage;
