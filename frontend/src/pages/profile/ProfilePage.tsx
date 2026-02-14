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
    <div className='flex-grow min-h-screen relative'>
      <div className='max-w-2xl mx-auto border-x border-white/5 bg-black/20 min-h-screen'>
        {(isLoading || isRefetching) && <ProfileHeaderSkeleton />}
        {!isLoading && !isRefetching && !user && (
          <div className='flex flex-col items-center justify-center py-20 text-center'>
            <p className='text-3xl font-black text-white/10 select-none mb-4'>404</p>
            <p className='text-gray-500 font-bold'>The user sphere you're looking for doesn't exist.</p>
            <Link to="/" className='mt-6 btn-primary-modern text-sm'>Return to Explorer</Link>
          </div>
        )}

        {!isLoading && !isRefetching && user && (
          <div className='flex flex-col'>
            {/* Interactive Banner/Header */}
            <div className='sticky top-0 z-40 backdrop-blur-md bg-black/60 border-b border-white/5 px-4 py-3 flex items-center gap-6'>
              <Link to='/' className='p-2 hover:bg-white/5 rounded-xl transition-all active:scale-95'>
                <FaArrowLeft className='w-4 h-4 text-white' />
              </Link>
              <div className='flex flex-col'>
                <h1 className='font-black text-lg text-white leading-tight'>{user.fullName}</h1>
                <p className='text-xs font-bold text-gray-500 tracking-wider'>{user.username}'s sphere</p>
              </div>
            </div>

            {/* COVER IMAGE CONTAINER */}
            <div className='relative group/cover aspect-[3/1] w-full bg-white/5 overflow-hidden'>
              <img
                src={coverImg || user.coverImg || "/cover.png"}
                className='w-full h-full object-cover transition-transform duration-700 group-hover/cover:scale-110'
                alt='cover'
              />
              {isMyProfile && (
                <div className='absolute inset-0 bg-black/20 opacity-0 group-hover/cover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none'>
                  <button
                    onClick={() => coverImgRef.current?.click()}
                    className='p-3 bg-black/60 backdrop-blur-md rounded-2xl text-white hover:scale-110 transition-transform pointer-events-auto border border-white/10'
                  >
                    <MdEdit className='w-6 h-6' />
                  </button>
                </div>
              )}
              <input type='file' hidden accept='image/*' ref={coverImgRef} onChange={(e) => handleImgChange(e, "coverImg")} />

              {/* AVATAR CONTAINER */}
              <div className='absolute -bottom-16 left-6 inline-block'>
                <div className='relative group/avatar'>
                  <div className='w-32 h-32 rounded-3xl overflow-hidden ring-[6px] ring-black bg-black'>
                    <img
                      src={profileImg || user.profileImg || "/avatar-placeholder.png"}
                      className='w-full h-full object-cover transition-transform duration-500 group-hover/avatar:scale-110'
                      alt='avatar'
                    />
                  </div>
                  {isMyProfile && (
                    <button
                      onClick={() => profileImgRef.current?.click()}
                      className='absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity rounded-3xl border border-white/10'
                    >
                      <MdEdit className='w-7 h-7 text-white' />
                    </button>
                  )}
                  <input type='file' hidden accept='image/*' ref={profileImgRef} onChange={(e) => handleImgChange(e, "profileImg")} />
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className='flex justify-end gap-3 px-6 mt-4 min-h-[44px]'>
              {isMyProfile && <EditProfileModal authUser={user} />}
              {!isMyProfile && (
                <button
                  className={`btn-primary-modern !py-0 !px-8 h-10 flex items-center gap-2 ${amIFollowing ? "!from-white/10 !to-white/10 border border-white/10 !text-white hover:!bg-white/20" : ""}`}
                  onClick={() => follow(user._id)}
                >
                  {isPending ? <LoadingSpinner size='sm' /> : (amIFollowing ? "Connected" : "Connect")}
                </button>
              )}
              {(coverImg || profileImg) && (
                <button
                  className='btn-primary-modern !from-emerald-600 !to-teal-600 h-10 px-8 flex items-center gap-2'
                  onClick={async () => {
                    await updateProfile({ coverImg: coverImg || undefined, profileImg: profileImg || undefined });
                    setProfileImg(null);
                    setCoverImg(null);
                  }}
                >
                  {isUpdatingProfile ? <LoadingSpinner size='sm' /> : "Confirm Sphere Changes"}
                </button>
              )}
            </div>

            {/* PROFILE INFO */}
            <div className='px-6 mt-14 space-y-6'>
              <div className='space-y-1'>
                <h2 className='text-3xl font-black text-white tracking-tight leading-none'>{user.fullName}</h2>
                <p className='text-[15px] font-bold text-blue-500/80 tracking-wide'>@{user.username}</p>
              </div>

              {user.bio && (
                <p className='text-[15px] leading-relaxed text-gray-200 whitespace-pre-wrap max-w-xl'>
                  {user.bio}
                </p>
              )}

              <div className='flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm font-medium text-gray-500'>
                {user.link && (
                  <a
                    href={user.link}
                    target='_blank'
                    rel='noreferrer'
                    className='flex items-center gap-2 hover:text-blue-400 transition-colors'
                  >
                    <IoLinkOutline className='w-4 h-4 text-blue-500/60' />
                    <span className='max-w-[200px] truncate'>{user.link.replace(/^https?:\/\//, '')}</span>
                  </a>
                ) as any}
                <div className='flex items-center gap-2'>
                  <IoCalendarOutline className='w-4 h-4' />
                  <span>{memberSinceDate}</span>
                </div>
              </div>

              <div className='flex gap-8 pb-4 border-b border-white/5'>
                <button onClick={() => openConnectionOverlay("followers")} className='group'>
                  <span className='text-lg font-black text-white group-hover:underline'>{user.followers.length}</span>
                  <span className='ml-2 text-sm font-bold text-gray-500 uppercase tracking-widest'>Followers</span>
                </button>
                <button onClick={() => openConnectionOverlay("following")} className='group'>
                  <span className='text-lg font-black text-white group-hover:underline'>{user.following.length}</span>
                  <span className='ml-2 text-sm font-bold text-gray-500 uppercase tracking-widest'>Following</span>
                </button>
              </div>

              {/* TABS */}
              <div className='flex w-full relative z-10 -mb-px'>
                <button
                  onClick={() => setFeedType("posts")}
                  className={`flex-1 py-4 text-sm font-black uppercase tracking-widest transition-all relative
                                        ${feedType === "posts" ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                >
                  Spheres
                  {feedType === "posts" && <div className='absolute bottom-0 left-0 right-0 h-[3px] bg-blue-500 rounded-t-full shadow-[0_0_12px_rgba(59,130,246,0.5)]' />}
                </button>
                <button
                  onClick={() => setFeedType("likes")}
                  className={`flex-1 py-4 text-sm font-black uppercase tracking-widest transition-all relative
                                        ${feedType === "likes" ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                >
                  Liked
                  {feedType === "likes" && <div className='absolute bottom-0 left-0 right-0 h-[3px] bg-indigo-500 rounded-t-full shadow-[0_0_99px_rgba(99,102,241,0.5)]' />}
                </button>
              </div>
            </div>

            {/* POSTS FEED */}
            <div className='p-4 pt-8'>
              <Posts feedType={feedType} username={username} userId={user._id} />
            </div>
          </div>
        )}
      </div>

      {/* CONNECTION OVERLAY */}
      {showOverlay && (
        <div className='fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300' onClick={() => setShowOverlay(false)}>
          <div className='absolute inset-0 bg-black/60 backdrop-blur-md' />
          <div className='glass-card w-full max-w-md max-h-[70vh] flex flex-col p-0 overflow-hidden relative' onClick={(e) => e.stopPropagation()}>
            <div className='p-6 border-b border-white/5 flex items-center justify-between'>
              <h2 className='text-xl font-black uppercase tracking-tighter'>
                {overlayType === "followers" ? "Followers" : "Following"}
              </h2>
              <button onClick={() => setShowOverlay(false)} className='p-2 hover:bg-white/5 rounded-xl'>✕</button>
            </div>

            <div className='flex-grow overflow-y-auto p-4 space-y-2 custom-scrollbar'>
              {isLoadingConnections ? (
                <div className='flex items-center justify-center py-20'>
                  <LoadingSpinner size='lg' />
                </div>
              ) : connectionList.length > 0 ? (
                connectionList.map((cUser) => (
                  <Link
                    key={cUser._id}
                    to={`/profile/${cUser.username}`}
                    className='flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-all group'
                    onClick={() => setShowOverlay(false)}
                  >
                    <img
                      src={cUser.profileImg || "/avatar-placeholder.png"}
                      className='w-12 h-12 rounded-xl object-cover ring-2 ring-white/5 transition-transform group-hover:scale-105'
                      alt={cUser.username}
                    />
                    <div className='flex flex-col min-w-0'>
                      <span className='font-black text-sm text-white truncate'>{cUser.fullName}</span>
                      <span className='text-xs font-bold text-gray-500'>@{cUser.username}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className='text-center py-20 text-gray-500 font-bold'>No connections found.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
