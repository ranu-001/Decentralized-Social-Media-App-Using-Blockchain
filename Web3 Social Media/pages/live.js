import { useState, useEffect, useRef } from "react";
import {
  FaPlay,
  FaPause,
  FaVolumeMute,
  FaVolumeUp,
  FaExpand,
  FaCompress,
  FaShareAlt,
  FaThumbsUp,
  FaEye,
  FaUsers,
  FaComment,
  FaHeart,
  FaCog,
  FaExternalLinkAlt,
  FaCircle,
  FaVideo,
  FaWifi,
  FaSignal,
} from "react-icons/fa";
import { FaShield } from "react-icons/fa6";

const YouTubeLiveEmbed = () => {
  // State management
  const [videoUrl, setVideoUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [viewCount, setViewCount] = useState(1247);
  const [likeCount, setLikeCount] = useState(89);
  const [isLive, setIsLive] = useState(true);
  const [streamQuality, setStreamQuality] = useState("HD");
  const [showControls, setShowControls] = useState(true);

  // Refs
  const containerRef = useRef(null);
  const iframeRef = useRef(null);

  // Extract video ID from YouTube URL
  const extractVideoId = (url) => {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  // Handle URL input change
  const handleUrlChange = (e) => {
    const url = e.target.value;
    setVideoUrl(url);

    const videoId = extractVideoId(url);
    if (videoId) {
      setEmbedUrl(
        `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`
      );
    } else {
      setEmbedUrl("");
    }
  };

  // Sample video URLs for quick testing
  const sampleVideos = [
    {
      title: "Tech Conference Live",
      url: "https://youtu.be/eldxav70l2w?si=O9ND7hTAurXCITcl",
      thumbnail: "🎤",
      category: "Technology",
    },
    {
      title: "Crypto Market Analysis",
      url: "https://youtu.be/eldxav70l2w?si=O9ND7hTAurXCITcl",
      thumbnail: "📈",
      category: "Finance",
    },
    {
      title: "AI Development Stream",
      url: "https://youtu.be/eldxav70l2w?si=O9ND7hTAurXCITcl",
      thumbnail: "🤖",
      category: "Development",
    },
    {
      title: "Gaming Tournament",
      url: "https://youtu.be/eldxav70l2w?si=O9ND7hTAurXCITcl",
      thumbnail: "🎮",
      category: "Gaming",
    },
  ];

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Simulate live metrics updates
  useEffect(() => {
    if (isLive && embedUrl) {
      const interval = setInterval(() => {
        setViewCount((prev) => prev + Math.floor(Math.random() * 5) + 1);
        setLikeCount((prev) => prev + Math.floor(Math.random() * 3));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [isLive, embedUrl]);

  // Handle fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Format numbers for display
  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  // Live indicator component
  const LiveIndicator = () => (
    <div className="flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
      <FaCircle className="h-2 w-2 animate-pulse" />
      <span>LIVE</span>
    </div>
  );

  // Quality indicator
  const QualityIndicator = () => (
    <div className="flex items-center space-x-1 bg-black/50 text-white px-2 py-1 rounded text-xs">
      <FaSignal className="h-3 w-3" />
      <span>{streamQuality}</span>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 via-purple-600 to-indigo-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <FaVideo className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Live Video Player</h2>
              <p className="text-white/90 flex items-center space-x-2">
                <span>YouTube Live Embed</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm">Connected</span>
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {isLive && <LiveIndicator />}
            <div className="hidden sm:flex items-center space-x-2 text-sm bg-white/20 rounded-xl px-3 py-2">
              <FaWifi className="h-4 w-4 text-green-300" />
              <span>Streaming</span>
            </div>
          </div>
        </div>
      </div>

      {/* URL Input Section */}
      <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50/50 to-white/50">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="videoUrl"
              className="block text-sm font-semibold text-gray-800 mb-3 flex items-center space-x-2"
            >
              <FaExternalLinkAlt className="h-4 w-4 text-red-500" />
              <span>YouTube Video URL</span>
            </label>
            <div className="flex space-x-3">
              <input
                id="videoUrl"
                type="url"
                value={videoUrl}
                onChange={handleUrlChange}
                placeholder="Paste YouTube video URL here (e.g., https://www.youtube.com/watch?v=...)"
                className="flex-1 px-4 py-3 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all duration-200 text-gray-900 placeholder-gray-500"
              />
              <button
                onClick={() => setIsLive(!isLive)}
                className={`px-4 py-3 rounded-2xl font-medium transition-all duration-200 ${
                  isLive
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {isLive ? "Live Mode" : "VOD Mode"}
              </button>
            </div>
          </div>

          {/* Quick Select Videos */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Quick Select (Demo URLs):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {sampleVideos.map((video, index) => (
                <button
                  key={index}
                  onClick={() =>
                    handleUrlChange({ target: { value: video.url } })
                  }
                  className="p-3 bg-gradient-to-r from-red-50 to-purple-50 border border-red-200/50 rounded-xl hover:shadow-md transition-all duration-200 text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{video.thumbnail}</span>
                    <div>
                      <p className="font-medium text-gray-900 text-sm group-hover:text-red-600 transition-colors">
                        {video.title}
                      </p>
                      <p className="text-xs text-gray-500">{video.category}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Video Player Section */}
      {embedUrl ? (
        <div
          ref={containerRef}
          className={`relative ${
            isFullscreen ? "h-screen" : "aspect-video"
          } bg-black`}
        >
          {/* Video Embed */}
          <iframe
            ref={iframeRef}
            src={embedUrl}
            className="w-full h-120"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="YouTube video player"
          />

          {/* Live Overlay Controls */}
          {showControls && (
            <div className="absolute inset-0 pointer-events-none">
              {/* Top overlay */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
                <div className="flex items-center space-x-3">
                  {isLive && <LiveIndicator />}
                  <QualityIndicator />
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleFullscreen}
                    className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-colors"
                  >
                    {isFullscreen ? (
                      <FaCompress className="h-4 w-4" />
                    ) : (
                      <FaExpand className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    onClick={() => setShowControls(!showControls)}
                    className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-colors"
                  >
                    <FaCog className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Bottom overlay */}
              <div className="absolute bottom-4 left-4 right-4 pointer-events-auto">
                <div className="bg-gradient-to-r from-black/60 to-black/40 backdrop-blur-sm rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-white">
                      <div className="flex items-center space-x-2">
                        <FaEye className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          {formatNumber(viewCount)} viewers
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FaThumbsUp className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          {formatNumber(likeCount)}
                        </span>
                      </div>
                      {isLive && (
                        <div className="flex items-center space-x-2">
                          <FaUsers className="h-4 w-4" />
                          <span className="text-sm font-medium">Live Chat</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors">
                        <FaHeart className="h-4 w-4" />
                      </button>
                      <button className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors">
                        <FaShareAlt className="h-4 w-4" />
                      </button>
                      <button className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors">
                        <FaComment className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Placeholder when no video */
        <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-24 h-24 bg-gradient-to-r from-red-500 to-purple-500 rounded-3xl flex items-center justify-center mx-auto">
              <FaPlay className="h-12 w-12 text-white ml-1" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Ready to Stream
              </h3>
              <p className="text-gray-600 max-w-md">
                Enter a YouTube URL above to start watching in live mode with
                enhanced controls and real-time metrics.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Live Statistics Panel */}
      {embedUrl && (
        <div className="p-6 bg-gradient-to-r from-gray-50/80 to-white/80 border-t border-gray-100">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200/50 rounded-2xl p-4 text-center">
              <FaEye className="h-6 w-6 text-red-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(viewCount)}
              </p>
              <p className="text-sm text-gray-600">Viewers</p>
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 rounded-2xl p-4 text-center">
              <FaThumbsUp className="h-6 w-6 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(likeCount)}
              </p>
              <p className="text-sm text-gray-600">Likes</p>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200/50 rounded-2xl p-4 text-center">
              <FaSignal className="h-6 w-6 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {streamQuality}
              </p>
              <p className="text-sm text-gray-600">Quality</p>
            </div>
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200/50 rounded-2xl p-4 text-center">
              <FaWifi className="h-6 w-6 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">Stable</p>
              <p className="text-sm text-gray-600">Connection</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50/80 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center space-x-2">
          <FaShield className="h-3 w-3" />
          <span>
            Secure YouTube embed with live streaming experience • Enhanced with
            real-time metrics
          </span>
        </p>
      </div>
    </div>
  );
};

export default YouTubeLiveEmbed;
