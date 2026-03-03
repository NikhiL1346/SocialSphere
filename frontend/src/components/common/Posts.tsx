import Post from "./Post";
import PostSkeleton from "../skeletons/PostSkeleton";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Post as PostType } from "../../types";
import { motion } from "framer-motion";

interface PostsProps {
	feedType: string;
	username?: string;
	userId?: string;
}

interface PaginatedPosts {
	posts: PostType[];
	total: number;
	page: number;
	limit: number;
	hasMore: boolean;
}

const Posts = ({ feedType, username, userId }: PostsProps) => {
	const [page, setPage] = useState(1);
	const [allPosts, setAllPosts] = useState<PostType[]>([]);

	const getPostEndpoint = (p: number) => {
		const params = `?page=${p}&limit=20`;
		switch (feedType) {
			case "forYou":
				return `/api/posts/all${params}`;
			case "following":
				return `/api/posts/following${params}`;
			case "posts":
				return `/api/posts/user/${username}${params}`;
			case "likes":
				return `/api/posts/likes/${userId}${params}`;
			default:
				return `/api/posts/all${params}`;
		}
	};

	const {
		data,
		isLoading,
		isRefetching,
	} = useQuery<PaginatedPosts>({
		queryKey: ["posts", feedType, username, userId, page],
		queryFn: async () => {
			const res = await fetch(getPostEndpoint(page));
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || "Something went wrong");
			return json;
		},
	});

	// Reset posts list when the feed type changes
	useEffect(() => {
		setPage(1);
		setAllPosts([]);
	}, [feedType, username, userId]);

	// Append newly fetched page to accumulated list
	useEffect(() => {
		if (data?.posts) {
			setAllPosts((prev) =>
				page === 1 ? data.posts : [...prev, ...data.posts]
			);
		}
	}, [data, page]);

	const hasMore = data?.hasMore ?? false;

	return (
		<div className='space-y-6'>
			{(isLoading && page === 1) && (
				<div className='flex flex-col gap-6 animate-pulse'>
					<PostSkeleton />
					<PostSkeleton />
					<PostSkeleton />
				</div>
			)}
			{!isLoading && allPosts.length === 0 && (
				<div className='flex flex-col items-center justify-center py-20 text-gray-500'>
					<p className='text-lg font-medium'>Your sphere is quiet...</p>
					<p className='text-sm'>Start following users or share your first sphere!</p>
				</div>
			)}
			{allPosts.length > 0 && (
				<div className='flex flex-col gap-6'>
					{allPosts.map((post) => (
						<Post key={post._id} post={post} />
					))}
				</div>
			)}

			{hasMore && (
				<div className='flex justify-center py-6'>
					<motion.button
						whileHover={{ scale: 1.03 }}
						whileTap={{ scale: 0.97 }}
						onClick={() => setPage((p) => p + 1)}
						disabled={isRefetching}
						className='px-8 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold text-gray-300 hover:text-white transition-all disabled:opacity-50'
					>
						{isRefetching ? "Loading..." : "Load More"}
					</motion.button>
				</div>
			)}
		</div>
	);
};

export default Posts;

