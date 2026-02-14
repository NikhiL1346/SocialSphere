const RightPanelSkeleton = () => {
	return (
		<div className='flex items-center justify-between gap-4 animate-pulse'>
			<div className='flex gap-3 items-center flex-1'>
				<div className='w-11 h-11 rounded-xl bg-white/5 shrink-0'></div>
				<div className='flex flex-col gap-2 flex-1'>
					<div className='h-3 w-16 rounded-lg bg-white/10'></div>
					<div className='h-2 w-24 rounded-lg bg-white/5'></div>
				</div>
			</div>
			<div className='h-8 w-20 rounded-xl bg-white/5'></div>
		</div>
	);
};

export default RightPanelSkeleton;
