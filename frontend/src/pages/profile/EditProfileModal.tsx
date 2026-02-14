import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import useUpdateUserProfile from "../../hooks/useUpdateUserProfile";
import { User } from "../../types";

interface EditProfileModalProps {
	authUser: User;
}

const EditProfileModal = ({ authUser }: EditProfileModalProps) => {
	const [formData, setFormData] = useState({
		fullName: "",
		username: "",
		email: "",
		bio: "",
		link: "",
		newPassword: "",
		currentPassword: "",
	});

	const { updateProfile, isUpdatingProfile } = useUpdateUserProfile();

	const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	useEffect(() => {
		if (authUser) {
			setFormData({
				fullName: authUser.fullName || "",
				username: authUser.username || "",
				email: authUser.email || "",
				bio: authUser.bio || "",
				link: authUser.link || "",
				newPassword: "",
				currentPassword: "",
			});
		}
	}, [authUser]);

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		await updateProfile(formData);
		(document.getElementById("edit_profile_modal") as HTMLDialogElement).close();
	};

	return (
		<>
			<button
				className='btn-primary-modern !py-1.5 !px-5 !text-sm'
				onClick={() => (document.getElementById("edit_profile_modal") as HTMLDialogElement).showModal()}
			>
				Edit profile
			</button>

			<dialog id='edit_profile_modal' className='modal backdrop-blur-sm'>
				<div className='modal-box glass-card bg-[#1A1A1A]/90 p-0 max-w-xl border-white/10'>
					<div className='p-6 border-b border-white/5'>
						<h3 className='font-bold text-xl tracking-tight'>Update Profile</h3>
						<p className='text-sm text-gray-400 mt-1'>Keep your sphere identity up to date</p>
					</div>

					<form className='p-6 space-y-5' onSubmit={handleSubmit}>
						<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
							<div className='space-y-1.5'>
								<label className='text-xs font-bold text-gray-500 ml-1'>Full Name</label>
								<input
									type='text'
									placeholder='John Doe'
									className='input-modern'
									value={formData.fullName}
									name='fullName'
									onChange={handleInputChange}
								/>
							</div>
							<div className='space-y-1.5'>
								<label className='text-xs font-bold text-gray-500 ml-1'>Username</label>
								<input
									type='text'
									placeholder='johndoe'
									className='input-modern'
									value={formData.username}
									name='username'
									onChange={handleInputChange}
								/>
							</div>
						</div>

						<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
							<div className='space-y-1.5'>
								<label className='text-xs font-bold text-gray-500 ml-1'>Email</label>
								<input
									type='email'
									placeholder='email@example.com'
									className='input-modern'
									value={formData.email}
									name='email'
									onChange={handleInputChange}
								/>
							</div>
							<div className='space-y-1.5'>
								<label className='text-xs font-bold text-gray-500 ml-1'>Portfolio/Link</label>
								<input
									type='text'
									placeholder='https://yourlink.com'
									className='input-modern'
									value={formData.link}
									name='link'
									onChange={handleInputChange}
								/>
							</div>
						</div>

						<div className='space-y-1.5'>
							<label className='text-xs font-bold text-gray-500 ml-1'>Bio</label>
							<textarea
								placeholder='Tell the sphere about yourself...'
								className='input-modern min-h-[100px] py-3'
								value={formData.bio}
								name='bio'
								onChange={handleInputChange}
							/>
						</div>

						<div className='pt-2 border-t border-white/5 space-y-4'>
							<p className='text-sm font-bold text-blue-500/80'>Change Password</p>
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								<div className='space-y-1.5'>
									<label className='text-xs font-bold text-gray-500 ml-1'>Current Password</label>
									<input
										type='password'
										placeholder='••••••••'
										className='input-modern'
										value={formData.currentPassword}
										name='currentPassword'
										onChange={handleInputChange}
									/>
								</div>
								<div className='space-y-1.5'>
									<label className='text-xs font-bold text-gray-500 ml-1'>New Password</label>
									<input
										type='password'
										placeholder='••••••••'
										className='input-modern'
										value={formData.newPassword}
										name='newPassword'
										onChange={handleInputChange}
									/>
								</div>
							</div>
						</div>

						<div className='flex justify-end gap-3 pt-4'>
							<button
								type='button'
								onClick={() => (document.getElementById("edit_profile_modal") as HTMLDialogElement).close()}
								className='px-6 py-2.5 rounded-xl font-bold text-gray-400 hover:bg-white/5 transition-all'
							>
								Cancel
							</button>
							<button
								disabled={isUpdatingProfile}
								className='btn-primary-modern !py-0 !px-8 h-11'
							>
								{isUpdatingProfile ? (
									<div className='flex items-center gap-2'>
										<div className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
										<span>Saving...</span>
									</div>
								) : "Save Changes"}
							</button>
						</div>
					</form>
				</div>
				<form method='dialog' className='modal-backdrop bg-black/40'>
					<button className='outline-none'>close</button>
				</form>
			</dialog>
		</>
	);
};

export default EditProfileModal;
