import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  FaBars,
  FaSearch,
  FaBell,
  FaUsers,
  FaComments,
  FaHome,
  FaUserPlus,
  FaTimes,
} from "react-icons/fa";
import { HiOutlineX } from "react-icons/hi";

const Header = ({ sidebarOpen, setSidebarOpen, userProfile, isConnected }) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setShowMobileSearch(false);
    }
  };

  const navItems = [
    { href: "/", icon: FaHome, label: "Home", active: router.pathname === "/" },
    {
      href: "/users",
      icon: FaUsers,
      label: "Users",
      active: router.pathname === "/users",
    },
    {
      href: "/groups",
      icon: FaUsers,
      label: "Groups",
      active: router.pathname === "/groups",
    },
    {
      href: "/messages",
      icon: FaComments,
      label: "Messages",
      active: router.pathname === "/messages",
    },
  ];

  return (
    <>
      <header className="bg-white/90 backdrop-blur-lg shadow-lg border-b border-white/20 fixed w-full z-50 top-0 transition-all duration-300">
        <div className="px-3 sm:px-4 lg:px-6 xl:px-8">
          <div className="flex justify-between items-center h-16 lg:h-20">
            {/* Left section - Mobile menu button + Logo */}
            <div className="flex items-center min-w-0">
              <button
                type="button"
                className="lg:hidden p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? (
                  <HiOutlineX className="h-6 w-6" />
                ) : (
                  <FaBars className="h-6 w-6" />
                )}
              </button>

              <Link
                href="/"
                className="flex items-center ml-2 sm:ml-4 lg:ml-0 min-w-0"
              >
                <div className="flex items-center">
                  <div className="h-10 w-10 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-200">
                    <span className="text-white font-bold text-lg">S</span>
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <span className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      SocialDApp
                    </span>
                    <div className="h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mt-0.5"></div>
                  </div>
                </div>
              </Link>
            </div>

            {/* Center section - Search bar (hidden on mobile) */}
            <div className="hidden md:block flex-1 max-w-2xl mx-4 lg:mx-8">
              <div className="relative group">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search users, posts, groups..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
                    className="w-full pl-12 pr-6 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50/80 backdrop-blur-sm hover:bg-gray-100/80 transition-all duration-200 text-gray-900 placeholder-gray-500"
                  />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none"></div>
                </div>
              </div>
            </div>

            {/* Right section - Navigation + Connect Button */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              {/* Mobile Search Button */}
              <button
                onClick={() => setShowMobileSearch(true)}
                className="md:hidden p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100/80 rounded-xl transition-all duration-200"
              >
                <FaSearch className="h-5 w-5" />
              </button>

              {/* Desktop Navigation */}
              {isConnected && userProfile?.exists && (
                <nav className="hidden lg:flex items-center space-x-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`relative p-3 rounded-2xl transition-all duration-200 group ${
                          item.active
                            ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                            : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {item.label}
                        </span>
                      </Link>
                    );
                  })}
                </nav>
              )}

              {/* Notifications */}
              {isConnected && userProfile?.exists && (
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 rounded-2xl transition-all duration-200 group"
                  >
                    <FaBell className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 h-3 w-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-full animate-pulse"></span>
                    <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Notifications
                    </span>
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden z-50 transform animate-in slide-in-from-top-2 duration-200">
                      <div className="px-6 py-4 border-b border-gray-100/80 bg-gradient-to-r from-blue-50 to-purple-50">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Notifications
                        </h3>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        <div className="px-6 py-8 text-center">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaBell className="h-6 w-6 text-gray-400" />
                          </div>
                          <p className="text-sm text-gray-500">
                            No new notifications
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            We'll notify you when something happens
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Profile Setup Button */}
              {isConnected && !userProfile?.exists && (
                <Link
                  href="/profile/setup"
                  className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2.5 rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <FaUserPlus className="h-4 w-4" />
                  <span className="hidden sm:inline font-medium">
                    Setup Profile
                  </span>
                </Link>
              )}

              {/* Connect Wallet Button */}
              <div className="[&>div]:rounded-2xl [&>div]:shadow-lg [&>div]:border-0 [&>div]:bg-gradient-to-r [&>div]:from-indigo-600 [&>div]:to-purple-600 [&>div]:hover:from-indigo-700 [&>div]:hover:to-purple-700 [&>div]:transition-all [&>div]:duration-200">
                <ConnectButton />
              </div>
            </div>
          </div>
        </div>

        {/* Click outside to close notifications */}
        {showNotifications && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowNotifications(false)}
          />
        )}
      </header>

      {/* Mobile Search Overlay */}
      {showMobileSearch && (
        <div className="fixed inset-0 z-60 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowMobileSearch(false)}
          />
          <div className="absolute top-0 left-0 right-0 bg-white/95 backdrop-blur-lg p-4 shadow-2xl">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowMobileSearch(false)}
                className="p-2 text-gray-500 hover:text-gray-700 rounded-xl"
              >
                <FaTimes className="h-5 w-5" />
              </button>
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search users, posts, groups..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
                    className="w-full pl-12 pr-6 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50/80 text-gray-900 placeholder-gray-500"
                    autoFocus
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
