import { CiImageOn } from "react-icons/ci";
import { useRef, useState, ChangeEvent, FormEvent } from "react";
import { IoCloseSharp } from "react-icons/io5";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { User } from "../../types";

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
					borderRadius: '12px',
					background: '#1A1A1A',
					color: '#fff',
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
		<div className='glass-card p-4 flex gap-4 bg-white/5 backdrop-blur-md'>
			<div className='flex-shrink-0'>
				<img
					src={authUser?.profileImg || "/avatar-placeholder.png"}
					className='w-11 h-11 rounded-xl object-cover ring-2 ring-white/5'
					alt="User"
				/>
			</div>

			<form className='flex-grow flex flex-col gap-3' onSubmit={handleSubmit}>
				<textarea
					className='w-full bg-transparent border-none text-[17px] focus:ring-0 placeholder-white/30 resize-none min-h-[60px] custom-scrollbar'
					placeholder="What's happening in your sphere?"
					value={text}
					onChange={(e) => setText(e.target.value)}
				/>

				{img && (
					<div className='relative w-full group'>
						<button
							type="button"
							className='absolute top-2 right-2 z-10 p-1.5 bg-black/60 backdrop-blur-md rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity'
							onClick={() => {
								setImg(null);
								if (imgRef.current) imgRef.current.value = "";
							}}
						>
							<IoCloseSharp className='w-5 h-5' />
						</button>
						<img
							src={img}
							className='w-full max-h-96 object-cover rounded-xl border border-white/10'
							alt="Selected"
						/>
					</div>
				)}

				<div className='flex justify-between items-center pt-3 border-t border-white/5'>
					<div className='flex gap-1'>
						<button
							type="button"
							className='p-2 hover:bg-blue-500/10 rounded-xl text-blue-500 transition-all duration-200 active:scale-90 group'
							onClick={() => imgRef.current?.click()}
						>
							<CiImageOn className='w-6 h-6 group-hover:scale-110 transition-transform' />
						</button>
						<input type='file' accept='image/*' hidden ref={imgRef} onChange={handleImgChange} />
					</div>

					<button
						type="submit"
						disabled={isPending || (!text.trim() && !img)}
						className='btn-primary-modern flex items-center gap-2 py-2 px-6 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100'
					>
						{isPending ? (
							<>
								<div className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
								<span>Sharing...</span>
							</>
						) : (
							"Sphere"
						)}
					</button>
				</div>
				{isError && <div className='text-red-500 text-sm mt-1 px-1'>{error.message}</div>}
			</form>
		</div>
	);
};

export default CreatePost;
