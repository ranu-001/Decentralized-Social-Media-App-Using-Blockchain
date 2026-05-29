import { useState } from "react";
import {
  FaBitcoin,
  FaEthereum,
  FaRocket,
  FaFire,
  FaStar,
  FaClock,
  FaGift,
  FaCoins,
  FaChartLine,
  FaGem,
  FaArrowRight,
  FaCalendarAlt,
  FaUsers,
  FaCheckCircle,
} from "react-icons/fa";
import { FaShield } from "react-icons/fa6";

const CryptoPromotional = () => {
  const [activeTab, setActiveTab] = useState("all");

  // Dummy crypto promotional data
  const promotions = [
    {
      id: 1,
      type: "staking",
      title: "High Yield ETH Staking",
      description:
        "Earn up to 12% APY on your Ethereum holdings with our secure staking platform",
      apy: "12%",
      minAmount: "0.1 ETH",
      duration: "Flexible",
      featured: true,
      urgent: false,
      icon: FaEthereum,
      gradient: "from-blue-500 to-purple-600",
      bgGradient: "from-blue-50 to-purple-50",
      participants: "2,847",
      timeLeft: "5 days",
      tags: ["Popular", "High APY"],
    },
    {
      id: 2,
      type: "trading",
      title: "Zero Fee Bitcoin Trading",
      description:
        "Trade Bitcoin with zero fees for the next 30 days. Limited time offer!",
      discount: "100%",
      originalFee: "0.25%",
      newFee: "0%",
      featured: false,
      urgent: true,
      icon: FaBitcoin,
      gradient: "from-orange-500 to-yellow-500",
      bgGradient: "from-orange-50 to-yellow-50",
      participants: "1,234",
      timeLeft: "2 days",
      tags: ["Limited Time", "Zero Fees"],
    },
    {
      id: 3,
      type: "defi",
      title: "DeFi Liquidity Mining",
      description:
        "Provide liquidity and earn governance tokens plus trading fees",
      apy: "25%",
      bonus: "500 TOKENS",
      duration: "90 days",
      featured: true,
      urgent: false,
      icon: FaCoins,
      gradient: "from-green-500 to-emerald-600",
      bgGradient: "from-green-50 to-emerald-50",
      participants: "892",
      timeLeft: "10 days",
      tags: ["DeFi", "Bonus Tokens"],
    },
    {
      id: 4,
      type: "nft",
      title: "Exclusive NFT Launch",
      description:
        "Get early access to our premium NFT collection with special pricing",
      discount: "40%",
      originalPrice: "1 ETH",
      salePrice: "0.6 ETH",
      featured: false,
      urgent: true,
      icon: FaGem,
      gradient: "from-pink-500 to-rose-600",
      bgGradient: "from-pink-50 to-rose-50",
      participants: "445",
      timeLeft: "1 day",
      tags: ["Exclusive", "Early Access"],
    },
    {
      id: 5,
      type: "lending",
      title: "Crypto Lending Platform",
      description:
        "Lend your crypto assets and earn passive income with competitive rates",
      apy: "8.5%",
      minAmount: "100 USDT",
      duration: "30 days",
      featured: false,
      urgent: false,
      icon: FaChartLine,
      gradient: "from-indigo-500 to-blue-600",
      bgGradient: "from-indigo-50 to-blue-50",
      participants: "1,567",
      timeLeft: "15 days",
      tags: ["Stable Returns", "USDT"],
    },
    {
      id: 6,
      type: "futures",
      title: "Futures Trading Bonus",
      description:
        "Get 20% bonus on your first futures trade. Perfect for experienced traders",
      bonus: "20%",
      maxBonus: "$500",
      minTrade: "$100",
      featured: false,
      urgent: true,
      icon: FaRocket,
      gradient: "from-purple-500 to-indigo-600",
      bgGradient: "from-purple-50 to-indigo-50",
      participants: "756",
      timeLeft: "3 days",
      tags: ["Advanced", "Bonus"],
    },
  ];

  const tabs = [
    { id: "all", label: "All Offers", count: promotions.length },
    {
      id: "staking",
      label: "Staking",
      count: promotions.filter((p) => p.type === "staking").length,
    },
    {
      id: "trading",
      label: "Trading",
      count: promotions.filter((p) => p.type === "trading").length,
    },
    {
      id: "defi",
      label: "DeFi",
      count: promotions.filter((p) => p.type === "defi").length,
    },
    {
      id: "nft",
      label: "NFT",
      count: promotions.filter((p) => p.type === "nft").length,
    },
  ];

  const filteredPromotions =
    activeTab === "all"
      ? promotions
      : promotions.filter((p) => p.type === activeTab);

  const featuredPromotions = promotions.filter((p) => p.featured);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-3xl mb-6 shadow-2xl">
          <FaRocket className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-4">
          Crypto Promotions
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Discover exclusive opportunities to maximize your crypto earnings with
          our limited-time offers
        </p>
      </div>

      {/* Featured Promotions Carousel */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-6">
            <FaFire className="h-6 w-6 text-yellow-300" />
            <h2 className="text-2xl font-bold">Featured Offers</h2>
            <div className="bg-yellow-500 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold">
              Hot
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPromotions.map((promo) => {
              const IconComponent = promo.icon;
              return (
                <div
                  key={promo.id}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-200"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{promo.title}</h3>
                      <p className="text-white/80 text-sm">
                        {promo.participants} participants
                      </p>
                    </div>
                  </div>
                  <p className="text-white/90 mb-4 leading-relaxed">
                    {promo.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold">
                      {promo.apy && `${promo.apy} APY`}
                      {promo.discount && `${promo.discount} OFF`}
                      {promo.bonus && promo.bonus}
                    </div>
                    <button className="bg-white text-blue-600 px-4 py-2 rounded-xl font-semibold hover:bg-blue-50 transition-colors">
                      Join Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/50 to-purple-600/50"></div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 p-2">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-1 rounded-lg text-xs font-bold ${
                  activeTab === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Promotions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPromotions.map((promo) => {
          const IconComponent = promo.icon;
          return (
            <div
              key={promo.id}
              className="group bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border border-white/20 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:scale-105"
            >
              {/* Card Header */}
              <div
                className={`bg-gradient-to-r ${promo.gradient} p-6 text-white relative overflow-hidden`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div className="flex space-x-2">
                      {promo.featured && (
                        <div className="bg-yellow-500 text-yellow-900 px-2 py-1 rounded-lg text-xs font-bold flex items-center space-x-1">
                          <FaStar className="h-3 w-3" />
                          <span>Featured</span>
                        </div>
                      )}
                      {promo.urgent && (
                        <div className="bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 animate-pulse">
                          <FaClock className="h-3 w-3" />
                          <span>Urgent</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{promo.title}</h3>
                  <p className="text-white/90 leading-relaxed">
                    {promo.description}
                  </p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-4">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  {promo.apy && (
                    <div className="text-center p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-200/50">
                      <div className="text-2xl font-bold text-green-600">
                        {promo.apy}
                      </div>
                      <div className="text-sm text-green-700 font-medium">
                        APY
                      </div>
                    </div>
                  )}
                  {promo.discount && (
                    <div className="text-center p-3 bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl border border-red-200/50">
                      <div className="text-2xl font-bold text-red-600">
                        {promo.discount}
                      </div>
                      <div className="text-sm text-red-700 font-medium">
                        Discount
                      </div>
                    </div>
                  )}
                  {promo.bonus && !promo.apy && !promo.discount && (
                    <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl border border-purple-200/50 col-span-2">
                      <div className="text-xl font-bold text-purple-600">
                        {promo.bonus}
                      </div>
                      <div className="text-sm text-purple-700 font-medium">
                        Bonus
                      </div>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-2">
                  {promo.minAmount && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Minimum:</span>
                      <span className="font-semibold text-gray-900">
                        {promo.minAmount}
                      </span>
                    </div>
                  )}
                  {promo.duration && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-semibold text-gray-900">
                        {promo.duration}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Participants:</span>
                    <span className="font-semibold text-gray-900 flex items-center space-x-1">
                      <FaUsers className="h-3 w-3" />
                      <span>{promo.participants}</span>
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Time Left:</span>
                    <span className="font-semibold text-orange-600 flex items-center space-x-1">
                      <FaClock className="h-3 w-3" />
                      <span>{promo.timeLeft}</span>
                    </span>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {promo.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Button */}
                <button
                  className={`w-full flex items-center justify-center space-x-2 py-3 px-6 bg-gradient-to-r ${promo.gradient} text-white font-semibold rounded-2xl hover:shadow-lg transition-all duration-200 transform group-hover:scale-105`}
                >
                  <span>Get Started</span>
                  <FaArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Don't Miss Out!</h2>
          <p className="text-xl text-gray-300 mb-6 leading-relaxed">
            Join thousands of users already earning with our crypto promotions.
            Limited time offers available.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
              View All Offers
            </button>
            <button className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all duration-200">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CryptoPromotional;
