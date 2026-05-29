import { useState, useEffect } from "react";
import { usePublicClient, useWalletClient, useAccount } from "wagmi";
// Using a simple time ago function instead of date-fns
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
import {
  FaHeart,
  FaRegHeart,
  FaComment,
  FaShare,
  FaEllipsisH,
  FaEdit,
  FaTrash,
  FaUserCircle,
  FaImage,
  FaVideo,
  FaSpinner,
  FaGlobe,
  FaCheck,
  FaCopy,
  FaSave,
  FaTimes,
} from "react-icons/fa";
import { contractService } from "../../lib/contract";
import { pinataService } from "../../lib/pinata";
import { POST_TYPES } from "../../lib/constants";
import toast from "react-hot-toast";
import Link from "next/link";

const PostCard = ({ post, currentUser, onPostUpdate }) => {
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { address } = useAccount();

  // Safety check for post data
  if (!post || !post.author || !post.postID) {
    return null;
  }

  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(post.likes);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDescription, setEditDescription] = useState(
    post?.postDescription || ""
  );
  const [authorProfile, setAuthorProfile] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState({
    like: false,
    comment: false,
    edit: false,
    delete: false,
  });

  // Fetch author profile and like status
  useEffect(() => {
    const fetchData = async () => {
      if (publicClient && post?.author) {
        try {
          // Fetch author profile
          const profile = await contractService.getProfile(
            publicClient,
            post.author
          );
          setAuthorProfile(profile);

          // Check if current user liked this post
          if (address) {
            // This would need to be implemented in the contract or tracked separately
            // For now, we'll assume not liked
            setIsLiked(false);
          }
        } catch (error) {
          console.error("Error fetching post data:", error);
        }
      }
    };

    fetchData();
  }, [publicClient, post?.author, address, post?.postID]);

  // Fetch comments when showing comments section
  useEffect(() => {
    const fetchComments = async () => {
      if (showComments && publicClient && post?.postID) {
        try {
          const postComments = await contractService.getPostComments(
            publicClient,
            post.postID
          );
          setComments(postComments);
        } catch (error) {
          console.error("Error fetching comments:", error);
        }
      }
    };

    fetchComments();
  }, [showComments, publicClient, post?.postID]);

  const handleLike = async () => {
    if (!walletClient || loading.like) return;

    setLoading((prev) => ({ ...prev, like: true }));

    try {
      const result = isLiked
        ? await contractService.unlikePost(walletClient, post.postID)
        : await contractService.likePost(walletClient, post.postID);

      if (result.success) {
        setIsLiked(!isLiked);
        setLikes((prev) => (isLiked ? prev - 1 : prev + 1));
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    } finally {
      setLoading((prev) => ({ ...prev, like: false }));
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!walletClient || !newComment.trim() || loading.comment) return;

    setLoading((prev) => ({ ...prev, comment: true }));

    try {
      const result = await contractService.addComment(
        walletClient,
        newComment.trim(),
        post.postID
      );

      if (result.success) {
        setNewComment("");
        // Refresh comments
        const updatedComments = await contractService.getPostComments(
          publicClient,
          post.postID
        );
        setComments(updatedComments);
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setLoading((prev) => ({ ...prev, comment: false }));
    }
  };

  const handleEdit = async () => {
    if (!walletClient || !editDescription.trim() || loading.edit) return;

    setLoading((prev) => ({ ...prev, edit: true }));

    try {
      const result = await contractService.editPost(
        walletClient,
        post.postID,
        editDescription.trim()
      );

      if (result.success) {
        setIsEditing(false);
        onPostUpdate && onPostUpdate();
        toast.success("Post updated successfully!");
      }
    } catch (error) {
      console.error("Error editing post:", error);
    } finally {
      setLoading((prev) => ({ ...prev, edit: false }));
    }
  };

  const handleDelete = async () => {
    if (!walletClient || loading.delete) return;

    if (!confirm("Are you sure you want to delete this post?")) return;

    setLoading((prev) => ({ ...prev, delete: true }));

    try {
      const result = await contractService.deletePost(
        walletClient,
        post.postID
      );

      if (result.success) {
        onPostUpdate && onPostUpdate();
        toast.success("Post deleted successfully!");
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    } finally {
      setLoading((prev) => ({ ...prev, delete: false }));
    }
  };

  const handleShare = async () => {
    const url = window.location.origin + `/post/${post.postID}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
      toast.error("Failed to copy link");
    }
  };

  const isOwner =
    currentUser &&
    post?.author &&
    post.author.toLowerCase() === currentUser.toLowerCase();
  const timeAgo = formatTimeAgo(post?.timeCreated || 0);

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 overflow-hidden transition-all duration-300 hover:shadow-xl hover:bg-white/90">
      {/* Post Header */}
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href={`/profile/${post.author}`}>
              <div className="relative group cursor-pointer">
                <div className="h-12 w-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                  {authorProfile?.name ? (
                    <span className="text-white font-bold text-lg">
                      {authorProfile.name.charAt(0).toUpperCase()}
                    </span>
                  ) : (
                    <FaUserCircle className="h-8 w-8 text-white" />
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
            </Link>
            <div>
              <Link href={`/profile/${post.author}`}>
                <h3 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                  {authorProfile?.name ||
                    `${post.author?.slice(0, 6)}...${post.author?.slice(-4)}`}
                </h3>
              </Link>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>{timeAgo}</span>
                <span>•</span>
                <div className="flex items-center space-x-1 px-2 py-1 bg-gray-100/80 rounded-lg">
                  {post.postType === POST_TYPES.IMAGE && (
                    <FaImage className="h-3 w-3 text-blue-500" />
                  )}
                  {post.postType === POST_TYPES.VIDEO && (
                    <FaVideo className="h-3 w-3 text-purple-500" />
                  )}
                  {post.postType === POST_TYPES.TEXT && (
                    <FaGlobe className="h-3 w-3 text-green-500" />
                  )}
                  <span className="capitalize font-medium">
                    {post.postType || "text"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Post Menu */}
          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100/80 transition-all duration-200"
              >
                <FaEllipsisH className="h-4 w-4" />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 py-2 z-20 animate-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setShowMenu(false);
                    }}
                    className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-blue-50/80 hover:text-blue-600 transition-colors rounded-xl mx-1"
                  >
                    <FaEdit className="mr-3 h-4 w-4" />
                    Edit Post
                  </button>
                  <button
                    onClick={() => {
                      handleDelete();
                      setShowMenu(false);
                    }}
                    disabled={loading.delete}
                    className="flex items-center w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50/80 hover:text-red-700 disabled:opacity-50 transition-colors rounded-xl mx-1"
                  >
                    {loading.delete ? (
                      <FaSpinner className="mr-3 h-4 w-4 animate-spin" />
                    ) : (
                      <FaTrash className="mr-3 h-4 w-4" />
                    )}
                    Delete Post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Post Content */}
        <div className="mt-6">
          {isEditing ? (
            <div className="space-y-4">
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full p-4 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all duration-200"
                rows={4}
                placeholder="Edit your post..."
              />
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleEdit}
                  disabled={loading.edit || !editDescription.trim()}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {loading.edit ? (
                    <FaSpinner className="animate-spin h-4 w-4" />
                  ) : (
                    <FaSave className="h-4 w-4" />
                  )}
                  <span>Save Changes</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditDescription(post?.postDescription || "");
                  }}
                  className="flex items-center space-x-2 px-6 py-3 bg-gray-100/80 text-gray-700 font-medium rounded-2xl hover:bg-gray-200/80 transition-all duration-200"
                >
                  <FaTimes className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-900 whitespace-pre-wrap leading-relaxed text-lg">
              {post?.postDescription || ""}
            </p>
          )}
        </div>
      </div>

      {/* Media Content */}
      {post.postURL && (
        <div className="relative">
          {post.postType === POST_TYPES.IMAGE && (
            <div className="relative overflow-hidden bg-gray-100">
              <img
                src={pinataService.getIpfsUrl(post.postURL)}
                alt="Post content"
                className="w-full max-h-96 object-cover transition-transform duration-300 hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          )}
          {post.postType === POST_TYPES.VIDEO && (
            <div className="bg-gray-900 rounded-2xl overflow-hidden mx-6 mb-4">
              <video
                src={pinataService.getIpfsUrl(post.postURL)}
                controls
                className="w-full max-h-96 rounded-2xl"
                preload="metadata"
              />
            </div>
          )}
        </div>
      )}

      {/* Post Actions */}
      <div className="px-6 py-4 border-t border-gray-100/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            {/* Like Button */}
            <button
              onClick={handleLike}
              disabled={loading.like || !address}
              className={`group flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-medium transition-all duration-200 ${
                isLiked
                  ? "text-red-600 bg-red-50/80 hover:bg-red-100/80"
                  : "text-gray-600 hover:text-red-600 hover:bg-red-50/80"
              } disabled:opacity-50`}
            >
              {loading.like ? (
                <FaSpinner className="animate-spin h-5 w-5" />
              ) : isLiked ? (
                <FaHeart className="h-5 w-5 group-hover:scale-110 transition-transform" />
              ) : (
                <FaRegHeart className="h-5 w-5 group-hover:scale-110 transition-transform" />
              )}
              <span className="text-sm">{likes}</span>
            </button>

            {/* Comment Button */}
            <button
              onClick={() => setShowComments(!showComments)}
              className={`group flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-medium transition-all duration-200 ${
                showComments
                  ? "text-blue-600 bg-blue-50/80"
                  : "text-gray-600 hover:text-blue-600 hover:bg-blue-50/80"
              }`}
            >
              <FaComment className="h-5 w-5 group-hover:scale-110 transition-transform" />
              <span className="text-sm">{comments.length}</span>
            </button>

            {/* Share Button */}
            <button
              onClick={handleShare}
              className={`group flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-medium transition-all duration-200 ${
                copied
                  ? "text-green-600 bg-green-50/80"
                  : "text-gray-600 hover:text-green-600 hover:bg-green-50/80"
              }`}
            >
              {copied ? (
                <FaCheck className="h-5 w-5" />
              ) : (
                <FaShare className="h-5 w-5 group-hover:scale-110 transition-transform" />
              )}
              <span className="text-sm">{copied ? "Copied!" : "Share"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="border-t border-gray-100/80 bg-gradient-to-br from-gray-50/50 to-white/50 backdrop-blur-sm">
          {/* Add Comment */}
          {address && (
            <div
              onSubmit={handleComment}
              className="p-6 border-b border-gray-100/80"
            >
              <div className="flex space-x-4">
                <div className="h-10 w-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                  <FaUserCircle className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 flex space-x-3">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleComment(e)}
                    placeholder="Write a thoughtful comment..."
                    className="flex-1 px-4 py-3 bg-white/80 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all duration-200"
                  />
                  <button
                    onClick={handleComment}
                    disabled={loading.comment || !newComment.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    {loading.comment ? (
                      <FaSpinner className="animate-spin h-4 w-4" />
                    ) : (
                      "Post"
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Comments List */}
          <div className="p-6 space-y-4 max-h-80 overflow-y-auto">
            {comments.length > 0 ? (
              comments.map((comment, index) => (
                <div
                  key={index}
                  className="flex space-x-3 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/40"
                >
                  <div className="h-8 w-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaUserCircle className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900 leading-relaxed">
                      {comment}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <FaComment className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500 font-medium">
                  No comments yet
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Be the first to share your thoughts!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Click outside to close menu */}
      {showMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
};

export default PostCard;
