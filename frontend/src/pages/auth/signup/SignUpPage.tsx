import { Link } from "react-router-dom";
import { useState, ChangeEvent, FormEvent } from "react";
import X2Svg from "../../../components/svgs/X2";
import { MdOutlineMail, MdPassword, MdDriveFileRenameOutline, MdOutlineFace } from "react-icons/md";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

const SignUpPage = () => {
	const [formData, setFormData] = useState({
		email: "",
		username: "",
		fullName: "",
		password: "",
	});

	const queryClient = useQueryClient();

	const { mutate, isError, isPending, error } = useMutation({
		mutationFn: async ({ email, username, fullName, password }: typeof formData) => {
			try {
				const res = await fetch("/api/auth/signup", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ email, username, fullName, password }),
				});

				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Failed to create account");
				return data;
			} catch (error: any) {
				toast.error(error.message);
				throw error;
			}
		},
		onSuccess: () => {
			toast.success("Account created successfully!", {
				icon: '🎉',
				style: { background: '#1A1A1A', color: '#fff', borderRadius: '12px' }
			});
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
	});

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		mutate(formData);
	};

	const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	return (
		<div className='min-h-screen w-full flex items-center justify-center p-4 bg-black selection:bg-blue-500/30'>
			<div className='absolute inset-0 overflow-hidden pointer-events-none'>
				<div className='absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full' />
				<div className='absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full' />
			</div>

			<div className='glass-card w-full max-w-[480px] p-8 md:p-10 relative z-10'>
				<div className='flex flex-col items-center mb-8'>
					<div className='w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-6'>
						<X2Svg className='w-8 h-8 fill-white' />
					</div>
					<h1 className='text-3xl font-bold tracking-tight text-white mb-2'>Join SocialSphere</h1>
					<p className='text-gray-500 text-center font-medium'>
						Start sharing your spheres with the world today
					</p>
				</div>

				<form className='grid grid-cols-1 md:grid-cols-2 gap-4' onSubmit={handleSubmit}>
					<div className='space-y-2 col-span-2 md:col-span-1'>
						<label className='text-sm font-semibold text-gray-400 ml-1'>Email</label>
						<div className='relative'>
							<MdOutlineMail className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5' />
							<input
								type='email'
								className='input-modern pl-12 h-12'
								placeholder='email@example.com'
								name='email'
								onChange={handleInputChange}
								value={formData.email}
								required
							/>
						</div>
					</div>

					<div className='space-y-2 col-span-2 md:col-span-1'>
						<label className='text-sm font-semibold text-gray-400 ml-1'>Username</label>
						<div className='relative'>
							<MdOutlineFace className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5' />
							<input
								type='text'
								className='input-modern pl-12 h-12'
								placeholder='username'
								name='username'
								onChange={handleInputChange}
								value={formData.username}
								required
							/>
						</div>
					</div>

					<div className='space-y-2 col-span-2'>
						<label className='text-sm font-semibold text-gray-400 ml-1'>Full Name</label>
						<div className='relative'>
							<MdDriveFileRenameOutline className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5' />
							<input
								type='text'
								className='input-modern pl-12 h-12'
								placeholder='John Doe'
								name='fullName'
								onChange={handleInputChange}
								value={formData.fullName}
								required
							/>
						</div>
					</div>

					<div className='space-y-2 col-span-2'>
						<label className='text-sm font-semibold text-gray-400 ml-1'>Password</label>
						<div className='relative'>
							<MdPassword className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5' />
							<input
								type='password'
								className='input-modern pl-12 h-12'
								placeholder='••••••••'
								name='password'
								onChange={handleInputChange}
								value={formData.password}
								required
								minLength={6}
							/>
						</div>
					</div>

					{isError && (
						<div className='col-span-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium'>
							{error.message}
						</div>
					)}

					<button
						disabled={isPending}
						className='btn-primary-modern col-span-2 h-12 text-lg mt-2 disabled:opacity-50 flex items-center justify-center gap-2'
					>
						{isPending ? (
							<>
								<div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
								<span>Creating...</span>
							</>
						) : (
							"Create Account"
						)}
					</button>
				</form>

				<div className='mt-8 pt-6 border-t border-white/5 text-center'>
					<p className='text-gray-400 font-medium'>
						Already have an account?{" "}
						<Link to='/login' className='text-blue-500 hover:text-blue-400 transition-colors font-bold ml-1'>
							Sign in
						</Link>
					</p>
				</div>
			</div>
		</div>
	);
};

export default SignUpPage;
