const ProfileHeaderSkeleton = () => {
	return (
		<div className='flex flex-col w-full animate-pulse'>
			{/* Sticky Header Skeleton */}
			<div className='p-4 border-b border-white/5 flex items-center gap-6'>
				<div className='w-8 h-8 rounded-xl bg-white/5' />
				<div className='flex flex-col gap-2'>
					<div className='h-4 w-32 rounded-lg bg-white/10' />
					<div className='h-2 w-20 rounded-lg bg-white/5' />
				</div>
			</div>

			{/* Cover and Avatar Skeleton */}
			<div className='relative h-52 w-full bg-white/5'>
				<div className='absolute -bottom-16 left-6 w-32 h-32 rounded-3xl bg-white/10 ring-[6px] ring-black' />
			</div>

			<div className='flex justify-end p-4 mt-4'>
				<div className='h-10 w-32 rounded-xl bg-white/10' />
			</div>

			<div className='px-6 mt-14 space-y-6'>
				<div className='space-y-3'>
					<div className='h-8 w-48 rounded-xl bg-white/10' />
					<div className='h-4 w-32 rounded-lg bg-white/5' />
				</div>

				<div className='space-y-4'>
					<div className='h-3 w-full max-w-lg rounded-lg bg-white/5' />
					<div className='h-3 w-2/3 rounded-lg bg-white/5' />
				</div>

				<div className='flex gap-6 py-4 border-y border-white/5'>
					<div className='h-6 w-24 rounded-lg bg-white/5' />
					<div className='h-6 w-24 rounded-lg bg-white/5' />
				</div>
			</div>
		</div>
	);
};

export default ProfileHeaderSkeleton;
