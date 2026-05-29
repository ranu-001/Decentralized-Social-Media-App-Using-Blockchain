import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import Link from "next/link";
import {
  FaUsers,
  FaUserPlus,
  FaArrowLeft,
  FaCrown,
  FaCalendarAlt,
  FaPaperPlane,
  FaUserCircle,
  FaComments,
  FaInfo,
} from "react-icons/fa";
import { contractService } from "../../lib/contract";
import { useUserProfile } from "../../contexts/UserProfileContext";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import { formatDistanceToNow } from "date-fns";
import { LIMITS } from "../../lib/constants";
import toast from "react-hot-toast";

export default function GroupDetails() {
  const router = useRouter();
  const { groupId } = router.query;
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile } = useUserProfile();

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joinLoading, setJoinLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [activeTab, setActiveTab] = useState("info");

  const isMember = members.some(
    (member) =>
      address &&
      member.address &&
      member.address.toLowerCase() === address.toLowerCase()
  );

  const isCreator =
    group && address && group.creator.toLowerCase() === address.toLowerCase();

  // Fetch group details and messages
  useEffect(() => {
    const fetchGroupDetails = async () => {
      if (!publicClient || !groupId) return;

      setLoading(true);
      try {
        console.log("Fetching group details for group:", groupId);
        const groupDetails = await contractService.getGroupDetails(
          publicClient,
          parseInt(groupId)
        );

        console.log("Group details received:", groupDetails);

        if (!groupDetails) {
          setGroup(null);
          setLoading(false);
          return;
        }

        setGroup(groupDetails);

        // Ensure members is always an array and contains addresses
        const memberAddresses = Array.isArray(groupDetails.members)
          ? groupDetails.members
          : [];
        console.log("Member addresses:", memberAddresses);

        // Initially set members as address objects
        setMembers(
          memberAddresses.map((address) => ({ address, profile: null }))
        );

        // Fetch member profiles
        const memberProfiles = await Promise.all(
          memberAddresses.map(async (memberAddress) => {
            try {
              if (!memberAddress || typeof memberAddress !== "string") {
                console.warn("Invalid member address:", memberAddress);
                return null;
              }

              const profile = await contractService.getProfile(
                publicClient,
                memberAddress
              );
              return { address: memberAddress, profile };
            } catch (error) {
              console.error("Error fetching member profile:", error);
              return { address: memberAddress, profile: null };
            }
          })
        );

        // Filter out null entries
        const validMemberProfiles = memberProfiles.filter(
          (member) => member !== null
        );
        console.log("Member profiles fetched:", validMemberProfiles);
        setMembers(validMemberProfiles);

        // Fetch group messages
        const groupMessages = await contractService.getGroupMessages(
          publicClient,
          parseInt(groupId)
        );
        console.log("Group messages fetched:", groupMessages);
        setMessages(groupMessages);
      } catch (error) {
        console.error("Error fetching group details:", error);
        toast.error("Failed to load group details");
        setGroup(null);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupDetails();
  }, [publicClient, groupId]);

  const handleJoinGroup = async () => {
    if (!walletClient || !address) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!userProfile?.exists) {
      toast.error("Please create your profile first");
      return;
    }

    setJoinLoading(true);

    try {
      const result = await contractService.joinGroup(
        walletClient,
        parseInt(groupId)
      );

      if (result.success) {
        // Add current user to members list
        const userProfile = await contractService.getProfile(
          publicClient,
          address
        );
        setMembers((prev) => [...prev, { address, profile: userProfile }]);

        // Update group member count
        setGroup((prev) => ({
          ...prev,
          memberCount: prev.memberCount + 1,
        }));

        toast.success("Successfully joined the group!");
      }
    } catch (error) {
      console.error("Error joining group:", error);
    } finally {
      setJoinLoading(false);
    }
  };

  // Auto-refresh messages every 10 seconds when in messages tab
  useEffect(() => {
    if (activeTab === "messages" && isMember && publicClient) {
      const interval = setInterval(async () => {
        try {
          const groupMessages = await contractService.getGroupMessages(
            publicClient,
            parseInt(groupId)
          );
          setMessages(groupMessages);
        } catch (error) {
          console.error("Error refreshing messages:", error);
        }
      }, 10000); // Refresh every 10 seconds

      return () => clearInterval(interval);
    }
  }, [activeTab, isMember, publicClient, groupId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!walletClient || !newMessage.trim()) return;

    if (!isMember) {
      toast.error("You must be a member to send messages");
      return;
    }

    setSendingMessage(true);

    try {
      const result = await contractService.sendGroupMessage(
        walletClient,
        parseInt(groupId),
        newMessage.trim()
      );

      if (result.success) {
        const messageData = {
          sender: address,
          content: newMessage.trim(),
          timestamp: Math.floor(Date.now() / 1000),
        };

        // Store message locally for demo (since contract doesn't store message content)
        await contractService.storeGroupMessage(parseInt(groupId), messageData);

        // Add message to local state for immediate display
        setMessages((prev) => [...prev, messageData]);

        setNewMessage("");
        toast.success("Message sent!");

        console.log("Message sent successfully:", messageData);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <FaUsers className="mx-auto h-24 w-24 text-gray-400 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Group Not Found
        </h1>
        <p className="text-gray-600 mb-6">
          This group doesn't exist or has been deactivated.
        </p>
        <Link
          href="/groups"
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FaArrowLeft className="mr-2 h-4 w-4" />
          Back to Groups
        </Link>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{group.name} - SocialDApp</title>
        <meta name="description" content={group.description} />
      </Head>

      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            href="/groups"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FaArrowLeft className="mr-2 h-4 w-4" />
            Back to Groups
          </Link>
        </div>

        {/* Group Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
          {/* Cover Image */}
          <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 relative">
            <div className="absolute bottom-4 left-6 text-white">
              <h1 className="text-3xl font-bold">{group.name}</h1>
              <div className="flex items-center space-x-4 text-sm opacity-90 mt-1">
                <span>{group.memberCount} members</span>
                <span>•</span>
                <span>Group #{groupId}</span>
              </div>
            </div>
          </div>

          {/* Group Actions */}
          <div className="p-6">
            <div className="flex items-center justify-between">
              {/* Creator Info */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center text-sm text-gray-600">
                  <FaCrown className="mr-2 h-4 w-4 text-yellow-500" />
                  <span>Created by:</span>
                  <Link
                    href={`/profile/${group.creator}`}
                    className="ml-1 text-blue-600 hover:text-blue-800 font-medium"
                  >
                    {group.creator.slice(0, 6)}...{group.creator.slice(-4)}
                  </Link>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3">
                {!isMember &&
                  !isCreator &&
                  isConnected &&
                  userProfile?.exists && (
                    <button
                      onClick={handleJoinGroup}
                      disabled={joinLoading}
                      className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      {joinLoading ? (
                        <LoadingSpinner
                          size="sm"
                          color="white"
                          className="mr-2"
                        />
                      ) : (
                        <FaUserPlus className="mr-2 h-4 w-4" />
                      )}
                      Join Group
                    </button>
                  )}

                {isMember && (
                  <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                    ✓ Member
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: "info", label: "Info", icon: FaInfo },
                {
                  id: "members",
                  label: "Members",
                  icon: FaUsers,
                  count: group.memberCount,
                },
                { id: "messages", label: "Messages", icon: FaComments },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                    {tab.count && (
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Info Tab */}
            {activeTab === "info" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">
                    About this Group
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {group.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">
                      Group Stats
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Members:</span>
                        <span className="font-medium">{group.memberCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Group ID:</span>
                        <span className="font-medium">#{groupId}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">
                      Your Status
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Membership:</span>
                        <span
                          className={`font-medium ${
                            isMember ? "text-green-600" : "text-gray-500"
                          }`}
                        >
                          {isMember ? "Member" : "Not a member"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Role:</span>
                        <span className="font-medium">
                          {isCreator
                            ? "Creator"
                            : isMember
                            ? "Member"
                            : "Visitor"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Members Tab */}
            {activeTab === "members" && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-6">
                  Group Members ({group.memberCount})
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {members.length > 0 ? (
                    members
                      .filter((member) => member && member.address)
                      .map((member) => (
                        <div
                          key={member.address}
                          className="bg-gray-50 rounded-lg p-4"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-sm font-bold">
                                {member.profile?.name
                                  ? member.profile.name.charAt(0).toUpperCase()
                                  : member.address?.charAt(2)?.toUpperCase() ||
                                    "?"}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                <Link href={`/profile/${member.address}`}>
                                  <p className="text-sm font-medium text-gray-900 truncate hover:text-blue-600 cursor-pointer">
                                    {member.profile?.name || "Unknown User"}
                                  </p>
                                </Link>
                                {member.address &&
                                  group?.creator &&
                                  member.address.toLowerCase() ===
                                    group.creator.toLowerCase() && (
                                    <FaCrown
                                      className="h-3 w-3 text-yellow-500"
                                      title="Creator"
                                    />
                                  )}
                              </div>
                              <p className="text-xs text-gray-500 truncate font-mono">
                                {member.address
                                  ? `${member.address.slice(
                                      0,
                                      6
                                    )}...${member.address.slice(-4)}`
                                  : "Invalid Address"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="col-span-full text-center py-8">
                      <FaUsers className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-gray-500 text-sm">No members found</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Messages Tab */}
            {activeTab === "messages" && (
              <div>
                {isMember ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900">
                        Group Messages
                      </h3>
                      <button
                        onClick={async () => {
                          try {
                            const groupMessages =
                              await contractService.getGroupMessages(
                                publicClient,
                                parseInt(groupId)
                              );
                            setMessages(groupMessages);
                            toast.success("Messages refreshed");
                          } catch (error) {
                            console.error("Error refreshing messages:", error);
                            toast.error("Failed to refresh messages");
                          }
                        }}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        🔄 Refresh
                      </button>
                    </div>

                    {/* Messages Area */}
                    <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto">
                      {/* Debug Info - remove in production */}
                      {process.env.NODE_ENV === "development" && (
                        <div className="bg-yellow-100 border border-yellow-300 rounded p-2 mb-3 text-xs">
                          <strong>Debug:</strong> Messages count:{" "}
                          {messages.length} | Group ID: {groupId} | Is Member:{" "}
                          {isMember.toString()}
                        </div>
                      )}

                      {messages.length > 0 ? (
                        <div className="space-y-3">
                          {messages.map((message, index) => {
                            const memberProfile = members.find(
                              (m) =>
                                m.address?.toLowerCase() ===
                                message.sender?.toLowerCase()
                            );

                            return (
                              <div
                                key={index}
                                className="bg-white rounded-lg p-3 shadow-sm"
                              >
                                <div className="flex items-center space-x-2 mb-1">
                                  <div className="h-6 w-6 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-xs font-bold">
                                      {memberProfile?.profile?.name
                                        ?.charAt(0)
                                        ?.toUpperCase() ||
                                        message.sender
                                          ?.charAt(2)
                                          ?.toUpperCase() ||
                                        "?"}
                                    </span>
                                  </div>
                                  <span className="text-sm font-medium text-gray-900">
                                    {memberProfile?.profile?.name ||
                                      `${message.sender?.slice(
                                        0,
                                        6
                                      )}...${message.sender?.slice(-4)}`}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {formatDistanceToNow(
                                      new Date(message.timestamp * 1000),
                                      { addSuffix: true }
                                    )}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700 ml-8">
                                  {message.content}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <FaComments className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                          <p className="text-gray-500 text-sm">
                            No messages yet. Start the conversation!
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Message Input */}
                    <form
                      onSubmit={handleSendMessage}
                      className="flex space-x-3"
                    >
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        maxLength={LIMITS.maxMessageLength}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={sendingMessage}
                      />
                      <button
                        type="submit"
                        disabled={sendingMessage || !newMessage.trim()}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        {sendingMessage ? (
                          <LoadingSpinner size="sm" color="white" />
                        ) : (
                          <FaPaperPlane className="h-4 w-4" />
                        )}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FaUsers className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Members Only
                    </h3>
                    <p className="text-gray-600 mb-6">
                      You need to be a member of this group to view and send
                      messages.
                    </p>
                    {isConnected && userProfile?.exists && (
                      <button
                        onClick={handleJoinGroup}
                        disabled={joinLoading}
                        className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        {joinLoading ? (
                          <LoadingSpinner
                            size="sm"
                            color="white"
                            className="mr-2"
                          />
                        ) : (
                          <FaUserPlus className="mr-2 h-4 w-4" />
                        )}
                        Join Group
                      </button>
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
