const PostSkeleton = () => {
	return (
		<div className='flex flex-col gap-4 w-full glass-card p-4 animate-pulse border-white/5'>
			<div className='flex gap-4 items-center'>
				<div className='w-11 h-11 rounded-xl bg-white/5 shrink-0'></div>
				<div className='flex flex-col gap-2'>
					<div className='h-3 w-20 rounded-lg bg-white/10'></div>
					<div className='h-2 w-32 rounded-lg bg-white/5'></div>
				</div>
			</div>
			<div className='h-48 w-full rounded-2xl bg-white/5'></div>
			<div className='flex justify-between mt-2 px-2'>
				<div className='h-4 w-12 rounded-lg bg-white/5'></div>
				<div className='h-4 w-12 rounded-lg bg-white/5'></div>
				<div className='h-4 w-12 rounded-lg bg-white/5'></div>
			</div>
		</div>
	);
};

export default PostSkeleton;
