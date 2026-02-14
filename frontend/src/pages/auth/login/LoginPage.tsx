import { useState, ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import X2Svg from "../../../components/svgs/X2";
import { MdOutlineMail, MdPassword } from "react-icons/md";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

const LoginPage = () => {
	const [formData, setFormData] = useState({
		username: "",
		password: "",
	});
	const queryClient = useQueryClient();

	const {
		mutate: loginMutation,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ username, password }: typeof formData) => {
			try {
				const res = await fetch("/api/auth/login", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ username, password }),
				});

				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Something went wrong");
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("Welcome back!", {
				icon: '👋',
				style: { background: '#1A1A1A', color: '#fff', borderRadius: '12px' }
			});
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
	});

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		loginMutation(formData);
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

			<div className='glass-card w-full max-w-[440px] p-8 md:p-10 relative z-10'>
				<div className='flex flex-col items-center mb-10'>
					<div className='w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-6'>
						<X2Svg className='w-8 h-8 fill-white' />
					</div>
					<h1 className='text-3xl font-bold tracking-tight text-white mb-2'>Welcome back</h1>
					<p className='text-gray-500 text-center font-medium'>
						Enter your credentials to access your sphere
					</p>
				</div>

				<form className='space-y-5' onSubmit={handleSubmit}>
					<div className='space-y-2'>
						<label className='text-sm font-semibold text-gray-400 ml-1'>Username</label>
						<div className='relative'>
							<MdOutlineMail className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5' />
							<input
								type='text'
								className='input-modern pl-12 h-12'
								placeholder='johndoe'
								name='username'
								onChange={handleInputChange}
								value={formData.username}
								required
							/>
						</div>
					</div>

					<div className='space-y-2'>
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
							/>
						</div>
					</div>

					{isError && (
						<div className='p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium'>
							{error.message}
						</div>
					)}

					<button
						disabled={isPending}
						className='btn-primary-modern w-full h-12 text-lg mt-4 disabled:opacity-50 flex items-center justify-center gap-2'
					>
						{isPending ? (
							<>
								<div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
								<span>Signing in...</span>
							</>
						) : (
							"Sign In"
						)}
					</button>
				</form>

				<div className='mt-10 pt-8 border-t border-white/5 text-center'>
					<p className='text-gray-400 font-medium'>
						New to SocialSphere?{" "}
						<Link to='/signup' className='text-blue-500 hover:text-blue-400 transition-colors font-bold ml-1'>
							Create an account
						</Link>
					</p>
				</div>
			</div>
		</div>
	);
};

export default LoginPage;
