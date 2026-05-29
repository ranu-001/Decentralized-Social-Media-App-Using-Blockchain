import { useState, useEffect, useRef } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import Link from "next/link";
import {
  FaComments,
  FaUsers,
  FaPaperPlane,
  FaUserCircle,
  FaSearch,
  FaPlus,
  FaArrowLeft,
  FaSpinner,
  FaRocket,
  FaStar,
  FaGlobe,
  FaHeart,
  FaTimes,
  FaCircle,
} from "react-icons/fa";
import { contractService } from "../lib/contract";
import { useUserProfile } from "../contexts/UserProfileContext";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import { LIMITS } from "../lib/constants";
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

export default function Messages() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile } = useUserProfile();

  const [activeTab, setActiveTab] = useState("direct"); // 'direct' or 'groups'
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [users, setUsers] = useState([]);
  const messagesEndRef = useRef(null);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      if (!publicClient || !isConnected || !userProfile?.exists) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Fetch user's groups
        const groupIds = await contractService.getAllGroupIds(publicClient);
        const userGroups = [];

        for (const groupId of groupIds) {
          try {
            const groupDetails = await contractService.getGroupDetails(
              publicClient,
              groupId
            );
            if (
              groupDetails &&
              groupDetails.members.some(
                (member) => member.toLowerCase() === address.toLowerCase()
              )
            ) {
              userGroups.push({ id: groupId, ...groupDetails });
            }
          } catch (error) {
            console.error(`Error fetching group ${groupId}:`, error);
          }
        }

        setGroups(userGroups);

        // Fetch all users for direct messaging
        const { users: allUsers } = await contractService.getAllUsers(
          publicClient,
          0,
          100
        );
        setUsers(
          allUsers.filter(
            (user) => user.owner.toLowerCase() !== address.toLowerCase()
          )
        );
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load messages");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [publicClient, isConnected, address, userProfile]);

  // Fetch messages for selected conversation
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedConversation || !publicClient) return;

      try {
        if (selectedConversation.type === "direct" && walletClient) {
          const directMessages = await contractService.getDirectMessages(
            walletClient,
            selectedConversation.address
          );
          setMessages(directMessages);
        } else if (selectedConversation.type === "group") {
          const groupMessages = await contractService.getGroupMessages(
            publicClient,
            selectedConversation.id
          );
          setMessages(groupMessages);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
        setMessages([]);
      }
    };

    fetchMessages();
  }, [selectedConversation, walletClient, publicClient]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!walletClient || !newMessage.trim() || !selectedConversation) return;

    setSendingMessage(true);

    try {
      let result;

      if (selectedConversation.type === "direct") {
        result = await contractService.sendDirectMessage(
          walletClient,
          selectedConversation.address,
          newMessage.trim()
        );
      } else if (selectedConversation.type === "group") {
        result = await contractService.sendGroupMessage(
          walletClient,
          selectedConversation.id,
          newMessage.trim()
        );
      }

      if (result?.success) {
        const messageData = {
          sender: address,
          content: newMessage.trim(),
          timestamp: Math.floor(Date.now() / 1000),
        };

        // Store group message locally for demo
        if (selectedConversation.type === "group") {
          await contractService.storeGroupMessage(
            selectedConversation.id,
            messageData
          );
        }

        setNewMessage("");

        // Add message to local state for immediate feedback
        setMessages((prev) => [...prev, messageData]);

        toast.success("Message sent!");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSendingMessage(false);
    }
  };

  const startDirectMessage = async (userAddress) => {
    setSelectedConversation({
      type: "direct",
      address: userAddress,
      name: users.find((u) => u.owner === userAddress)?.name || "Unknown User",
    });
    setShowNewMessageModal(false);
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.owner?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredGroups = groups.filter((group) =>
    group.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 rounded-3xl p-12 shadow-lg border border-white/20 overflow-hidden text-center">
          <div className="relative z-10">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <FaComments className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Connect to Start Chatting
            </h1>
            <p className="text-lg text-gray-600 mb-6 max-w-md mx-auto leading-relaxed">
              Connect your wallet to access secure, decentralized messaging with
              the community
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <FaGlobe className="h-4 w-4 text-blue-500" />
                <span>Decentralized</span>
              </div>
              <div className="flex items-center space-x-2">
                <FaHeart className="h-4 w-4 text-red-500" />
                <span>Private</span>
              </div>
              <div className="flex items-center space-x-2">
                <FaRocket className="h-4 w-4 text-purple-500" />
                <span>Instant</span>
              </div>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10"></div>
        </div>
      </div>
    );
  }

  if (!userProfile?.exists) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-3xl p-12 shadow-lg border border-white/20 overflow-hidden text-center">
          <div className="relative z-10">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <FaUserCircle className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Profile Required
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
              Create your profile to start messaging other users and join the
              conversation
            </p>
            <Link
              href="/profile/setup"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-semibold rounded-2xl hover:from-yellow-700 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <FaRocket className="mr-2 h-5 w-5" />
              Create Profile
            </Link>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-orange-400/10"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Messages - SocialDApp</title>
        <meta
          name="description"
          content="Send and receive messages on SocialDApp"
        />
      </Head>

      <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)]">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 h-full flex overflow-hidden">
          {/* Enhanced Sidebar */}
          <div
            className={`w-full md:w-80 border-r border-white/20 flex flex-col bg-gradient-to-b from-gray-50/50 to-white/50 backdrop-blur-sm ${
              selectedConversation ? "hidden md:flex" : "flex"
            }`}
          >
            {/* Enhanced Header */}
            <div className="p-6 border-b border-white/20 bg-gradient-to-r from-blue-50/50 to-purple-50/50">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <FaComments className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      Messages
                    </h1>
                    <p className="text-sm text-gray-600">Stay connected</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNewMessageModal(true)}
                  className="p-3 text-gray-400 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <FaPlus className="h-5 w-5" />
                </button>
              </div>

              {/* Enhanced Tabs */}
              <div className="flex space-x-2 bg-white/60 backdrop-blur-sm rounded-2xl p-2 border border-white/40">
                <button
                  onClick={() => setActiveTab("direct")}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === "direct"
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                      : "text-gray-600 hover:text-gray-900 hover:bg-white/80"
                  }`}
                >
                  <FaComments className="h-4 w-4" />
                  <span>Direct</span>
                </button>
                <button
                  onClick={() => setActiveTab("groups")}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === "groups"
                      ? "bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg"
                      : "text-gray-600 hover:text-gray-900 hover:bg-white/80"
                  }`}
                >
                  <FaUsers className="h-4 w-4" />
                  <span>Groups</span>
                </button>
              </div>
            </div>

            {/* Enhanced Search */}
            <div className="p-4 border-b border-white/20">
              <div className="relative group">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="text"
                  placeholder={`Search ${
                    activeTab === "direct" ? "users" : "groups"
                  }...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/80 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all duration-200 backdrop-blur-sm"
                />
              </div>
            </div>

            {/* Enhanced Conversations List */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl flex items-center justify-center mb-4 shadow-lg">
                    <LoadingSpinner size="lg" />
                  </div>
                  <p className="text-gray-600 font-medium">
                    Loading conversations...
                  </p>
                </div>
              ) : (
                <div className="space-y-2 p-4">
                  {activeTab === "direct" ? (
                    filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <button
                          key={user.owner}
                          onClick={() => startDirectMessage(user.owner)}
                          className={`w-full flex items-center space-x-4 p-4 rounded-2xl hover:bg-white/60 hover:shadow-lg transition-all duration-200 text-left group ${
                            selectedConversation?.address === user.owner
                              ? "bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200/50 shadow-lg"
                              : "hover:scale-102"
                          }`}
                        >
                          <div className="relative">
                            <div className="h-12 w-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-200">
                              <span className="text-white font-bold">
                                {user.name?.charAt(0)?.toUpperCase() || "?"}
                              </span>
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              {user.name || "Unknown User"}
                            </p>
                            <p className="text-xs text-gray-500 truncate font-mono bg-gray-100/80 px-2 py-1 rounded-lg mt-1">
                              {user.owner.slice(0, 6)}...{user.owner.slice(-4)}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-4">
                          <FaUserCircle className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">
                          No users found
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Try a different search
                        </p>
                      </div>
                    )
                  ) : filteredGroups.length > 0 ? (
                    filteredGroups.map((group) => (
                      <button
                        key={group.id}
                        onClick={() =>
                          setSelectedConversation({
                            type: "group",
                            id: group.id,
                            name: group.name,
                            memberCount: group.memberCount,
                          })
                        }
                        className={`w-full flex items-center space-x-4 p-4 rounded-2xl hover:bg-white/60 hover:shadow-lg transition-all duration-200 text-left group ${
                          selectedConversation?.id === group.id
                            ? "bg-gradient-to-r from-green-50 to-blue-50 border border-green-200/50 shadow-lg"
                            : "hover:scale-102"
                        }`}
                      >
                        <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-blue-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-200">
                          <FaUsers className="text-white h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {group.name}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center space-x-1">
                            <FaCircle className="h-2 w-2 text-green-500" />
                            <span>{group.memberCount} members</span>
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-4">
                        <FaUsers className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium mb-2">
                        No groups found
                      </p>
                      <Link
                        href="/groups"
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Join some groups →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Chat Area */}
          <div
            className={`flex-1 flex flex-col ${
              selectedConversation ? "flex" : "hidden md:flex"
            }`}
          >
            {selectedConversation ? (
              <>
                {/* Enhanced Chat Header */}
                <div className="p-6 border-b border-white/20 bg-gradient-to-r from-white/80 to-gray-50/80 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => setSelectedConversation(null)}
                        className="md:hidden p-2.5 text-gray-400 hover:text-gray-600 hover:bg-white/80 rounded-xl transition-all duration-200"
                      >
                        <FaArrowLeft className="h-5 w-5" />
                      </button>
                      <div className="relative">
                        <div
                          className={`h-14 w-14 bg-gradient-to-br ${
                            selectedConversation.type === "direct"
                              ? "from-blue-500 via-purple-500 to-indigo-600"
                              : "from-green-500 to-blue-500"
                          } rounded-2xl flex items-center justify-center shadow-lg`}
                        >
                          {selectedConversation.type === "direct" ? (
                            <span className="text-white text-lg font-bold">
                              {selectedConversation.name
                                ?.charAt(0)
                                ?.toUpperCase() || "?"}
                            </span>
                          ) : (
                            <FaUsers className="text-white h-7 w-7" />
                          )}
                        </div>
                        {selectedConversation.type === "direct" && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          {selectedConversation.name}
                        </h2>
                        {selectedConversation.type === "group" ? (
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <FaCircle className="h-2 w-2 text-green-500" />
                            <span>
                              {selectedConversation.memberCount} members
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 text-sm text-green-600">
                            <FaCircle className="h-2 w-2" />
                            <span>Online</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {selectedConversation.type === "group" && (
                      <Link
                        href={`/groups/${selectedConversation.id}`}
                        className="px-4 py-2 text-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                      >
                        View Group
                      </Link>
                    )}
                  </div>
                </div>

                {/* Enhanced Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50/30 to-white/30">
                  {messages.length > 0 ? (
                    messages.map((message, index) => {
                      const isOwnMessage =
                        message.sender.toLowerCase() === address.toLowerCase();
                      return (
                        <div
                          key={index}
                          className={`flex ${
                            isOwnMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-6 py-4 rounded-3xl shadow-lg backdrop-blur-sm transition-all duration-200 hover:shadow-xl ${
                              isOwnMessage
                                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                                : "bg-white/80 text-gray-900 border border-white/40"
                            }`}
                          >
                            {!isOwnMessage &&
                              selectedConversation.type === "group" && (
                                <p className="text-xs opacity-75 mb-2 font-mono bg-black/10 px-2 py-1 rounded-lg">
                                  {message.sender.slice(0, 6)}...
                                  {message.sender.slice(-4)}
                                </p>
                              )}
                            <p className="leading-relaxed">{message.content}</p>
                            <p
                              className={`text-xs mt-2 ${
                                isOwnMessage ? "text-blue-100" : "text-gray-500"
                              }`}
                            >
                              {formatTimeAgo(message.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <FaComments className="h-10 w-10 text-gray-400" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        No messages yet
                      </h3>
                      <p className="text-gray-600">
                        Start the conversation and break the ice!
                      </p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Enhanced Message Input */}
                <div className="p-6 border-t border-white/20 bg-white/80 backdrop-blur-sm">
                  <div onSubmit={handleSendMessage} className="flex space-x-4">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSendMessage(e)
                      }
                      placeholder="Type your message..."
                      maxLength={LIMITS.maxMessageLength}
                      className="flex-1 px-6 py-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 placeholder-gray-500"
                      disabled={sendingMessage}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={sendingMessage || !newMessage.trim()}
                      className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
                    >
                      {sendingMessage ? (
                        <FaSpinner className="animate-spin h-5 w-5" />
                      ) : (
                        <FaPaperPlane className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50/30 to-white/30">
                <div className="text-center max-w-md">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <FaComments className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Select a conversation
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Choose a user or group from the sidebar to start your
                    decentralized conversation
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced New Message Modal */}
      {showNewMessageModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
              onClick={() => setShowNewMessageModal(false)}
            />
            <div className="inline-block align-bottom bg-white/95 backdrop-blur-xl rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-white/20 animate-in slide-in-from-bottom-4 duration-300">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 pt-6 pb-4 border-b border-white/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <FaRocket className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        New Conversation
                      </h3>
                      <p className="text-sm text-gray-600">
                        Choose someone to chat with
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowNewMessageModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-xl transition-all duration-200"
                  >
                    <FaTimes className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="px-6 py-6">
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {users.length > 0 ? (
                    users.map((user) => (
                      <button
                        key={user.owner}
                        onClick={() => startDirectMessage(user.owner)}
                        className="w-full flex items-center space-x-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl hover:from-blue-50 hover:to-purple-50 hover:shadow-lg transition-all duration-200 text-left border border-gray-100 group"
                      >
                        <div className="relative">
                          <div className="h-12 w-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                            <span className="text-white font-bold">
                              {user.name?.charAt(0)?.toUpperCase() || "?"}
                            </span>
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 font-mono bg-gray-100/80 px-2 py-1 rounded-lg mt-1 inline-block">
                            {user.owner.slice(0, 6)}...{user.owner.slice(-4)}
                          </p>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <FaComments className="h-5 w-5 text-blue-500" />
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-4">
                        <FaUserCircle className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">
                        No users available
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Check back later for new members
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-t border-gray-100">
                <button
                  onClick={() => setShowNewMessageModal(false)}
                  className="w-full px-6 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-700 font-medium rounded-2xl hover:bg-gray-50/80 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
