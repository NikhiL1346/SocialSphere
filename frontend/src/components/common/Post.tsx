import { FaRegComment, FaRegHeart, FaHeart, FaTrash } from "react-icons/fa";
import { BiRepost } from "react-icons/bi";
import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import LoadingSpinner from "./LoadingSpinner";
import { formatPostDate } from "../../utils/date";
import { Post as PostType, User } from "../../types";
import { motion, AnimatePresence } from "framer-motion";

interface PostProps {
	post: PostType;
}

const Post = ({ post }: PostProps) => {
	const [comment, setComment] = useState("");
	const { data: authUser } = useQuery<User>({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();
	const postOwner = post.user;
	const isLiked = authUser ? post.likes.includes(authUser._id) : false;
	const isMyPost = authUser?._id === post.user._id;
	const formattedDate = formatPostDate(post.createdAt);

	const [optimisticLikes, setOptimisticLikes] = useState(post.likes);
	const [isOptimisticallyLiked, setIsOptimisticallyLiked] = useState(isLiked);

	const { mutate: deletePost, isPending: isDeleting } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/posts/${post._id}`, {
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
			toast.success("Post deleted successfully", {
				style: { background: '#1A1A1A', color: '#fff' }
			});
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
	});

	const { mutate: rePost, isPending: isReposting } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/posts/repost/${post._id}`, {
					method: "POST",
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("Reposted successfully!", { icon: '🔄' });
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		}
	});

	const { mutate: likePost, isPending: isLiking } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/posts/like/${post._id}`, {
					method: "POST",
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: (updatedLikes) => {
			setOptimisticLikes(updatedLikes);
			setIsOptimisticallyLiked(authUser ? updatedLikes.includes(authUser._id) : false);

			queryClient.setQueryData<PostType[]>(["posts"], (oldData) => {
				if (!oldData) return [];
				return oldData.map((p) => {
					if (p._id === post._id) {
						return { ...p, likes: updatedLikes };
					}
					return p;
				});
			});
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	const { mutate: commentPost, isPending: isCommenting } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/posts/comment/${post._id}`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ text: comment }),
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("Comment posted successfully");
			setComment("");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	const handlePostComment = (e: FormEvent) => {
		e.preventDefault();
		if (isCommenting || !comment.trim()) return;
		commentPost();
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			whileInView={{ opacity: 1 }}
			viewport={{ once: true, margin: "-50px" }}
			className='glass-card group mb-6 hover:bg-white/[0.03] transition-colors duration-300 relative'
		>
			<div className='p-6 flex gap-5'>
				<Link to={`/profile/${postOwner.username}`} className='flex-shrink-0'>
					<div className="profile-ring opacity-90 group-hover:opacity-100 transition-opacity">
						<img
							src={postOwner.profileImg || "/avatar-placeholder.png"}
							className='w-12 h-12 rounded-full object-cover ring-2 ring-black'
							alt='profile'
						/>
					</div>
				</Link>

				<div className='flex-grow min-w-0'>
					<div className='flex items-center justify-between gap-4 mb-2'>
						<div className='flex items-center gap-3 min-w-0'>
							<Link to={`/profile/${postOwner.username}`} className='font-bold text-lg hover:text-blue-400 transition-colors truncate text-white'>
								{postOwner.fullName}
							</Link>
							<div className="flex items-center gap-2 opacity-60">
								<span className='text-gray-400 text-sm font-medium truncate'>@{postOwner.username}</span>
								<span className='text-gray-600 font-bold'>·</span>
								<span className='text-gray-500 text-xs font-medium whitespace-nowrap'>{formattedDate}</span>
							</div>
						</div>

						{isMyPost && (
							<button
								onClick={(e) => { e.preventDefault(); deletePost(); }}
								className='p-3 text-gray-700 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all active:scale-90 group/delete'
							>
								{isDeleting ? <LoadingSpinner size='sm' /> : <FaTrash className='w-4 h-4 transition-transform group-hover/delete:scale-110' />}
							</button>
						)}
					</div>

					<p className='text-base leading-relaxed text-gray-300 mb-4 whitespace-pre-wrap break-words font-normal'>
						{post.text}
					</p>

					{post.img && (
						<div
							className='mb-6 rounded-2xl overflow-hidden border border-white/5 shadow-lg relative group/img'
						>
							<img
								src={post.img}
								className='w-full max-h-[600px] object-cover'
								alt='post content'
							/>
						</div>
					)}

					<div className='flex items-center justify-between pt-3 border-t border-white/5'>
						<motion.button
							whileHover={{ scale: 1.1, color: "#60a5fa" }}
							whileTap={{ scale: 0.9 }}
							onClick={() => (document.getElementById("comments_modal" + post._id) as HTMLDialogElement).showModal()}
							className='flex items-center gap-2 text-gray-500 hover:text-blue-400 transition-all group/btn py-2'
						>
							<div className='p-2 group-hover/btn:bg-blue-500/10 rounded-full transition-all'>
								<FaRegComment size={18} />
							</div>
							<span className='text-sm font-medium'>{post.comments.length}</span>
						</motion.button>

						<motion.button
							whileHover={{ scale: 1.1, color: "#10b981" }}
							whileTap={{ scale: 0.9, rotate: 180 }}
							onClick={() => !isReposting && rePost()}
							className='flex items-center gap-2 text-gray-500 hover:text-emerald-400 transition-all group/btn py-2'
						>
							<div className='p-2 group-hover/btn:bg-emerald-400/10 rounded-full transition-all'>
								{isReposting ? <LoadingSpinner size='sm' /> : <BiRepost size={22} />}
							</div>
						</motion.button>

						<motion.button
							whileHover={{ scale: 1.1 }}
							whileTap={{ scale: 0.8 }}
							onClick={() => {
								if (!isLiking && authUser) {
									// Optimistic update
									const newIsLiked = !isOptimisticallyLiked;
									setIsOptimisticallyLiked(newIsLiked);
									setOptimisticLikes(prev =>
										newIsLiked
											? [...prev, authUser._id]
											: prev.filter(id => id !== authUser._id)
									);
									likePost();
								}
							}}
							className={`flex items-center gap-2 transition-all group/btn py-2 ${isOptimisticallyLiked ? "text-rose-500" : "text-gray-500 hover:text-rose-500"}`}
						>
							<div className='p-2 group-hover/btn:bg-rose-500/10 rounded-full transition-all'>
								{isLiking ? <LoadingSpinner size='sm' /> : (
									<div className="transform transition-transform">
										{isOptimisticallyLiked ? (
											<FaHeart size={18} className="fill-rose-500" />
										) : (
											<FaRegHeart size={18} />
										)}
									</div>
								)}
							</div>
							<span className='text-sm font-medium'>{optimisticLikes.length}</span>
						</motion.button>
					</div>
				</div>
			</div>

			{/* High-Fidelity Comments Modal */}
			<dialog id={`comments_modal${post._id}`} className='modal backdrop-blur-xl'>
				<div className='modal-box glass-card border flex flex-col p-0 max-w-2xl overflow-hidden'>
					<div className='p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]'>
						<div>
							<h3 className='font-black text-2xl tracking-tight'>Pulse</h3>
							<p className='text-xs font-black text-gray-500 uppercase tracking-widest mt-1'>Feedback Loop</p>
						</div>
						<form method='dialog'>
							<motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }} className='p-3 hover:bg-white/5 rounded-2xl text-xl'>✕</motion.button>
						</form>
					</div>

					<div className='p-6 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-6'>
						{post.comments.length === 0 ? (
							<div className='text-center py-20'>
								<motion.div
									animate={{ scale: [1, 1.1, 1] }}
									transition={{ repeat: Infinity, duration: 4 }}
									className="text-6xl mb-4 opacity-20"
								>
									💬
								</motion.div>
								<p className='text-gray-400 font-extrabold text-xl'>Silence is loud...</p>
								<p className='text-gray-600 text-sm mt-2'>Be the first to speak into the sphere.</p>
							</div>
						) : (
							post.comments.map((comment) => (
								<motion.div
									initial={{ opacity: 0, x: -10 }}
									animate={{ opacity: 1, x: 0 }}
									key={comment._id}
									className='flex gap-5 group/comment'
								>
									<Link to={`/profile/${comment.user.username}`} className='flex-shrink-0'>
										<div className="p-0.5 rounded-full bg-gradient-to-tr from-blue-500/20 to-transparent">
											<img
												src={comment.user.profileImg || "/avatar-placeholder.png"}
												className='w-12 h-12 rounded-full object-cover ring-2 ring-black'
												alt='commenter'
											/>
										</div>
									</Link>
									<div className='flex flex-col min-w-0'>
										<div className='flex items-center gap-2 mb-1'>
											<span className='font-black text-base truncate group-hover/comment:text-blue-400 transition-colors'>{comment.user.fullName}</span>
											<span className='text-gray-500 text-[10px] font-black uppercase tracking-widest'>@{comment.user.username}</span>
										</div>
										<p className='text-base text-gray-300 leading-relaxed font-medium'>{comment.text}</p>
									</div>
								</motion.div>
							))
						)}
					</div>

					<form className='p-6 border-t border-white/5 flex gap-4 bg-white/[0.01]' onSubmit={handlePostComment}>
						<textarea
							className='input-modern min-h-[60px] py-4 rounded-2xl text-base'
							placeholder='Drop your thoughts...'
							value={comment}
							onChange={(e) => setComment(e.target.value)}
						/>
						<motion.button
							whileHover={{ scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
							disabled={isCommenting || !comment.trim()}
							className='btn-primary-modern !px-8 h-[60px] disabled:opacity-50'
						>
							{isCommenting ? <LoadingSpinner size='sm' /> : "Sync"}
						</motion.button>
					</form>
				</div>
				<form method='dialog' className='modal-backdrop bg-black/60'>
					<button>close</button>
				</form>
			</dialog>
		</motion.div>
	);
};

export default Post;
