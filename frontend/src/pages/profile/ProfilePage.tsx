import { useEffect, useRef, useState, ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import Posts from "../../components/common/Posts";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ProfileHeaderSkeleton from "../../components/skeletons/ProfileHeaderSkeleton";
import EditProfileModal from "./EditProfileModal";
import { FaArrowLeft } from "react-icons/fa6";
import { IoCalendarOutline, IoLinkOutline } from "react-icons/io5";
import { MdEdit } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import { formatMemberSinceDate } from "../../utils/date";
import useFollow from "../../hooks/useFollow";
import useUpdateUserProfile from "../../hooks/useUpdateUserProfile";
import { User } from "../../types";
import { motion, AnimatePresence } from "framer-motion";

const ProfilePage = () => {
  const [coverImg, setCoverImg] = useState<string | null>(null);
  const [profileImg, setProfileImg] = useState<string | null>(null);
  const [feedType, setFeedType] = useState<"posts" | "likes">("posts");
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayType, setOverlayType] = useState<"followers" | "following" | null>(null);
  const [connectionList, setConnectionList] = useState<User[]>([]);
  const [isLoadingConnections, setIsLoadingConnections] = useState(false);

  const coverImgRef = useRef<HTMLInputElement>(null);
  const profileImgRef = useRef<HTMLInputElement>(null);
  const { username } = useParams<{ username: string }>();

  const { follow, isPending } = useFollow();
  const { data: authUser } = useQuery<User>({ queryKey: ["authUser"] });

  const {
    data: user,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery<User>({
    queryKey: ["userProfile", username],
    queryFn: async () => {
      try {
        const res = await fetch(`/api/users/profile/${username}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Something went wrong");
        return data;
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  });

  const { isUpdatingProfile, updateProfile } = useUpdateUserProfile();

  const isMyProfile = authUser?._id === user?._id;
  const memberSinceDate = user ? formatMemberSinceDate(user.createdAt) : "";
  const amIFollowing = authUser && user ? authUser.following.includes(user._id) : false;

  const handleImgChange = (e: ChangeEvent<HTMLInputElement>, state: "coverImg" | "profileImg") => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (state === "coverImg") setCoverImg(reader.result as string);
        if (state === "profileImg") setProfileImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    refetch();
  }, [username, refetch]);

  const openConnectionOverlay = async (type: "followers" | "following") => {
    setOverlayType(type);
    setShowOverlay(true);
    setIsLoadingConnections(true);
    try {
      const res = await fetch(`/api/connection/${type}/${username}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch connections");
      setConnectionList(data || []);
    } catch (error) {
      console.error("Error fetching connection data:", error);
    } finally {
      setIsLoadingConnections(false);
    }
  };

  return (
    <div className='flex-grow min-h-screen bg-mesh relative'>
      <div className='max-w-3xl mx-auto border-x border-white/5 bg-black/40 min-h-screen relative overflow-hidden'>
        {(isLoading || isRefetching) && <ProfileHeaderSkeleton />}
        {!isLoading && !isRefetching && !user && (
          <div className='flex flex-col items-center justify-center py-40 text-center px-10'>
            <motion.p initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className='text-8xl font-black text-white/5 select-none mb-4 tracking-tighter'>404</motion.p>
            <p className='text-gray-500 font-black text-xl'>The user sphere you're looking for doesn't exist.</p>
            <Link to="/" className='mt-10 btn-primary-modern !px-12'>Return to Explorer</Link>
          </div>
        )}

        {!isLoading && !isRefetching && user && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='flex flex-col'>
            {/* High-Impact Header */}
            <div className='sticky top-0 z-50 backdrop-blur-md bg-black/60 border-b border-white/5 px-6 py-4 flex items-center justify-between'>
              <div className="flex items-center gap-6">
                <motion.div whileHover={{ scale: 1.05, x: -3 }} whileTap={{ scale: 0.95 }}>
                  <Link to='/' className='p-2 hover:bg-white/5 rounded-xl transition-all block'>
                    <FaArrowLeft className='w-5 h-5 text-white' />
                  </Link>
                </motion.div>
                <div className='flex flex-col'>
                  <h1 className='font-bold text-xl text-white tracking-tight leading-none'>{user.fullName}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <p className='text-[10px] font-bold text-blue-500 uppercase tracking-widest opacity-80'>{user.username}'s sphere</p>
                  </div>
                </div>
              </div>
            </div>

            {/* BOLD BANNER SECTION */}
            <div className='relative aspect-[21/9] w-full bg-white/[0.02] overflow-hidden group/cover'>
              <motion.img
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                src={coverImg || user.coverImg || "/cover.png"}
                className='w-full h-full object-cover transition-transform duration-1000 group-hover/cover:scale-105'
                alt='cover'
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20 opacity-60" />

              {isMyProfile && (
                <div className='absolute inset-0 flex items-center justify-center opacity-0 group-hover/cover:opacity-100 transition-all duration-500'>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => coverImgRef.current?.click()}
                    className='p-4 bg-black/60 backdrop-blur-2xl rounded-3xl text-white border border-white/20 shadow-2xl'
                  >
                    <MdEdit size={30} />
                  </motion.button>
                </div>
              )}
              <input type='file' hidden accept='image/*' ref={coverImgRef} onChange={(e) => handleImgChange(e, "coverImg")} />

              {/* AVATAR OVERLAP */}
              <div className='absolute -bottom-24 left-10'>
                <div className='relative group/avatar'>
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className='w-40 h-40 rounded-full p-1 bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-700 shadow-lg shadow-blue-500/20 ring-[6px] ring-black bg-black'
                  >
                    <img
                      src={profileImg || user.profileImg || "/avatar-placeholder.png"}
                      className='w-full h-full rounded-full object-cover transition-transform duration-700 group-hover/avatar:scale-110'
                      alt='avatar'
                    />
                  </motion.div>
                  {isMyProfile && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => profileImgRef.current?.click()}
                      className='absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-all rounded-full border border-white/10'
                    >
                      <MdEdit size={40} className='text-white' />
                    </motion.button>
                  )}
                  <input type='file' hidden accept='image/*' ref={profileImgRef} onChange={(e) => handleImgChange(e, "profileImg")} />
                </div>
              </div>
            </div>

            {/* ACTION ZONE */}
            <div className='flex justify-end gap-4 px-10 mt-6 min-h-[60px]'>
              {isMyProfile && <EditProfileModal authUser={user} />}
              {!isMyProfile && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`btn-primary-modern !py-0 !px-8 h-12 flex items-center gap-2 text-base font-bold tracking-widest uppercase
										${amIFollowing ? "!from-white/5 !to-white/5 border border-white/10 !text-white hover:!bg-white/10" : "shadow-lg shadow-blue-500/20"}`}
                  onClick={() => follow(user._id)}
                >
                  {isPending ? <LoadingSpinner size='sm' /> : (amIFollowing ? "Sync'd" : "Sync UP")}
                </motion.button>
              )}
              {(coverImg || profileImg) && (
                <motion.button
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className='btn-primary-modern !from-emerald-600 !to-teal-600 h-14 px-12 flex items-center gap-3 text-lg font-black tracking-widest uppercase shadow-2xl shadow-emerald-500/20'
                  onClick={async () => {
                    await updateProfile({ coverImg: coverImg || undefined, profileImg: profileImg || undefined });
                    setProfileImg(null);
                    setCoverImg(null);
                  }}
                >
                  {isUpdatingProfile ? <LoadingSpinner size='sm' /> : "Confirm Sphere State"}
                </motion.button>
              )}
            </div>

            {/* DETAILED INFO SECTION */}
            <div className='px-10 mt-20 space-y-10'>
              <div className='space-y-2'>
                <motion.h2
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className='text-4xl font-bold text-white tracking-tight leading-none'
                >
                  {user.fullName}
                </motion.h2>
                <p className='text-base font-bold text-blue-500/80 tracking-widest uppercase'>@{user.username}</p>
              </div>

              {user.bio && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='text-xl leading-relaxed text-gray-200 whitespace-pre-wrap max-w-2xl font-medium tracking-tight'
                >
                  {user.bio}
                </motion.p>
              )}

              <div className='flex flex-wrap gap-x-10 gap-y-4 text-base font-black text-gray-500 uppercase tracking-widest'>
                {user.link && (
                  <motion.a
                    whileHover={{ scale: 1.05, color: "#60a5fa" }}
                    href={user.link}
                    target='_blank'
                    rel='noreferrer'
                    className='flex items-center gap-3 text-blue-400 group'
                  >
                    <IoLinkOutline className='w-6 h-6 opacity-60 group-hover:opacity-100' />
                    <span className='max-w-[300px] truncate'>{user.link.replace(/^https?:\/\//, '')}</span>
                  </motion.a>
                )}
                <div className='flex items-center gap-3'>
                  <IoCalendarOutline className='w-6 h-6 opacity-40' />
                  <span>Joined {memberSinceDate}</span>
                </div>
              </div>

              <div className='flex gap-12 pb-10 border-b border-white/5'>
                {[
                  { label: "Followers", count: user.followers.length, type: "followers" as const },
                  { label: "Following", count: user.following.length, type: "following" as const },
                ].map((stat) => (
                  <motion.button
                    key={stat.label}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => openConnectionOverlay(stat.type)}
                    className='flex flex-col items-start gap-1 group'
                  >
                    <span className='text-2xl font-bold text-white group-hover:text-blue-500 transition-colors'>{stat.count}</span>
                    <span className='text-[10px] font-bold text-gray-500 uppercase tracking-widest opacity-70'>{stat.label}</span>
                  </motion.button>
                ))}
              </div>

              {/* TAB NAVIGATION */}
              <div className='flex w-full relative z-10 -mb-px'>
                {[
                  { type: "posts" as const, label: "Spheres", color: "blue" },
                  { type: "likes" as const, label: "Pulse", color: "indigo" },
                ].map((tab) => (
                  <button
                    key={tab.type}
                    onClick={() => setFeedType(tab.type)}
                    className={`flex-1 py-6 text-base font-bold uppercase tracking-widest transition-all relative
                                            ${feedType === tab.type ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    {tab.label}
                    {feedType === tab.type && (
                      <motion.div
                        layoutId="profile-tab-active"
                        className={`absolute bottom-0 left-0 right-0 h-1 bg-${tab.color}-500 rounded-t-full shadow-[0_0_10px_rgba(59,130,246,0.4)]`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* CONTENT FEED */}
            <div className='p-8 pt-12'>
              <AnimatePresence mode="wait">
                <motion.div
                  key={feedType}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.4 }}
                >
                  <Posts feedType={feedType} username={username} userId={user._id} />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </div>

      {/* HIGH-FIDELITY CONNECTION OVERLAY */}
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-[100] flex items-center justify-center p-6'
            onClick={() => setShowOverlay(false)}
          >
            <div className='absolute inset-0 bg-black/80 backdrop-blur-2xl' />
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className='glass-card w-full max-w-xl max-h-[80vh] flex flex-col p-0 overflow-hidden relative shadow-[0_0_100px_rgba(59,130,246,0.1)] border-white/10'
              onClick={(e) => e.stopPropagation()}
            >
              <div className='p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]'>
                <h2 className='text-2xl font-bold uppercase tracking-tight'>
                  {overlayType} <span className="text-blue-500">.</span>
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowOverlay(false)}
                  className='p-3 hover:bg-white/5 rounded-2xl text-xl'
                >✕</motion.button>
              </div>

              <div className='flex-grow overflow-y-auto p-6 space-y-4 custom-scrollbar bg-black/20'>
                {isLoadingConnections ? (
                  <div className='flex items-center justify-center py-40'>
                    <LoadingSpinner size='lg' />
                  </div>
                ) : connectionList.length > 0 ? (
                  connectionList.map((cUser) => (
                    <motion.div key={cUser._id} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                      <Link
                        to={`/profile/${cUser.username}`}
                        className='flex items-center justify-between p-5 rounded-[2rem] hover:bg-white/[0.05] border border-transparent hover:border-white/5 transition-all group'
                        onClick={() => setShowOverlay(false)}
                      >
                        <div className="flex items-center gap-6">
                          <div className="profile-ring opacity-50 group-hover:opacity-100 transition-all">
                            <img
                              src={cUser.profileImg || "/avatar-placeholder.png"}
                              className='w-14 h-14 rounded-full object-cover ring-2 ring-black'
                              alt={cUser.username}
                            />
                          </div>
                          <div className='flex flex-col min-w-0'>
                            <span className='font-black text-lg text-white group-hover:text-blue-400 transition-colors truncate'>{cUser.fullName}</span>
                            <span className='text-[10px] font-black text-gray-500 tracking-[0.3em] uppercase'>@{cUser.username}</span>
                          </div>
                        </div>
                        <motion.div whileHover={{ x: 5 }} className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <IoLinkOutline className="text-blue-500 w-6 h-6" />
                        </motion.div>
                      </Link>
                    </motion.div>
                  ))
                ) : (
                  <div className='text-center py-32'>
                    <p className='text-4xl opacity-20 mb-6'>🌑</p>
                    <p className='text-gray-400 font-extrabold text-2xl uppercase tracking-tighter'>Void Detected</p>
                    <p className='text-gray-600 font-bold mt-2'>No spheres linked in this orbit.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfilePage;
