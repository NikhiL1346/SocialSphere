import { FaRegComment, FaRegHeart, FaTrash } from "react-icons/fa";
import { BiRepost } from "react-icons/bi";
import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import LoadingSpinner from "./LoadingSpinner";
import { formatPostDate } from "../../utils/date";
import { Post as PostType, User } from "../../types";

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
					method: "POST", // Controller uses POST
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: (updatedLikes) => {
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
					method: "POST", // Controller uses POST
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
		<div className='glass-card group overflow-hidden bg-white/[0.02] border-white/5'>
			<div className='p-4 flex gap-4'>
				<Link to={`/profile/${postOwner.username}`} className='flex-shrink-0'>
					<img
						src={postOwner.profileImg || "/avatar-placeholder.png"}
						className='w-11 h-11 rounded-xl object-cover ring-2 ring-white/5 transition-transform group-hover:scale-105'
						alt='profile'
					/>
				</Link>

				<div className='flex-grow min-w-0'>
					<div className='flex items-center justify-between gap-2 mb-1'>
						<div className='flex items-center gap-1.5 min-w-0'>
							<Link to={`/profile/${postOwner.username}`} className='font-bold text-[15px] hover:underline truncate'>
								{postOwner.fullName}
							</Link>
							<span className='text-gray-500 text-sm truncate'>@{postOwner.username}</span>
							<span className='text-gray-600 font-bold'>·</span>
							<span className='text-gray-500 text-sm whitespace-nowrap'>{formattedDate}</span>
						</div>

						{isMyPost && (
							<button
								onClick={(e) => { e.preventDefault(); deletePost(); }}
								className='p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all active:scale-90'
							>
								{isDeleting ? <LoadingSpinner size='sm' /> : <FaTrash className='w-3.5 h-3.5' />}
							</button>
						)}
					</div>

					<p className='text-[15px] leading-relaxed text-gray-200 mb-3 whitespace-pre-wrap break-words'>
						{post.text}
					</p>

					{post.img && (
						<div className='mb-4 rounded-2xl overflow-hidden border border-white/5'>
							<img
								src={post.img}
								className='w-full max-h-[512px] object-cover transition-transform duration-500 hover:scale-105'
								alt='post content'
							/>
						</div>
					)}

					<div className='flex items-center justify-between pt-1'>
						<button
							onClick={() => (document.getElementById("comments_modal" + post._id) as HTMLDialogElement).showModal()}
							className='flex items-center gap-2 text-gray-500 hover:text-sky-400 transition-colors group/btn'
						>
							<div className='p-2 group-hover/btn:bg-sky-400/10 rounded-lg transition-all'>
								<FaRegComment className='w-4 h-4' />
							</div>
							<span className='text-[13px] font-medium'>{post.comments.length}</span>
						</button>

						<button
							onClick={() => !isReposting && rePost()}
							className='flex items-center gap-2 text-gray-500 hover:text-emerald-400 transition-colors group/btn'
						>
							<div className='p-2 group-hover/btn:bg-emerald-400/10 rounded-lg transition-all'>
								{isReposting ? <LoadingSpinner size='sm' /> : <BiRepost className='w-6 h-6' />}
							</div>
						</button>

						<button
							onClick={() => !isLiking && likePost()}
							className={`flex items-center gap-2 transition-colors group/btn ${isLiked ? "text-pink-500" : "text-gray-500 hover:text-pink-500"}`}
						>
							<div className='p-2 group-hover/btn:bg-pink-500/10 rounded-lg transition-all'>
								{isLiking ? <LoadingSpinner size='sm' /> : <FaRegHeart className={`w-4 h-4 ${isLiked ? "fill-pink-500" : ""}`} />}
							</div>
							<span className='text-[13px] font-medium'>{post.likes.length}</span>
						</button>
					</div>
				</div>
			</div>

			{/* Modern Comments Modal */}
			<dialog id={`comments_modal${post._id}`} className='modal backdrop-blur-sm'>
				<div className='modal-box glass-card border-white/10 p-0 max-w-lg'>
					<div className='p-4 border-b border-white/5 flex items-center justify-between'>
						<h3 className='font-bold text-lg'>Comments</h3>
						<form method='dialog'>
							<button className='p-2 hover:bg-white/5 rounded-lg'>✕</button>
						</form>
					</div>

					<div className='p-4 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-4'>
						{post.comments.length === 0 ? (
							<div className='text-center py-10 text-gray-500'>
								<p className='text-sm'>No comments yet.</p>
								<p className='text-xs'>Be the first one to share your thoughts!</p>
							</div>
						) : (
							post.comments.map((comment) => (
								<div key={comment._id} className='flex gap-3'>
									<Link to={`/profile/${comment.user.username}`} className='flex-shrink-0'>
										<img
											src={comment.user.profileImg || "/avatar-placeholder.png"}
											className='w-9 h-9 rounded-lg object-cover ring-2 ring-white/5'
											alt='commenter'
										/>
									</Link>
									<div className='flex flex-col min-w-0'>
										<div className='flex items-center gap-1.5'>
											<span className='font-bold text-sm truncate'>{comment.user.fullName}</span>
											<span className='text-gray-500 text-xs truncate'>@{comment.user.username}</span>
										</div>
										<p className='text-sm text-gray-300'>{comment.text}</p>
									</div>
								</div>
							))
						)}
					</div>

					<form className='p-4 border-t border-white/5 flex gap-3' onSubmit={handlePostComment}>
						<textarea
							className='input-modern min-h-[44px] py-2 h-auto text-sm'
							placeholder='Add a comment...'
							value={comment}
							onChange={(e) => setComment(e.target.value)}
						/>
						<button
							disabled={isCommenting || !comment.trim()}
							className='btn-primary-modern !py-0 !px-5 whitespace-nowrap h-11 disabled:opacity-50'
						>
							{isCommenting ? <LoadingSpinner size='sm' /> : "Post"}
						</button>
					</form>
				</div>
				<form method='dialog' className='modal-backdrop bg-black/40'>
					<button>close</button>
				</form>
			</dialog>
		</div>
	);
};

export default Post;
