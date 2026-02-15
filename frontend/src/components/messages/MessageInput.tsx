import { useState, useRef, ChangeEvent, FormEvent } from "react";
import { IoSend } from "react-icons/io5";
import { BsFillImageFill } from "react-icons/bs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useSocketContext } from "../../context/SocketContext";
import { Message as MessageType } from "../../types";

interface MessageInputProps {
	receiverId: string;
}

const MessageInput = ({ receiverId }: MessageInputProps) => {
	const [text, setText] = useState("");
	const [image, setImage] = useState<string | null>(null);
	const imgRef = useRef<HTMLInputElement>(null);
	const queryClient = useQueryClient();
	const { socket } = useSocketContext();
	const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	const handleTyping = (e: ChangeEvent<HTMLInputElement>) => {
		setText(e.target.value);

		if (!socket) return;

		socket.emit("typing", receiverId);

		if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

		typingTimeoutRef.current = setTimeout(() => {
			socket.emit("stopTyping", receiverId);
		}, 2000);
	};

	const { mutate: sendMessage, isPending } = useMutation({
		mutationFn: async ({ text, image }: { text: string; image: string | null }) => {
			const res = await fetch(`/api/messages/send/${receiverId}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text, image }),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to send message");
			return data;
		},
		onSuccess: (newMessage: MessageType) => {
			setText("");
			setImage(null);
			if (imgRef.current) imgRef.current.value = "";

			// Optimistically matching the query key used in MessageContainer
			queryClient.setQueryData<MessageType[]>(["messages", receiverId], (oldMessages) => {
				return [...(oldMessages || []), newMessage];
			});
		},
		onError: (error: any) => {
			toast.error(error.message);
		},
	});

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (!text.trim() && !image) return;
		sendMessage({ text, image });
	};

	const handleImgChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				setImage(reader.result as string);
			};
			reader.readAsDataURL(file);
		}
	};

	return (
		<form className='flex flex-col gap-2' onSubmit={handleSubmit}>
			{image && (
				<div className='relative w-32 aspect-square group animate-in zoom-in duration-200'>
					<img
						src={image}
						className='w-full h-full object-cover rounded-2xl ring-2 ring-white/10'
						alt='selected'
					/>
					<button
						type='button'
						onClick={() => {
							setImage(null);
							if (imgRef.current) imgRef.current.value = "";
						}}
						className='absolute -top-2 -right-2 bg-black/60 backdrop-blur-md hover:bg-red-500 rounded-xl w-7 h-7 flex items-center justify-center text-xs text-white border border-white/10 transition-colors active:scale-90 shadow-lg'
					>
						✕
					</button>
				</div>
			)}

			<div className='flex items-center gap-4 bg-white/[0.03] border border-white/5 rounded-[2rem] p-2 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all'>
				<input
					type='file'
					className='hidden'
					ref={imgRef}
					onChange={handleImgChange}
					accept='image/*'
				/>
				<button
					type='button'
					className='p-3 hover:bg-white/5 rounded-2xl transition-all text-blue-500 active:scale-90'
					onClick={() => imgRef.current?.click()}
				>
					<BsFillImageFill size={24} />
				</button>

				<input
					type='text'
					className='flex-1 bg-transparent text-white px-2 py-3 focus:outline-none text-[17px] font-medium placeholder-gray-600'
					placeholder='Share a sphere...'
					value={text}
					onChange={handleTyping}
				/>

				<button
					type='submit'
					disabled={isPending || (!text.trim() && !image)}
					className='p-3.5 bg-gradient-to-br from-blue-500 to-indigo-600 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] rounded-2xl text-white transition-all disabled:opacity-50 disabled:scale-100 active:scale-90'
				>
					{isPending ? (
						<div className='w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin' />
					) : (
						<IoSend size={22} />
					)}
				</button>
			</div>
		</form>
	);
};

export default MessageInput;
