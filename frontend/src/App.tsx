import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/login/LoginPage";
import SignUpPage from "./pages/auth/signup/SignUpPage";
import NotificationPage from "./pages/notification/NotificationPage";
import ProfilePage from "./pages/profile/ProfilePage";
import MessagesPage from "./pages/messages/MessagesPage";

import Sidebar from "./components/common/Sidebar";
import RightPanel from "./components/common/RightPanel";

import { Toaster } from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import LoadingSpinner from "./components/common/LoadingSpinner";
import { User } from "./types";
import { motion, AnimatePresence } from "framer-motion";

function App() {
	const location = useLocation();
	const { data: authUser, isLoading } = useQuery<User | null>({
		queryKey: ["authUser"],
		queryFn: async () => {
			try {
				const res = await fetch("/api/auth/me");
				const data = await res.json();
				if (data.error) return null;
				if (!res.ok) {
					throw new Error(data.error || "Something went wrong");
				}
				return data;
			} catch (error: any) {
				throw new Error(error.message);
			}
		},
		retry: false,
	});

	if (isLoading) {
		return (
			<div className='h-screen flex justify-center items-center bg-black'>
				<LoadingSpinner size='lg' />
			</div>
		);
	}

	return (
		<div className='flex min-h-screen bg-black text-white selection:bg-blue-500/30 overflow-x-hidden font-outfit'>
			<div className='flex max-w-[1920px] mx-auto w-full relative'>
				{/* High-Fidelity Sidebar */}
				{authUser && (
					<div className='hidden md:flex w-24 lg:w-[350px] flex-shrink-0 border-r border-white/5'>
						<Sidebar />
					</div>
				)}

				{/* Dynamic Main Stage */}
				<main className='flex-grow min-h-screen pb-20 md:pb-0 relative'>
					<AnimatePresence mode='wait'>
						<motion.div
							key={location.pathname}
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -20 }}
							transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
							className='h-full'
						>
							<Routes location={location}>
								<Route path='/' element={authUser ? <HomePage /> : <Navigate to='/login' />} />
								<Route path='/login' element={!authUser ? <LoginPage /> : <Navigate to='/' />} />
								<Route path='/signup' element={!authUser ? <SignUpPage /> : <Navigate to='/' />} />
								<Route path='/notifications' element={authUser ? <NotificationPage /> : <Navigate to='/login' />} />
								<Route path='/profile/:username' element={authUser ? <ProfilePage /> : <Navigate to='/login' />} />
								<Route path='/messages' element={authUser ? <MessagesPage /> : <Navigate to='/login' />} />
							</Routes>
						</motion.div>
					</AnimatePresence>
				</main>

				{/* High-Fidelity Right Orbit */}
				{authUser && (
					<div className='hidden xl:block w-[450px] flex-shrink-0 border-l border-white/5'>
						<RightPanel />
					</div>
				)}

				<Toaster
					position="top-center"
					toastOptions={{
						style: {
							background: '#1A1A1A',
							color: '#fff',
							border: '1px solid rgba(255,255,255,0.1)',
							backdropFilter: 'blur(10px)',
							borderRadius: '16px',
							fontFamily: 'Outfit, sans-serif'
						},
					}}
				/>
			</div>
		</div>
	);
}

export default App;
