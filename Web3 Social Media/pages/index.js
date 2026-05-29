import { useState, useEffect } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import { contractService } from "../lib/contract";
import { CONTRACT_ADDRESS } from "../lib/constants";
import { useUserProfile } from "../contexts/UserProfileContext";
import CreatePost from "../components/Posts/CreatePost";
import PostCard from "../components/Posts/PostCard";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import {
  FaPlus,
  FaSync,
  FaRocket,
  FaUsers,
  FaHeart,
  FaComments,
  FaStar,
  FaFire,
  FaGlobe,
} from "react-icons/fa";

export default function Home() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile } = useUserProfile();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [pagination, setPagination] = useState({
    offset: 0,
    limit: 10,
    total: 0,
    hasMore: false,
  });

  // Fetch posts from contract
  const fetchPosts = async (reset = false) => {
    if (!publicClient) return;

    setLoading(true);
    console.log("Fetching posts...", {
      reset,
      offset: reset ? 0 : pagination.offset,
    });

    try {
      const offset = reset ? 0 : pagination.offset;
      const result = await contractService.getAllPosts(
        publicClient,
        offset,
        pagination.limit
      );

      console.log("Posts fetch result:", result);

      const newPosts = reset ? result.posts : [...posts, ...result.posts];
      // setPosts(newPosts);
      setPosts([...newPosts].reverse());

      setPagination({
        offset: offset + result.posts.length,
        limit: pagination.limit,
        total: result.total,
        hasMore: offset + result.posts.length < result.total,
      });

      console.log("Updated posts state:", newPosts);
      console.log("Updated pagination:", {
        offset: offset + result.posts.length,
        total: result.total,
        hasMore: offset + result.posts.length < result.total,
      });
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchPosts(true);
  }, [publicClient]);

  const handlePostCreated = () => {
    setShowCreatePost(false);
    fetchPosts(true); // Refresh posts
  };

  const handleLoadMore = () => {
    if (!loading && pagination.hasMore) {
      fetchPosts(false);
    }
  };

  const handleRefresh = () => {
    fetchPosts(true);
  };

  return (
    <>
      <Head>
        <title>SocialDApp - Decentralized Social Media</title>
        <meta
          name="description"
          content="A decentralized social media platform built on blockchain"
        />
        <link rel="icon" href="/logo.png" />
      </Head>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Welcome Section */}
        {!isConnected && (
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/30 to-purple-400/30 backdrop-blur-3xl"></div>
            <div className="relative text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl mb-6 shadow-lg">
                <FaRocket className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                Welcome to SocialDApp
              </h1>
              <p className="text-xl sm:text-2xl opacity-90 mb-6 leading-relaxed">
                A decentralized social media platform where you own your data
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm opacity-75">
                <div className="flex items-center space-x-2">
                  <FaGlobe className="h-4 w-4" />
                  <span>Decentralized</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaUsers className="h-4 w-4" />
                  <span>Community Owned</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaHeart className="h-4 w-4" />
                  <span>Privacy First</span>
                </div>
              </div>
              <div className="mt-8 p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                <p className="text-base font-medium">
                  🔗 Connect your wallet to get started
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Setup Prompt */}
        {isConnected && !userProfile?.exists && (
          <div className="relative bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200/50 rounded-3xl p-6 sm:p-8 shadow-lg backdrop-blur-sm">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-orange-400/10 rounded-3xl"></div>
            <div className="relative flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <FaPlus className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-yellow-900 mb-2">
                  Complete your profile setup
                </h3>
                <p className="text-yellow-800 mb-4 leading-relaxed">
                  Create your profile to start posting and connecting with
                  others in the decentralized community.
                </p>
                <a
                  href="/profile/setup"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-semibold rounded-2xl hover:from-yellow-700 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <FaPlus className="mr-2 h-4 w-4" />
                  Setup Profile
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Create Post Section */}
        {isConnected && userProfile?.exists && (
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 p-6">
            {showCreatePost ? (
              <CreatePost
                onPostCreated={handlePostCreated}
                onCancel={() => setShowCreatePost(false)}
              />
            ) : (
              <button
                onClick={() => setShowCreatePost(true)}
                className="w-full text-left p-6 bg-gradient-to-br from-gray-50/80 to-white/80 rounded-2xl border border-gray-200/50 hover:from-gray-100/80 hover:to-white hover:shadow-md transition-all duration-200 group backdrop-blur-sm"
              >
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                    <span className="text-white font-bold text-lg">
                      {userProfile.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <span className="text-gray-600 group-hover:text-gray-800 transition-colors text-lg">
                      What's on your mind?
                    </span>
                    <p className="text-sm text-gray-400 mt-1">
                      Share your thoughts with the community
                    </p>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <FaPlus className="h-5 w-5 text-blue-500" />
                  </div>
                </div>
              </button>
            )}
          </div>
        )}

        {/* Posts Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
              <FaFire className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Latest Posts</h2>
              <p className="text-sm text-gray-500">
                {pagination.total > 0
                  ? `${pagination.total} posts`
                  : "No posts yet"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {process.env.NODE_ENV === "development" && (
              <>
                <button
                  onClick={async () => {
                    console.log("=== MANUAL DEBUG TEST ===");
                    await contractService.debugContractCall(publicClient);
                  }}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-medium text-red-600 hover:text-white hover:bg-red-600 rounded-xl transition-all duration-200 border border-red-200"
                >
                  🔍 Raw Debug
                </button>
                <button
                  onClick={() => {
                    console.log("Manual test - Current state:", {
                      posts: posts.length,
                      pagination,
                      publicClient: !!publicClient,
                      contractAddress: CONTRACT_ADDRESS,
                    });
                    fetchPosts(true);
                  }}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-medium text-purple-600 hover:text-white hover:bg-purple-600 rounded-xl transition-all duration-200 border border-purple-200"
                >
                  🐛 Debug Fetch
                </button>
              </>
            )}
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2.5 text-sm font-medium bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-700 hover:text-gray-900 hover:bg-white hover:shadow-md rounded-2xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaSync className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Posts Feed */}
        <div className="space-y-6">
          {/* Debug info - remove in production */}
          {process.env.NODE_ENV === "development" && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200/50 rounded-2xl p-4 text-sm backdrop-blur-sm">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-6 h-6 bg-yellow-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs font-bold">🐛</span>
                </div>
                <strong className="text-yellow-900">Debug Info:</strong>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-yellow-800">
                <div>Posts: {posts.length}</div>
                <div>Total: {pagination.total}</div>
                <div>Loading: {loading.toString()}</div>
                <div>Client: {publicClient ? "✅" : "❌"}</div>
              </div>
              {posts.length > 0 && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-yellow-700 hover:text-yellow-900">
                    View first post data
                  </summary>
                  <pre className="mt-2 text-xs bg-yellow-100 p-2 rounded overflow-auto">
                    {JSON.stringify(posts.slice(0, 1), null, 2)}
                  </pre>
                </details>
              )}
            </div>
          )}

          {/* Posts List */}
          {posts.map((post) => (
            <PostCard
              key={`${post.postID}-${post.timeCreated}`}
              post={post}
              currentUser={address}
              onPostUpdate={handleRefresh}
            />
          ))}

          {/* Loading Spinner */}
          {loading && posts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl flex items-center justify-center mb-4 shadow-lg">
                <LoadingSpinner size="lg" />
              </div>
              <p className="text-gray-600 font-medium">Loading posts...</p>
              <p className="text-sm text-gray-400 mt-1">
                Fetching the latest content
              </p>
            </div>
          )}

          {/* Load More Button */}
          {pagination.hasMore && !loading && (
            <div className="text-center py-8">
              <button
                onClick={handleLoadMore}
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <FaGlobe className="mr-2 h-4 w-4" />
                Load More Posts
              </button>
            </div>
          )}

          {/* No Posts Message */}
          {!loading && posts.length === 0 && (
            <div className="text-center py-16">
              <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 shadow-lg border border-gray-100 backdrop-blur-sm">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FaComments className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No posts yet
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed max-w-md mx-auto">
                  Be the first to share something with the community and start
                  the conversation!
                </p>
                {isConnected && userProfile?.exists && (
                  <button
                    onClick={() => setShowCreatePost(true)}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    <FaPlus className="mr-2 h-4 w-4" />
                    Create First Post
                  </button>
                )}
              </div>
            </div>
          )}

          {/* End of Posts */}
          {!pagination.hasMore && posts.length > 0 && !loading && (
            <div className="text-center py-8">
              <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gray-100/80 backdrop-blur-sm rounded-2xl border border-gray-200">
                <FaStar className="h-4 w-4 text-gray-400" />
                <p className="text-sm text-gray-600 font-medium">
                  You've reached the end of the feed
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
