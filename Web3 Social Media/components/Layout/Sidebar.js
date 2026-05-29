import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAccount } from "wagmi";
import {
  FaHome,
  FaUser,
  FaUsers,
  FaComments,
  FaCog,
  FaChartBar,
  FaSignOutAlt,
  FaUserCircle,
  FaHeart,
  FaBookmark,
  FaTimes,
  FaGem,
  FaStar,
  FaVideo,
  FaRobot,
} from "react-icons/fa";
import { HiOutlineX, HiSparkles } from "react-icons/hi";
import { FaCartShopping } from "react-icons/fa6";

const Sidebar = ({ sidebarOpen, setSidebarOpen, userProfile, isConnected }) => {
  const router = useRouter();
  const { address } = useAccount();

  const mainNavigation = [
    { name: "Home", href: "/", icon: FaHome, current: router.pathname === "/" },
    {
      name: "Profile",
      href: `/profile/${address}`,
      icon: FaUser,
      current: router.pathname.includes("/profile"),
    },
    {
      name: "Users",
      href: "/users",
      icon: FaUsers,
      current: router.pathname === "/users",
    },
    {
      name: "Groups",
      href: "/groups",
      icon: FaUsers,
      current: router.pathname === "/groups",
    },
    {
      name: "Messages",
      href: "/messages",
      icon: FaComments,
      current: router.pathname === "/messages",
    },
  ];

  const secondaryNavigation = [
    {
      name: "Promotional",
      href: "/promotional",
      icon: FaCartShopping,
      current: router.pathname === "/promotional",
    },
    {
      name: "Live",
      href: "/live",
      icon: FaVideo,
      current: router.pathname === "/live",
    },
    {
      name: "AI Chat",
      href: "/ai-chat",
      icon: FaRobot,
      current: router.pathname === "/ai-chat",
    },
  ];

  // Admin navigation (only show if user is contract owner)
  const adminNavigation = [
    {
      name: "Admin Panel",
      href: "/admin",
      icon: FaChartBar,
      current: router.pathname === "/admin",
    },
  ];

  const handleLinkClick = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white/95 backdrop-blur-xl border-r border-white/20 shadow-2xl pt-20 pb-4 overflow-y-auto
        transform transition-all duration-300 ease-out lg:translate-x-0 lg:static lg:inset-0 lg:pt-24
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="px-3 sm:px-4">
          {/* Close button for mobile */}
          <div className="lg:hidden flex justify-end mb-4">
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/80 transition-all duration-200"
            >
              <HiOutlineX className="h-6 w-6" />
            </button>
          </div>

          {/* User Profile Section */}
          {isConnected && userProfile?.exists && (
            <div className="mb-8">
              <Link
                href={`/profile/${address}`}
                onClick={handleLinkClick}
                className="block p-4 rounded-2xl bg-gradient-to-br from-white/80 to-gray-50/80 border border-white/40 hover:shadow-lg transition-all duration-300 group backdrop-blur-sm"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 relative">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                      <span className="text-white text-base font-bold">
                        {userProfile.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {userProfile.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {address?.slice(0, 6)}...{address?.slice(-4)}
                    </p>
                    <div className="flex items-center mt-1">
                      <HiSparkles className="h-3 w-3 text-yellow-500 mr-1" />
                      <span className="text-xs text-yellow-600 font-medium">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </Link>

              {/* User Stats */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Link href={`/profile/${address}`} onClick={handleLinkClick}>
                  <div className="group cursor-pointer bg-white/60 backdrop-blur-sm border border-white/40 hover:bg-white/80 hover:shadow-md rounded-xl p-3 transition-all duration-200 text-center">
                    <p className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {userProfile.postCount || 0}
                    </p>
                    <p className="text-xs text-gray-500 font-medium">Posts</p>
                  </div>
                </Link>
                <Link href={`/profile/${address}`} onClick={handleLinkClick}>
                  <div className="group cursor-pointer bg-white/60 backdrop-blur-sm border border-white/40 hover:bg-white/80 hover:shadow-md rounded-xl p-3 transition-all duration-200 text-center">
                    <p className="text-lg font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                      {userProfile.followerCount || 0}
                    </p>
                    <p className="text-xs text-gray-500 font-medium">
                      Followers
                    </p>
                  </div>
                </Link>
                <Link href={`/profile/${address}`} onClick={handleLinkClick}>
                  <div className="group cursor-pointer bg-white/60 backdrop-blur-sm border border-white/40 hover:bg-white/80 hover:shadow-md rounded-xl p-3 transition-all duration-200 text-center">
                    <p className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {userProfile.followingCount || 0}
                    </p>
                    <p className="text-xs text-gray-500 font-medium">
                      Following
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          )}

          {/* Main Navigation */}
          {isConnected && userProfile?.exists && (
            <nav className="space-y-6">
              <div>
                <div className="flex items-center px-3 mb-3">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Main
                  </h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent ml-3"></div>
                </div>
                <div className="space-y-1">
                  {mainNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={handleLinkClick}
                        className={`
                          group flex items-center px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 relative overflow-hidden
                          ${
                            item.current
                              ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg transform scale-105"
                              : "text-gray-700 hover:bg-white/80 hover:shadow-md hover:text-gray-900"
                          }
                        `}
                      >
                        {item.current && (
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-10"></div>
                        )}
                        <Icon
                          className={`
                            flex-shrink-0 mr-3 h-5 w-5 transition-all duration-200
                            ${
                              item.current
                                ? "text-white"
                                : "text-gray-400 group-hover:text-gray-600"
                            }
                          `}
                        />
                        <span className="truncate relative z-10">
                          {item.name}
                        </span>
                        {item.current && (
                          <div className="ml-auto">
                            <FaStar className="h-3 w-3 text-yellow-300" />
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Secondary Navigation */}
              <div>
                <div className="flex items-center px-3 mb-3">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    More
                  </h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent ml-3"></div>
                </div>
                <div className="space-y-1">
                  {secondaryNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={handleLinkClick}
                        className={`
                          group flex items-center px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 relative overflow-hidden
                          ${
                            item.current
                              ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg transform scale-105"
                              : "text-gray-700 hover:bg-white/80 hover:shadow-md hover:text-gray-900"
                          }
                        `}
                      >
                        {item.current && (
                          <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-rose-600 opacity-10"></div>
                        )}
                        <Icon
                          className={`
                            flex-shrink-0 mr-3 h-5 w-5 transition-all duration-200
                            ${
                              item.current
                                ? "text-white"
                                : "text-gray-400 group-hover:text-gray-600"
                            }
                          `}
                        />
                        <span className="truncate relative z-10">
                          {item.name}
                        </span>
                        {item.current && (
                          <div className="ml-auto">
                            <FaGem className="h-3 w-3 text-pink-200" />
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Admin Navigation - Only show for contract owner */}
              <div>
                <div className="flex items-center px-3 mb-3">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Admin
                  </h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent ml-3"></div>
                </div>
                <div className="space-y-1">
                  {adminNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={handleLinkClick}
                        className={`
                          group flex items-center px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 relative overflow-hidden
                          ${
                            item.current
                              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg transform scale-105"
                              : "text-gray-700 hover:bg-white/80 hover:shadow-md hover:text-gray-900"
                          }
                        `}
                      >
                        {item.current && (
                          <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-600 opacity-10"></div>
                        )}
                        <Icon
                          className={`
                            flex-shrink-0 mr-3 h-5 w-5 transition-all duration-200
                            ${
                              item.current
                                ? "text-white"
                                : "text-gray-400 group-hover:text-gray-600"
                            }
                          `}
                        />
                        <span className="truncate relative z-10">
                          {item.name}
                        </span>
                        {item.current && (
                          <div className="ml-auto">
                            <FaGem className="h-3 w-3 text-emerald-200" />
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>
          )}

          {/* Connect Wallet Prompt */}
          {!isConnected && (
            <div className="text-center py-12">
              <div className="bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-sm border border-white/40 rounded-3xl p-8 shadow-lg">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <FaUserCircle className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">
                  Connect Wallet
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Connect your wallet to access all the amazing social features
                  and start building your network
                </p>
              </div>
            </div>
          )}

          {/* Setup Profile Prompt */}
          {isConnected && !userProfile?.exists && (
            <div className="text-center py-12 h-screen">
              <div className="bg-gradient-to-br from-white/80 to-blue-50/80 backdrop-blur-sm border border-white/40 rounded-3xl p-8 shadow-lg">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <FaUser className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">
                  Setup Profile
                </h3>
                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                  Create your profile to start using the platform and connect
                  with others
                </p>
                <Link
                  href="/profile/setup"
                  onClick={handleLinkClick}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <FaUser className="mr-2 h-4 w-4" />
                  Create Profile
                </Link>
              </div>
            </div>
          )}

          {/* Bottom spacing for mobile */}
          <div className="h-20 lg:hidden"></div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
