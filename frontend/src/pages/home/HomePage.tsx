import { useState } from "react";
import { MdOutlineExplore, MdPeople } from "react-icons/md";
import Posts from "../../components/common/Posts";
import CreatePost from "./CreatePost";

const HomePage = () => {
	const [feedType, setFeedType] = useState<"forYou" | "following">("forYou");

	return (
		<div className='flex-grow min-h-screen'>
			{/* Modern Sticky Header with Glassmorphism */}
			<div className='sticky top-0 z-40 w-full backdrop-blur-md bg-black/60 border-b border-white/5'>
				<div className='flex w-full'>
					<button
						className={`flex-1 p-4 transition-all duration-300 relative group overflow-hidden
							${feedType === "forYou" ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
						onClick={() => setFeedType("forYou")}
					>
						<div className='flex items-center justify-center gap-2 relative z-10'>
							<MdOutlineExplore className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${feedType === "forYou" ? "text-blue-500" : ""}`} />
							<span className='font-bold text-base tracking-tight'>For You</span>
						</div>
						{feedType === "forYou" && (
							<div className='absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-t-full shadow-[0_0_12px_rgba(59,130,246,0.5)]' />
						)}
					</button>

					<button
						className={`flex-1 p-4 transition-all duration-300 relative group overflow-hidden
							${feedType === "following" ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
						onClick={() => setFeedType("following")}
					>
						<div className='flex items-center justify-center gap-2 relative z-10'>
							<MdPeople className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${feedType === "following" ? "text-blue-500" : ""}`} />
							<span className='font-bold text-base tracking-tight'>Following</span>
						</div>
						{feedType === "following" && (
							<div className='absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-t-full shadow-[0_0_12px_rgba(59,130,246,0.5)]' />
						)}
					</button>
				</div>
			</div>

			<div className='max-w-2xl mx-auto'>
				{/* Modern Create Post Area */}
				<div className='p-4'>
					<CreatePost />
				</div>

				{/* Feed Section */}
				<div className='px-4 pb-10'>
					<Posts feedType={feedType} />
				</div>
			</div>
		</div>
	);
};

export default HomePage;
