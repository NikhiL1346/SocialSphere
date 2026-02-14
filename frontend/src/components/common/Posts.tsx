import Post from "./Post";
import PostSkeleton from "../skeletons/PostSkeleton";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Post as PostType } from "../../types";

interface PostsProps {
	feedType: string;
	username?: string;
	userId?: string;
}

const Posts = ({ feedType, username, userId }: PostsProps) => {
	const getPostEndpoint = () => {
		switch (feedType) {
			case "forYou":
				return "/api/posts/all";
			case "following":
				return "/api/posts/following";
			case "posts":
				return `/api/posts/user/${username}`;
			case "likes":
				return `/api/posts/likes/${userId}`;
			default:
				return "/api/posts/all";
		}
	};

	const POST_ENDPOINT = getPostEndpoint();

	const {
		data: posts,
		isLoading,
		refetch,
		isRefetching,
	} = useQuery<PostType[]>({
		queryKey: ["posts"],
		queryFn: async () => {
			try {
				const res = await fetch(POST_ENDPOINT);
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
	});

	useEffect(() => {
		refetch();
	}, [feedType, refetch, username, userId]);

	return (
		<div className='space-y-6'>
			{(isLoading || isRefetching) && (
				<div className='flex flex-col gap-6 animate-pulse'>
					<PostSkeleton />
					<PostSkeleton />
					<PostSkeleton />
				</div>
			)}
			{!isLoading && !isRefetching && posts?.length === 0 && (
				<div className='flex flex-col items-center justify-center py-20 text-gray-500'>
					<p className='text-lg font-medium'>Your sphere is quiet...</p>
					<p className='text-sm'>Start following users or share your first sphere!</p>
				</div>
			)}
			{!isLoading && !isRefetching && posts && (
				<div className='flex flex-col gap-6'>
					{posts.map((post) => (
						<Post key={post._id} post={post} />
					))}
				</div>
			)}
		</div>
	);
};

export default Posts;
