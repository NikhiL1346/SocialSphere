import { useQuery } from "@tanstack/react-query";
import { User, Message as MessageType } from "../../types";

interface MessageProps {
	message: MessageType;
}

const Message = ({ message }: MessageProps) => {
	const { data: authUser } = useQuery<User>({ queryKey: ["authUser"] });
	const fromMe = message.senderId === authUser?._id;

	return (
		<div className={`flex w-full mb-1 ${fromMe ? "justify-end" : "justify-start"}`}>
			<div className={`flex flex-col max-w-[80%] md:max-w-[70%] group`}>
				<div
					className={`relative px-5 py-3 rounded-[2rem] shadow-sm transition-all duration-300 ${fromMe
						? "bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-tr-none"
						: "bg-white/[0.05] border border-white/5 text-gray-200 rounded-tl-none group-hover:bg-white/[0.08]"
						}`}
				>
					{message.text && (
						<p className='text-[17px] leading-relaxed whitespace-pre-wrap break-words font-medium'>
							{message.text}
						</p>
					)}

					{message.image && (
						<div className='mt-2 overflow-hidden rounded-2xl border border-black/20'>
							<img
								src={message.image}
								alt='Attachment'
								className='w-full h-auto object-cover transition-transform duration-500 hover:scale-105'
							/>
						</div>
					)}
				</div>

				<div className={`flex items-center gap-2 mt-1.5 px-3 ${fromMe ? "justify-end" : "justify-start"}`}>
					<span className='text-[12px] font-bold text-gray-600 tracking-tighter uppercase'>
						{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
					</span>
					{fromMe && (
						<div className='w-4 h-4 flex items-center justify-center'>
							<svg className='w-3.5 h-3.5 text-blue-500' fill="currentColor" viewBox="0 0 20 20">
								<path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
							</svg>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default Message;
