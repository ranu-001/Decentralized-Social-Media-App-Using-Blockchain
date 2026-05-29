import { useState, useEffect } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import Link from "next/link";
import {
  FaUsers,
  FaPlus,
  FaSearch,
  FaUserPlus,
  FaCrown,
  FaGlobe,
  FaRocket,
  FaStar,
  FaHeart,
  FaCheck,
  FaCompass,
  FaUserCircle,
  FaCalendarAlt,
  FaSpinner,
} from "react-icons/fa";
import { FaShield } from "react-icons/fa6";

import { contractService } from "../lib/contract";
import { useUserProfile } from "../contexts/UserProfileContext";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import CreateGroupModal from "../components/Groups/CreateGroupModal";
import toast from "react-hot-toast";

export default function Groups() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile } = useUserProfile();

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [membershipStates, setMembershipStates] = useState({});
  const [joinLoading, setJoinLoading] = useState({});
  const [isOwner, setIsOwner] = useState(false);

  // Check if user is contract owner
  useEffect(() => {
    const checkOwnership = async () => {
      if (publicClient && address) {
        try {
          const owner = await contractService.getContractOwner(publicClient);
          setIsOwner(owner && owner.toLowerCase() === address.toLowerCase());
        } catch (error) {
          console.error("Error checking ownership:", error);
          setIsOwner(false);
        }
      }
    };

    checkOwnership();
  }, [publicClient, address]);

  // Fetch groups
  const fetchGroups = async () => {
    if (!publicClient) return;

    setLoading(true);
    try {
      const groupIds = await contractService.getAllGroupIds(publicClient);

      const groupsData = await Promise.all(
        groupIds.map(async (groupId) => {
          try {
            const details = await contractService.getGroupDetails(
              publicClient,
              groupId
            );
            return { id: groupId, ...details };
          } catch (error) {
            console.error(`Error fetching group ${groupId}:`, error);
            return null;
          }
        })
      );

      const validGroups = groupsData.filter((group) => group !== null);
      setGroups(validGroups);

      // Check membership status for each group
      if (address && validGroups.length > 0) {
        const membershipChecks = {};
        for (const group of validGroups) {
          const isMember = group.members.some(
            (member) => member.toLowerCase() === address.toLowerCase()
          );
          membershipChecks[group.id] = isMember;
        }
        setMembershipStates(membershipChecks);
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
      toast.error("Failed to load groups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [publicClient, address]);

  const handleJoinGroup = async (groupId) => {
    if (!walletClient || !address) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!userProfile?.exists) {
      toast.error("Please create your profile first");
      return;
    }

    setJoinLoading((prev) => ({ ...prev, [groupId]: true }));

    try {
      const result = await contractService.joinGroup(walletClient, groupId);

      if (result.success) {
        setMembershipStates((prev) => ({
          ...prev,
          [groupId]: true,
        }));

        // Update group member count
        setGroups((prev) =>
          prev.map((group) => {
            if (group.id === groupId) {
              return {
                ...group,
                memberCount: group.memberCount + 1,
                members: [...group.members, address],
              };
            }
            return group;
          })
        );

        toast.success("Successfully joined the group!");
      }
    } catch (error) {
      console.error("Error joining group:", error);
    } finally {
      setJoinLoading((prev) => ({ ...prev, [groupId]: false }));
    }
  };

  const handleGroupCreated = () => {
    setShowCreateModal(false);
    fetchGroups(); // Refresh groups list
  };

  // const filteredGroups = groups.filter(
  //   (group) =>
  //     group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     group.description.toLowerCase().includes(searchTerm.toLowerCase())
  // );
  const filteredGroups = groups.filter(
    (group) =>
      group.name?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
      "" ||
      group.description?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
      ""
  );

  return (
    <>
      <Head>
        <title>Groups - SocialDApp</title>
        <meta
          name="description"
          content="Join and create groups on SocialDApp"
        />
      </Head>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Enhanced Header */}
        <div className="relative bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 rounded-3xl p-8 shadow-lg border border-white/20 overflow-hidden">
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="mb-6 lg:mb-0">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 via-blue-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-lg">
                    <FaCompass className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      Community Groups
                    </h1>
                    <p className="text-lg text-gray-600 mt-1">
                      Join {groups.length || "amazing"} communities and connect
                      with like-minded people
                    </p>
                  </div>
                </div>

                {/* Stats Bar */}
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <FaUsers className="h-4 w-4 text-green-500" />
                    <span>{groups.length} Active Groups</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaGlobe className="h-4 w-4 text-blue-500" />
                    <span>Decentralized</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaHeart className="h-4 w-4 text-red-500" />
                    <span>Community Driven</span>
                  </div>
                </div>
              </div>

              {/* Create Group Button - Only for contract owner */}
              {isOwner && isConnected && userProfile?.exists && (
                <div className="flex flex-col items-end">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-2xl hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    <FaPlus className="mr-2 h-5 w-5" />
                    Create Group
                  </button>
                  <div className="flex items-center space-x-2 mt-2 text-xs text-gray-600">
                    <FaShield className="h-3 w-3 text-yellow-500" />
                    <span>Admin Privileges</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 via-blue-400/10 to-purple-400/10"></div>
        </div>

        {/* Enhanced Search Bar */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 p-6">
          <div className="relative group">
            <FaSearch className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-focus-within:text-green-500 transition-colors" />
            <input
              type="text"
              placeholder="Search groups by name, description, or discover new communities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-6 py-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all duration-200 text-gray-900 placeholder-gray-500 text-lg"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-green-500/5 to-blue-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none"></div>
          </div>

          {searchTerm && (
            <div className="mt-3 flex items-center text-sm text-gray-600">
              <FaSearch className="h-3 w-3 mr-2" />
              <span>
                Showing {filteredGroups.length} results for "{searchTerm}"
              </span>
            </div>
          )}
        </div>

        {/* Groups Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-500 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
              <LoadingSpinner size="lg" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Loading Groups
            </h3>
            <p className="text-gray-600">
              Discovering amazing communities for you...
            </p>
          </div>
        ) : (
          <>
            {filteredGroups.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredGroups.map((group) => {
                  const isMember = membershipStates[group.id];
                  const isJoinLoading = joinLoading[group.id];
                  const isCreator =
                    address &&
                    group.creator.toLowerCase() === address.toLowerCase();

                  return (
                    <div
                      key={group.id}
                      className="group bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 overflow-hidden transition-all duration-300 hover:shadow-xl hover:bg-white/90 hover:scale-105"
                    >
                      {/* Enhanced Group Header */}
                      <div className="relative bg-gradient-to-br from-green-500 via-blue-500 to-purple-600 p-6 text-white overflow-hidden">
                        <div className="relative z-10">
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="text-xl font-bold truncate pr-2 leading-tight">
                              {group.name}
                            </h3>
                            {isCreator && (
                              <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-yellow-500 rounded-2xl flex items-center justify-center shadow-lg">
                                  <FaCrown className="h-4 w-4 text-white" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-4 opacity-90">
                              <div className="flex items-center space-x-1">
                                <FaUsers className="h-3 w-3" />
                                <span>{group.memberCount} members</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <FaStar className="h-3 w-3" />
                                <span>#{group.id}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Background pattern */}
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-20"></div>
                      </div>

                      {/* Enhanced Group Content */}
                      <div className="p-6 space-y-4">
                        <p className="text-gray-700 text-sm leading-relaxed line-clamp-3 min-h-[4.5rem]">
                          {group.description}
                        </p>

                        {/* Creator Info */}
                        <div className="flex items-center space-x-2 p-3 bg-gradient-to-r from-gray-50 to-gray-100/80 rounded-xl border border-gray-200/50">
                          <div className="w-6 h-6 bg-gradient-to-br from-gray-400 to-gray-500 rounded-lg flex items-center justify-center">
                            <FaUserCircle className="h-3 w-3 text-white" />
                          </div>
                          <span className="text-xs text-gray-600">
                            Created by:
                          </span>
                          <Link
                            href={`/profile/${group.creator}`}
                            className="text-xs text-blue-600 hover:text-blue-800 font-semibold font-mono bg-blue-50 px-2 py-1 rounded-lg hover:bg-blue-100 transition-colors"
                          >
                            {group.creator.slice(0, 6)}...
                            {group.creator.slice(-4)}
                          </Link>
                        </div>

                        {/* Enhanced Action Buttons */}
                        <div className="space-y-3">
                          <Link
                            href={`/groups/${group.id}`}
                            className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-gray-100 to-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 hover:from-gray-200 hover:to-gray-100 hover:text-gray-900 transition-all duration-200 group"
                          >
                            <FaUsers className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                            Explore Group
                          </Link>

                          {!isMember &&
                            !isCreator &&
                            isConnected &&
                            userProfile?.exists && (
                              <button
                                onClick={() => handleJoinGroup(group.id)}
                                disabled={isJoinLoading}
                                className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-2xl hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100 disabled:opacity-50"
                              >
                                {isJoinLoading ? (
                                  <FaSpinner className="animate-spin h-4 w-4 mr-2" />
                                ) : (
                                  <FaUserPlus className="mr-2 h-4 w-4" />
                                )}
                                Join Community
                              </button>
                            )}

                          {isMember && (
                            <div className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200 rounded-2xl text-sm font-semibold text-green-800">
                              <FaCheck className="mr-2 h-4 w-4" />
                              Active Member
                            </div>
                          )}

                          {isCreator && (
                            <div className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-yellow-100 to-orange-100 border border-yellow-200 rounded-2xl text-sm font-semibold text-yellow-800">
                              <FaCrown className="mr-2 h-4 w-4" />
                              Group Creator
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 shadow-lg border border-gray-100 max-w-2xl mx-auto">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <FaUsers className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {searchTerm
                      ? "No groups match your search"
                      : "No groups yet"}
                  </h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    {searchTerm
                      ? "Try different keywords or browse all available communities"
                      : "Be the pioneer and create the first community group!"}
                  </p>

                  {searchTerm ? (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
                    >
                      Clear Search
                    </button>
                  ) : (
                    isOwner &&
                    isConnected &&
                    userProfile?.exists && (
                      <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-2xl hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        <FaRocket className="mr-2 h-5 w-5" />
                        Create First Group
                      </button>
                    )
                  )}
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
                <FaUsers className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-blue-900 mb-3">
                Connect to Join Communities
              </h3>
              <p className="text-blue-700 leading-relaxed max-w-md mx-auto mb-6">
                Connect your wallet to join groups, participate in discussions,
                and become part of amazing communities
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-blue-600">
                <div className="flex items-center space-x-2">
                  <FaGlobe className="h-4 w-4" />
                  <span>Decentralized</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaHeart className="h-4 w-4" />
                  <span>Community Driven</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaShield className="h-4 w-4" />
                  <span>Secure</span>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10"></div>
          </div>
        )}

        {/* Enhanced Profile Setup Prompt */}
        {isConnected && !userProfile?.exists && (
          <div className="relative bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 border border-yellow-200/50 rounded-3xl p-8 shadow-lg overflow-hidden">
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <FaUserCircle className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-yellow-900 mb-3">
                Complete Your Profile
              </h3>
              <p className="text-yellow-800 leading-relaxed max-w-md mx-auto mb-8">
                Create your profile to join groups, connect with communities,
                and start building relationships
              </p>
              <Link
                href="/profile/setup"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-semibold rounded-2xl hover:from-yellow-700 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <FaRocket className="mr-2 h-5 w-5" />
                Setup Profile
              </Link>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-orange-400/10"></div>
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <CreateGroupModal
          onClose={() => setShowCreateModal(false)}
          onGroupCreated={handleGroupCreated}
        />
      )}
    </>
  );
}
