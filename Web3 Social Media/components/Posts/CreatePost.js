import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useWalletClient } from "wagmi";
import {
  FaImage,
  FaVideo,
  FaTimes,
  FaUpload,
  FaSpinner,
  FaFileAlt,
  FaCloudUploadAlt,
  FaMagic,
  FaPaperPlane,
} from "react-icons/fa";
import { contractService } from "../../lib/contract";
import { pinataService } from "../../lib/pinata";
import { POST_TYPES, SUPPORTED_FILE_TYPES, LIMITS } from "../../lib/constants";
import { useUserProfile } from "../../contexts/UserProfileContext";
import toast from "react-hot-toast";

const CreatePost = ({ onPostCreated, onCancel }) => {
  const { data: walletClient } = useWalletClient();
  const { refreshProfile } = useUserProfile();
  const [postData, setPostData] = useState({
    description: "",
    postType: POST_TYPES.TEXT,
    file: null,
    ipfsUrl: "",
  });
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      // Determine post type based on file type
      const isImage = SUPPORTED_FILE_TYPES.images.includes(file.type);
      const isVideo = SUPPORTED_FILE_TYPES.videos.includes(file.type);

      if (isImage) {
        setPostData((prev) => ({ ...prev, file, postType: POST_TYPES.IMAGE }));
      } else if (isVideo) {
        setPostData((prev) => ({ ...prev, file, postType: POST_TYPES.VIDEO }));
      } else {
        toast.error("Unsupported file type");
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": SUPPORTED_FILE_TYPES.images,
      "video/*": SUPPORTED_FILE_TYPES.videos,
    },
    maxSize: LIMITS.maxFileSize,
    multiple: false,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPostData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRemoveFile = () => {
    setPostData((prev) => ({
      ...prev,
      file: null,
      postType: POST_TYPES.TEXT,
      ipfsUrl: "",
    }));
  };

  const uploadToIPFS = async () => {
    if (!postData.file) return "";

    setUploading(true);
    try {
      const result = await pinataService.uploadFile(postData.file, {
        name: `post-${Date.now()}-${postData.file.name}`,
        keyvalues: {
          postType: postData.postType,
          fileType: postData.file.type,
        },
      });

      if (result.success) {
        return result.ipfsUrl;
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("IPFS upload error:", error);
      toast.error("Failed to upload file to IPFS");
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!postData.description.trim()) {
      toast.error("Please add a description");
      return;
    }

    if (postData.description.length > LIMITS.maxPostDescription) {
      toast.error(
        `Description must be less than ${LIMITS.maxPostDescription} characters`
      );
      return;
    }

    if (!walletClient) {
      toast.error("Please connect your wallet");
      return;
    }

    setCreating(true);

    try {
      let ipfsUrl = "";

      // Upload file to IPFS if present
      if (postData.file) {
        ipfsUrl = await uploadToIPFS();
      }

      // Create post on blockchain
      const result = await contractService.createPost(
        walletClient,
        postData.postType,
        postData.description,
        ipfsUrl
      );

      if (result.success) {
        toast.success("Post created successfully!");

        // Refresh profile to update post count
        await refreshProfile();

        onPostCreated();
        // Reset form
        setPostData({
          description: "",
          postType: POST_TYPES.TEXT,
          file: null,
          ipfsUrl: "",
        });
      }
    } catch (error) {
      console.error("Error creating post:", error);
      toast.error("Failed to create post");
    } finally {
      setCreating(false);
    }
  };

  const isSubmitDisabled =
    !postData.description.trim() || uploading || creating;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900">Create New Post</h3>
        <button
          onClick={onCancel}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
        >
          <FaTimes className="h-5 w-5" />
        </button>
      </div>

      <div onSubmit={handleSubmit} className="space-y-6">
        {/* Post Description */}
        <div className="space-y-3">
          <div className="relative">
            <textarea
              name="description"
              value={postData.description}
              onChange={handleInputChange}
              placeholder="What's on your mind? Share your thoughts with the community..."
              rows={4}
              maxLength={LIMITS.maxPostDescription}
              className="w-full px-4 py-4 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all duration-200 text-gray-900"
            />
            <div className="absolute bottom-3 right-3 text-xs text-gray-400 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-lg border">
              {postData.description.length}/{LIMITS.maxPostDescription}
            </div>
          </div>

          {/* Post Type Indicator */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-50 rounded-xl border border-gray-200">
              {postData.postType === POST_TYPES.IMAGE && (
                <>
                  <FaImage className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700">
                    Image Post
                  </span>
                </>
              )}
              {postData.postType === POST_TYPES.VIDEO && (
                <>
                  <FaVideo className="h-4 w-4 text-purple-500" />
                  <span className="text-sm font-medium text-gray-700">
                    Video Post
                  </span>
                </>
              )}
              {postData.postType === POST_TYPES.TEXT && (
                <>
                  <FaFileAlt className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium text-gray-700">
                    Text Post
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* File Upload Area */}
        {!postData.file && (
          <div
            {...getRootProps()}
            className={`
              relative overflow-hidden border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-300 group
              ${
                isDragActive
                  ? "border-blue-400 bg-gradient-to-br from-blue-50 to-purple-50 scale-102"
                  : "border-gray-300 hover:border-blue-400 bg-gradient-to-br from-gray-50 to-white hover:from-blue-50 hover:to-purple-50"
              }
            `}
          >
            <input {...getInputProps()} />
            <div className="relative z-10">
              <div
                className={`
                w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300
                ${
                  isDragActive
                    ? "bg-gradient-to-br from-blue-500 to-purple-500 scale-110"
                    : "bg-gradient-to-br from-gray-400 to-gray-500 group-hover:from-blue-500 group-hover:to-purple-500 group-hover:scale-110"
                }
              `}
              >
                <FaCloudUploadAlt className="h-8 w-8 text-white" />
              </div>

              {isDragActive ? (
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-blue-600">
                    Drop your file here!
                  </p>
                  <p className="text-sm text-blue-500">Release to upload</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-lg font-semibold text-gray-700 group-hover:text-blue-600 transition-colors">
                    Drag & drop media here
                  </p>
                  <p className="text-sm text-gray-500">
                    or{" "}
                    <span className="text-blue-600 font-medium">
                      click to browse
                    </span>
                  </p>
                  <div className="flex items-center justify-center space-x-4 mt-4">
                    <div className="flex items-center space-x-1 text-xs text-gray-400">
                      <FaImage className="h-3 w-3" />
                      <span>JPG, PNG, GIF, WebP</span>
                    </div>
                    <div className="w-px h-4 bg-gray-300"></div>
                    <div className="flex items-center space-x-1 text-xs text-gray-400">
                      <FaVideo className="h-3 w-3" />
                      <span>MP4, WebM</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">
                    Max size: {LIMITS.maxFileSize / (1024 * 1024)}MB
                  </p>
                </div>
              )}
            </div>

            {/* Animated background effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        )}

        {/* File Preview */}
        {postData.file && (
          <div className="relative bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-3xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div
                  className={`
                  w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg
                  ${
                    postData.postType === POST_TYPES.IMAGE
                      ? "bg-gradient-to-br from-blue-500 to-blue-600"
                      : "bg-gradient-to-br from-purple-500 to-purple-600"
                  }
                `}
                >
                  {postData.postType === POST_TYPES.IMAGE ? (
                    <FaImage className="h-5 w-5 text-white" />
                  ) : (
                    <FaVideo className="h-5 w-5 text-white" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 truncate max-w-xs">
                    {postData.file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(postData.file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200"
              >
                <FaTimes className="h-4 w-4" />
              </button>
            </div>

            {/* File Preview */}
            <div className="relative rounded-2xl overflow-hidden bg-gray-100">
              {postData.postType === POST_TYPES.IMAGE && (
                <img
                  src={URL.createObjectURL(postData.file)}
                  alt="Preview"
                  className="w-full max-h-80 object-cover"
                />
              )}

              {postData.postType === POST_TYPES.VIDEO && (
                <video
                  src={URL.createObjectURL(postData.file)}
                  controls
                  className="w-full max-h-80 object-cover"
                />
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center space-x-2 px-6 py-3 text-sm font-medium text-gray-600 bg-gray-100/80 backdrop-blur-sm border border-gray-200 rounded-2xl hover:bg-gray-200/80 hover:text-gray-800 transition-all duration-200"
          >
            <FaTimes className="h-4 w-4" />
            <span>Cancel</span>
          </button>

          <button
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className="flex items-center space-x-2 px-8 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 border border-transparent rounded-2xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
          >
            {uploading ? (
              <>
                <FaSpinner className="animate-spin h-4 w-4" />
                <span>Uploading to IPFS...</span>
              </>
            ) : creating ? (
              <>
                <FaSpinner className="animate-spin h-4 w-4" />
                <span>Creating Post...</span>
              </>
            ) : (
              <>
                <FaPaperPlane className="h-4 w-4" />
                <span>Share Post</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Indicator */}
        {(uploading || creating) && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200/50 rounded-2xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                <FaSpinner className="animate-spin h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {uploading ? "Uploading to IPFS..." : "Creating your post..."}
                </p>
                <p className="text-xs text-gray-500">
                  {uploading
                    ? "Securely storing your media on the decentralized web"
                    : "Broadcasting to the blockchain network"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatePost;
