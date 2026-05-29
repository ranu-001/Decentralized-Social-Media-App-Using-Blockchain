import { useState, useEffect } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import Link from "next/link";
import {
  FaUserPlus,
  FaUserMinus,
  FaSearch,
  FaUsers,
  FaUserCircle,
  FaGlobe,
  FaStar,
  FaCalendarAlt,
  FaSpinner,
  FaCompass,
  FaHeart,
  FaEye,
  FaCheck,
} from "react-icons/fa";
import { contractService } from "../lib/contract";
import { useUserProfile } from "../contexts/UserProfileContext";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import { PAGINATION } from "../lib/constants";
import toast from "react-hot-toast";

export default function Users() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile } = useUserProfile();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [followingStates, setFollowingStates] = useState({});
  const [followLoading, setFollowLoading] = useState({});
  const [pagination, setPagination] = useState({
    offset: 0,
    limit: PAGINATION.usersPerPage,
    total: 0,
    hasMore: false,
  });

  // Fetch users
  const fetchUsers = async (reset = false) => {
    if (!publicClient) return;

    setLoading(true);
    try {
      const offset = reset ? 0 : pagination.offset;
      const result = await contractService.getAllUsers(
        publicClient,
        offset,
        pagination.limit
      );

      const newUsers = reset ? result.users : [...users, ...result.users];
      setUsers(newUsers);

      setPagination({
        offset: offset + result.users.length,
        limit: pagination.limit,
        total: result.total,
        hasMore: offset + result.users.length < result.total,
      });

      // Check following status for each user
      if (address && result.users.length > 0) {
        const followingChecks = {};
        for (const user of result.users) {
          if (user.owner.toLowerCase() !== address.toLowerCase()) {
            try {
              const isFollowing = await contractService.checkIsFollowing(
                publicClient,
                address,
                user.owner
              );
              followingChecks[user.owner] = isFollowing;
            } catch (error) {
              console.error("Error checking follow status:", error);
              followingChecks[user.owner] = false;
            }
          }
        }
        setFollowingStates((prev) => ({ ...prev, ...followingChecks }));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(true);
  }, [publicClient, address]);

  const handleFollow = async (userAddress) => {
    if (!walletClient || !address) {
      toast.error("Please connect your wallet");
      return;
    }

    setFollowLoading((prev) => ({ ...prev, [userAddress]: true }));

    try {
      const isCurrentlyFollowing = followingStates[userAddress];
      const result = isCurrentlyFollowing
        ? await contractService.unfollowUser(walletClient, userAddress)
        : await contractService.followUser(walletClient, userAddress);

      if (result.success) {
        setFollowingStates((prev) => ({
          ...prev,
          [userAddress]: !isCurrentlyFollowing,
        }));

        // Update user counts in the list
        setUsers((prev) =>
          prev.map((user) => {
            if (user.owner === userAddress) {
              return {
                ...user,
                followerCount: isCurrentlyFollowing
                  ? user.followerCount - 1
                  : user.followerCount + 1,
              };
            }
            return user;
          })
        );
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setFollowLoading((prev) => ({ ...prev, [userAddress]: false }));
    }
  };

  const handleLoadMore = () => {
    if (!loading && pagination.hasMore) {
      fetchUsers(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    // Safety checks for user properties
    if (!user || !user.name || !user.owner) {
      return false;
    }

    const searchLower = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(searchLower) ||
      user.owner.toLowerCase().includes(searchLower)
    );
  });

  return (
    <>
      <Head>
        <title>Users - SocialDApp</title>
        <meta
          name="description"
          content="Discover and connect with users on SocialDApp"
        />
      </Head>

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Enhanced Header */}
        <div className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 rounded-3xl p-8 shadow-lg border border-white/20 overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-lg">
                <FaCompass className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Discover Community
                </h1>
                <p className="text-lg text-gray-600 mt-1">
                  Connect with {pagination.total || "amazing"} members of the
                  SocialDApp ecosystem
                </p>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <FaUsers className="h-4 w-4 text-blue-500" />
                <span>{pagination.total} Total Users</span>
              </div>
              <div className="flex items-center space-x-2">
                <FaGlobe className="h-4 w-4 text-green-500" />
                <span>Decentralized Network</span>
              </div>
              <div className="flex items-center space-x-2">
                <FaHeart className="h-4 w-4 text-red-500" />
                <span>Growing Community</span>
              </div>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10 backdrop-blur-3xl"></div>
        </div>

        {/* Enhanced Search Bar */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 p-6">
          <div className="relative group">
            <FaSearch className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by name, address, or discover new connections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-6 py-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-500 text-lg"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none"></div>
          </div>

          {searchTerm && (
            <div className="mt-3 flex items-center text-sm text-gray-600">
              <FaSearch className="h-3 w-3 mr-2" />
              <span>
                Showing {filteredUsers.length} results for "{searchTerm}"
              </span>
            </div>
          )}
        </div>

        {/* Users Grid */}
        {loading && users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
              <LoadingSpinner size="lg" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Loading Community
            </h3>
            <p className="text-gray-600">
              Discovering amazing people for you...
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredUsers
                .map((user) => {
                  // Additional safety check in render
                  if (!user || !user.owner || !user.name) {
                    return null;
                  }

                  const isCurrentUser =
                    address &&
                    user.owner.toLowerCase() === address.toLowerCase();
                  const isFollowing = followingStates[user.owner];
                  const isFollowLoading = followLoading[user.owner];

                  return (
                    <div
                      key={user.owner}
                      className="group bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 p-6 transition-all duration-300 hover:shadow-xl hover:bg-white/90 hover:scale-105"
                    >
                      {/* User Avatar & Status */}
                      <div className="text-center mb-6">
                        <Link href={`/profile/${user.owner}`}>
                          <div className="relative inline-block cursor-pointer">
                            <div className="h-20 w-20 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-200">
                              <span className="text-white text-2xl font-bold">
                                {user.name?.charAt(0)?.toUpperCase() || "?"}
                              </span>
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-3 border-white shadow-lg"></div>
                            {isCurrentUser && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center border-2 border-white">
                                <FaStar className="h-3 w-3 text-white" />
                              </div>
                            )}
                          </div>
                        </Link>

                        <Link href={`/profile/${user.owner}`}>
                          <h3 className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors cursor-pointer mb-2">
                            {user.name || "Unknown User"}
                          </h3>
                        </Link>

                        <p className="text-sm text-gray-500 font-mono bg-gray-100/80 px-3 py-1 rounded-xl border">
                          {user.owner?.slice(0, 6)}...{user.owner?.slice(-4)}
                        </p>
                      </div>

                      {/* Enhanced User Stats */}
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100/80 rounded-2xl border border-blue-200/50">
                          <p className="text-2xl font-bold text-blue-600">
                            {user.postCount || 0}
                          </p>
                          <p className="text-xs font-medium text-blue-700">
                            Posts
                          </p>
                        </div>
                        <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100/80 rounded-2xl border border-purple-200/50">
                          <p className="text-2xl font-bold text-purple-600">
                            {user.followerCount || 0}
                          </p>
                          <p className="text-xs font-medium text-purple-700">
                            Followers
                          </p>
                        </div>
                        <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100/80 rounded-2xl border border-green-200/50">
                          <p className="text-2xl font-bold text-green-600">
                            {user.followingCount || 0}
                          </p>
                          <p className="text-xs font-medium text-green-700">
                            Following
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Link
                          href={`/profile/${user.owner}`}
                          className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-gray-100 to-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 hover:from-gray-200 hover:to-gray-100 hover:text-gray-900 transition-all duration-200 group"
                        >
                          <FaEye className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                          View Profile
                        </Link>

                        {!isCurrentUser &&
                          isConnected &&
                          userProfile?.exists && (
                            <button
                              onClick={() => handleFollow(user.owner)}
                              disabled={isFollowLoading}
                              className={`w-full inline-flex items-center justify-center px-4 py-3 border border-transparent rounded-2xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100 ${
                                isFollowing
                                  ? "text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                                  : "text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                              } disabled:opacity-50`}
                            >
                              {isFollowLoading ? (
                                <FaSpinner className="animate-spin h-4 w-4 mr-2" />
                              ) : isFollowing ? (
                                <FaUserMinus className="mr-2 h-4 w-4" />
                              ) : (
                                <FaUserPlus className="mr-2 h-4 w-4" />
                              )}
                              {isFollowing ? "Unfollow" : "Follow"}
                            </button>
                          )}

                        {isCurrentUser && (
                          <div className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-yellow-100 to-orange-100 border border-yellow-200 rounded-2xl text-sm font-semibold text-yellow-800">
                            <FaStar className="mr-2 h-4 w-4" />
                            This is you!
                          </div>
                        )}
                      </div>

                      {/* Join Date */}
                      <div className="mt-4 pt-4 border-t border-gray-100/80">
                        <div className="flex items-center justify-center text-xs text-gray-500 space-x-2">
                          <FaCalendarAlt className="h-3 w-3" />
                          <span>
                            Joined{" "}
                            {user.timeCreated
                              ? new Date(
                                  user.timeCreated * 1000
                                ).toLocaleDateString()
                              : "Unknown"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
                .filter(Boolean)}{" "}
              {/* Remove any null entries */}
            </div>

            {/* Load More Button */}
            {pagination.hasMore && !loading && (
              <div className="text-center py-8">
                <button
                  onClick={handleLoadMore}
                  className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <FaUsers className="mr-2 h-5 w-5" />
                  Discover More People
                </button>
              </div>
            )}

            {/* Loading More */}
            {loading && users.length > 0 && (
              <div className="text-center py-8">
                <div className="inline-flex items-center space-x-3 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20">
                  <LoadingSpinner size="sm" />
                  <span className="text-gray-600 font-medium">
                    Loading more amazing people...
                  </span>
                </div>
              </div>
            )}

            {/* No Users Found */}
            {filteredUsers.length === 0 && !loading && (
              <div className="text-center py-20">
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 shadow-lg border border-gray-100 max-w-md mx-auto">
                  <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <FaUsers className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {searchTerm ? "No matches found" : "No users yet"}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {searchTerm
                      ? "Try different search terms or browse all users"
                      : "Be the first to join this amazing community!"}
                  </p>
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-colors"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* End Message */}
            {!pagination.hasMore && filteredUsers.length > 0 && !loading && (
              <div className="text-center py-8">
                <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl">
                  <FaCheck className="h-4 w-4 text-green-600" />
                  <span className="text-green-800 font-medium">
                    You've discovered everyone!
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* Enhanced Connect Wallet Prompt */}
        {!isConnected && (
          <div className="relative bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border border-blue-200/50 rounded-3xl p-8 shadow-lg overflow-hidden">
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <FaUserCircle className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-blue-900 mb-3">
                Join the Community
              </h3>
              <p className="text-blue-700 leading-relaxed max-w-md mx-auto mb-6">
                Connect your wallet to follow users, create posts, and become
                part of the decentralized social revolution
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-blue-600">
                <div className="flex items-center space-x-2">
                  <FaUsers className="h-4 w-4" />
                  <span>Follow Users</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaHeart className="h-4 w-4" />
                  <span>Like Posts</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaGlobe className="h-4 w-4" />
                  <span>Decentralized</span>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10"></div>
          </div>
        )}
      </div>
    </>
  );
}
