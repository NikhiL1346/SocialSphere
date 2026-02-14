export const formatPostDate = (createdAt: string | number | Date): string => {
	const date = new Date(createdAt);
	const now = new Date();
	const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

	if (diffInSeconds < 60) return "just now";
	if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
	if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
	
	const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
	if (date.getFullYear() !== now.getFullYear()) {
		options.year = "numeric";
	}
	return date.toLocaleDateString("en-US", options);
};

export const formatChatTime = (createdAt: string | number | Date): string => {
	const date = new Date(createdAt);
	return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
};

export const formatMemberSinceDate = (createdAt: string | number | Date): string => {
	const date = new Date(createdAt);
	const months = [
		"January", "February", "March", "April", "May", "June",
		"July", "August", "September", "October", "November", "December"
	];
	const month = months[date.getMonth()];
	const year = date.getFullYear();
	return `Joined ${month} ${year}`;
};
