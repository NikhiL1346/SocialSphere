interface LoadingSpinnerProps {
	size?: "xs" | "sm" | "md" | "lg";
	color?: string;
}

const LoadingSpinner = ({ size = "md", color = "text-blue-500" }: LoadingSpinnerProps) => {
	const sizeClass = `loading-${size}`;

	return (
		<div className='flex items-center justify-center p-2'>
			<span className={`loading loading-spinner ${sizeClass} ${color} opacity-80`} />
		</div>
	);
};

export default LoadingSpinner;
