import { CiImageOn } from "react-icons/ci";
import { useRef, useState, ChangeEvent, FormEvent } from "react";
import { IoCloseSharp } from "react-icons/io5";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { User } from "../../types";
import { motion, AnimatePresence } from "framer-motion";

const CreatePost = () => {
	const [text, setText] = useState("");
	const [img, setImg] = useState<string | null>(null);
	const imgRef = useRef<HTMLInputElement>(null);

	const { data: authUser } = useQuery<User>({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();

	const {
		mutate: createPost,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ text, img }: { text: string; img: string | null }) => {
			try {
				const res = await fetch("/api/posts/create", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ text, img }),
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			setText("");
			setImg(null);
			toast.success("Sphere shared successfully!", {
				icon: '🚀',
				style: {
					borderRadius: '16px',
					background: '#1A1A1A',
					color: '#fff',
					border: '1px solid rgba(255,255,255,0.1)'
				},
			});
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
	});

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (!text.trim() && !img) {
			toast.error("Don't leave the sphere empty!");
			return;
		}
		createPost({ text, img });
	};

	const handleImgChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				setImg(reader.result as string);
			};
			reader.readAsDataURL(file);
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			className='glass-card p-10 flex gap-8 bg-white/[0.03] backdrop-blur-3xl relative overflow-hidden group'
		>
			<div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

			<div className='flex-shrink-0'>
				<div className="profile-ring">
					<img
						src={authUser?.profileImg || "/avatar-placeholder.png"}
						className='w-16 h-16 rounded-full object-cover ring-4 ring-black'
						alt="User"
					/>
				</div>
			</div>

			<form className='flex-grow flex flex-col gap-6 relative z-10' onSubmit={handleSubmit}>
				<textarea
					className='w-full bg-transparent border-none text-2xl focus:ring-0 placeholder-white/20 resize-none min-h-[100px] custom-scrollbar font-medium tracking-tight'
					placeholder="Enlighten the sphere..."
					value={text}
					onChange={(e) => setText(e.target.value)}
				/>

				<AnimatePresence>
					{img && (
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							exit={{ scale: 0.9, opacity: 0 }}
							className='relative w-full group/img rounded-[2rem] overflow-hidden border border-white/10'
						>
							<button
								type="button"
								className='absolute top-4 right-4 z-10 p-2.5 bg-black/60 backdrop-blur-xl rounded-2xl text-white opacity-0 group-hover/img:opacity-100 transition-all hover:bg-red-500/80 shadow-2xl'
								onClick={() => {
									setImg(null);
									if (imgRef.current) imgRef.current.value = "";
								}}
							>
								<IoCloseSharp className='w-6 h-6' />
							</button>
							<img
								src={img}
								className='w-full max-h-[500px] object-cover transition-transform duration-700 group-hover/img:scale-105'
								alt="Selected"
							/>
						</motion.div>
					)}
				</AnimatePresence>

				<div className='flex justify-between items-center pt-6 border-t border-white/5'>
					<div className='flex gap-2'>
						<motion.button
							whileHover={{ scale: 1.1, backgroundColor: "rgba(59, 130, 246, 0.1)" }}
							whileTap={{ scale: 0.9 }}
							type="button"
							className='p-4 rounded-2xl text-blue-500 transition-all group/btn'
							onClick={() => imgRef.current?.click()}
						>
							<CiImageOn className='w-8 h-8 group-hover/btn:scale-110 transition-transform' />
						</motion.button>
						<input type='file' accept='image/*' hidden ref={imgRef} onChange={handleImgChange} />
					</div>

					<motion.button
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						type="submit"
						disabled={isPending || (!text.trim() && !img)}
						className='btn-primary-modern flex items-center gap-3 py-4 px-10 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 shadow-2xl'
					>
						{isPending ? (
							<>
								<div className='w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin' />
								<span className="font-black">SYNCING...</span>
							</>
						) : (
							<span className="font-black underline-offset-4 decoration-2">SPHERE</span>
						)}
					</motion.button>
				</div>
				{isError && (
					<motion.div
						initial={{ opacity: 0, y: -10 }}
						animate={{ opacity: 1, y: 0 }}
						className='text-red-400 text-sm font-black uppercase tracking-widest mt-2 px-1'
					>
						{error.message}
					</motion.div>
				)}
			</form>
		</motion.div>
	);
};

export default CreatePost;
