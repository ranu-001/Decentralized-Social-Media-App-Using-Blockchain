import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import Link from "next/link";
import {
  FaUserCircle,
  FaCalendarAlt,
  FaUserPlus,
  FaUserMinus,
  FaEdit,
  FaCog,
  FaUsers,
  FaHeart,
  FaStar,
  FaGlobe,
  FaRocket,
  FaSpinner,
  FaArrowLeft,
  FaEye,
  FaComments,
  FaThumbsUp,
} from "react-icons/fa";
import { FaShield } from "react-icons/fa6";
import { contractService } from "../../lib/contract";
import { useUserProfile } from "../../contexts/UserProfileContext";
import PostCard from "../../components/Posts/PostCard";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import toast from "react-hot-toast";

// Simple time ago function
const formatTimeAgo = (timestamp) => {
  const now = new Date();
  const time = new Date(timestamp * 1000);
  const diffInSeconds = Math.floor((now - time) / 1000);

  if (diffInSeconds < 60) return "just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  const diffInWeeks = Math.floor(diffInDays / 7);
  return `${diffInWeeks}w ago`;
};

export default function ProfilePage() {
  const router = useRouter();
  const { address: profileAddress } = router.query;
  const { address: currentUserAddress, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile: currentUserProfile } = useUserProfile();

  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");

  const isOwnProfile =
    currentUserAddress &&
    profileAddress &&
    currentUserAddress.toLowerCase() === profileAddress.toLowerCase();

  // Fetch profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      if (!publicClient || !profileAddress) return;

      setLoading(true);
      try {
        // Fetch profile info
        const profileData = await contractService.getProfile(
          publicClient,
          profileAddress
        );

        if (!profileData?.exists) {
          setProfile(null);
          setLoading(false);
          return;
        }

        setProfile(profileData);

        // Fetch user's posts
        const posts = await contractService.getUserPosts(
          publicClient,
          profileAddress
        );
        setUserPosts(posts);

        // Fetch followers and following
        const [followersList, followingList] = await Promise.all([
          contractService.getUserFollowers(publicClient, profileAddress),
          contractService.getUserFollowing(publicClient, profileAddress),
        ]);

        setFollowers(followersList);
        setFollowing(followingList);

        // Check if current user is following this profile
        if (currentUserAddress && !isOwnProfile) {
          const followStatus = await contractService.checkIsFollowing(
            publicClient,
            currentUserAddress,
            profileAddress
          );
          setIsFollowing(followStatus);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [publicClient, profileAddress, currentUserAddress, isOwnProfile]);

  const handleFollow = async () => {
    if (!walletClient || !currentUserAddress) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!currentUserProfile?.exists) {
      toast.error("Please create your profile first");
      return;
    }

    setFollowLoading(true);

    try {
      const result = isFollowing
        ? await contractService.unfollowUser(walletClient, profileAddress)
        : await contractService.followUser(walletClient, profileAddress);

      if (result.success) {
        setIsFollowing(!isFollowing);
        // Update follower count
        setProfile((prev) => ({
          ...prev,
          followerCount: isFollowing
            ? prev.followerCount - 1
            : prev.followerCount + 1,
        }));
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setFollowLoading(false);
    }
  };

  const refreshPosts = async () => {
    if (publicClient && profileAddress) {
      try {
        const posts = await contractService.getUserPosts(
          publicClient,
          profileAddress
        );
        setUserPosts(posts);

        // Also refresh profile to update post count
        const profileData = await contractService.getProfile(
          publicClient,
          profileAddress
        );
        if (profileData?.exists) {
          setProfile(profileData);
        }
      } catch (error) {
        console.error("Error refreshing posts:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
          <LoadingSpinner size="xl" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Loading Profile
        </h3>
        <p className="text-gray-600">Fetching user information...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 rounded-3xl p-12 shadow-lg border border-white/20 overflow-hidden text-center">
          <div className="relative z-10">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-400 to-gray-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <FaUserCircle className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Profile Not Found
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
              This user hasn't created a profile yet or the address is invalid.
            </p>
            <Link
              href="/"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <FaArrowLeft className="mr-2 h-5 w-5" />
              Back to Home
            </Link>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-gray-400/10 to-blue-400/10"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{profile.name} - SocialDApp</title>
        <meta
          name="description"
          content={`${profile.name}'s profile on SocialDApp`}
        />
      </Head>

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Enhanced Profile Header */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Enhanced Cover Image */}
          <div className="relative h-48 md:h-64 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-purple-600/30"></div>
            <div className="absolute inset-0 bg-pattern opacity-10"></div>
            {isOwnProfile && (
              <div className="absolute top-6 right-6">
                <div className="flex items-center space-x-2 bg-yellow-500/20 backdrop-blur-sm px-4 py-2 rounded-2xl border border-yellow-300/30">
                  <FaStar className="h-4 w-4 text-yellow-300" />
                  <span className="text-sm font-medium text-white">
                    Your Profile
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Profile Info */}
          <div className="px-6 md:px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-20 md:-mt-24 mb-6">
              {/* Enhanced Profile Picture */}
              <div className="relative mb-6 md:mb-0">
                <div className="h-32 w-32 md:h-40 md:w-40 bg-white rounded-3xl border-4 border-white shadow-2xl flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                  <span className="text-4xl md:text-5xl font-bold bg-gradient-to-br from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white shadow-lg"></div>
              </div>

              {/* Enhanced Action Buttons */}
              <div className="flex items-center space-x-3">
                {isOwnProfile ? (
                  <>
                    <Link
                      href="/promotional"
                      className="inline-flex items-center px-6 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 hover:bg-gray-50/80 hover:text-gray-900 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      <FaCog className="mr-2 h-4 w-4" />
                      Promotional
                    </Link>
                    <Link
                      href="/ai-chat"
                      className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl text-sm font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <FaEdit className="mr-2 h-4 w-4" />
                      AI Chat
                    </Link>
                  </>
                ) : (
                  isConnected &&
                  currentUserProfile?.exists && (
                    <button
                      onClick={handleFollow}
                      disabled={followLoading}
                      className={`inline-flex items-center px-8 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100 ${
                        isFollowing
                          ? "bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600"
                          : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                      } disabled:opacity-50`}
                    >
                      {followLoading ? (
                        <FaSpinner className="animate-spin h-4 w-4 mr-2" />
                      ) : isFollowing ? (
                        <FaUserMinus className="mr-2 h-4 w-4" />
                      ) : (
                        <FaUserPlus className="mr-2 h-4 w-4" />
                      )}
                      {isFollowing ? "Unfollow" : "Follow"}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Enhanced Profile Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {profile.name}
                </h1>
                <div className="flex items-center space-x-2">
                  <p className="text-gray-500 font-mono text-sm bg-gray-100/80 px-3 py-1 rounded-xl border">
                    {profileAddress?.slice(0, 6)}...{profileAddress?.slice(-4)}
                  </p>
                  <div className="flex items-center space-x-1 text-green-600 bg-green-50 px-2 py-1 rounded-lg border border-green-200">
                    <FaShield className="h-3 w-3" />
                    <span className="text-xs font-medium">Verified</span>
                  </div>
                </div>
              </div>

              {/* Enhanced Join Date */}
              <div className="flex items-center space-x-6 text-gray-600">
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium">
                    Joined {formatTimeAgo(profile.timeCreated)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaGlobe className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">
                    Blockchain Verified
                  </span>
                </div>
              </div>

              {/* Enhanced Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div
                  className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100/80 rounded-2xl border border-blue-200/50 cursor-pointer hover:from-blue-100 hover:to-blue-200/80 transition-all duration-200"
                  onClick={() => setActiveTab("posts")}
                >
                  <div className="text-2xl md:text-3xl font-bold text-blue-600">
                    {profile.postCount}
                  </div>
                  <div className="text-sm font-medium text-blue-700">Posts</div>
                </div>
                <div
                  className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100/80 rounded-2xl border border-purple-200/50 cursor-pointer hover:from-purple-100 hover:to-purple-200/80 transition-all duration-200"
                  onClick={() => setActiveTab("followers")}
                >
                  <div className="text-2xl md:text-3xl font-bold text-purple-600">
                    {profile.followerCount}
                  </div>
                  <div className="text-sm font-medium text-purple-700">
                    Followers
                  </div>
                </div>
                <div
                  className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100/80 rounded-2xl border border-green-200/50 cursor-pointer hover:from-green-100 hover:to-green-200/80 transition-all duration-200"
                  onClick={() => setActiveTab("following")}
                >
                  <div className="text-2xl md:text-3xl font-bold text-green-600">
                    {profile.followingCount}
                  </div>
                  <div className="text-sm font-medium text-green-700">
                    Following
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-white/20 overflow-hidden">
          <div className="border-b border-white/20 bg-gradient-to-r from-gray-50/50 to-white/50">
            <nav className="flex space-x-8 px-6 md:px-8">
              {[
                {
                  id: "posts",
                  label: "Posts",
                  icon: FaComments,
                  count: profile.postCount,
                },
                {
                  id: "followers",
                  label: "Followers",
                  icon: FaUsers,
                  count: profile.followerCount,
                },
                {
                  id: "following",
                  label: "Following",
                  icon: FaHeart,
                  count: profile.followingCount,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 border-b-2 font-semibold text-sm transition-all duration-200 ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                    <span
                      className={`px-2 py-1 rounded-lg text-xs font-bold ${
                        activeTab === tab.id
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Enhanced Tab Content */}
          <div className="p-6 md:p-8">
            {activeTab === "posts" && (
              <div className="space-y-6">
                {userPosts.length > 0 ? (
                  userPosts.map((post) => (
                    <PostCard
                      key={`${post.postID}-${post.timeCreated}`}
                      post={post}
                      currentUser={currentUserAddress}
                      onPostUpdate={refreshPosts}
                    />
                  ))
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <FaComments className="h-10 w-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      No posts yet
                    </h3>
                    <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                      {isOwnProfile
                        ? "Share your thoughts and start posting to build your presence!"
                        : `${profile.name} hasn't shared any posts yet. Check back later!`}
                    </p>
                    {isOwnProfile && (
                      <Link
                        href="/"
                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 mt-6"
                      >
                        <FaRocket className="mr-2 h-4 w-4" />
                        Create First Post
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "followers" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {followers.length > 0 ? (
                  followers.map((followerAddress) => (
                    <UserCard key={followerAddress} address={followerAddress} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <FaUsers className="h-10 w-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      No followers yet
                    </h3>
                    <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                      {isOwnProfile
                        ? "Share great content and engage with the community to gain followers!"
                        : `${profile.name} doesn't have any followers yet.`}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "following" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {following.length > 0 ? (
                  following.map((followingAddress) => (
                    <UserCard
                      key={followingAddress}
                      address={followingAddress}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <FaHeart className="h-10 w-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      Not following anyone
                    </h3>
                    <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
                      {isOwnProfile
                        ? "Discover amazing people and start building your network!"
                        : `${profile.name} isn't following anyone yet.`}
                    </p>
                    {isOwnProfile && (
                      <Link
                        href="/users"
                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 mt-6"
                      >
                        <FaUsers className="mr-2 h-4 w-4" />
                        Discover People
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// Enhanced User Card Component for followers/following lists
function UserCard({ address }) {
  const publicClient = usePublicClient();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (publicClient && address) {
        try {
          const profile = await contractService.getProfile(
            publicClient,
            address
          );
          setUserProfile(profile);
        } catch (error) {
          console.error("Error fetching user:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUser();
  }, [publicClient, address]);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 animate-pulse border border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 bg-gray-200 rounded-2xl"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link href={`/profile/${address}`}>
      <div className="group bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 hover:from-blue-50 hover:to-purple-50 hover:shadow-lg transition-all duration-200 cursor-pointer border border-gray-100 hover:border-blue-200">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="h-12 w-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
              <span className="text-white font-bold">
                {userProfile?.name
                  ? userProfile.name.charAt(0).toUpperCase()
                  : "?"}
              </span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
              {userProfile?.name || "Unknown User"}
            </p>
            <p className="text-xs text-gray-500 truncate font-mono bg-gray-100/80 px-2 py-1 rounded-lg mt-1">
              {address.slice(0, 6)}...{address.slice(-4)}
            </p>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <FaEye className="h-4 w-4 text-blue-500" />
          </div>
        </div>
      </div>
    </Link>
  );
}
