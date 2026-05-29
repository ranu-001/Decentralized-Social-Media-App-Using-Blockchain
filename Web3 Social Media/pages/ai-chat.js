import { useState, useRef, useEffect } from "react";
import {
  FaRobot,
  FaPaperPlane,
  FaUser,
  FaSpinner,
  FaTrash,
  FaBrain,
  FaLightbulb,
  FaRocket,
  FaStar,
  FaCode,
  FaChartLine,
  FaGlobe,
  FaExclamationTriangle,
  FaCog,
  FaKey,
} from "react-icons/fa";
import { FaShield } from "react-icons/fa6";

const AIChatComponent = () => {
  // Core state
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "ai",
      content:
        "Hello! I'm your AI assistant powered by Google Gemini. I'm here to help you with any questions about crypto, technology, or anything else. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);

  // Input and UI state
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // API state
  const [geminiAPI, setGeminiAPI] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);
  const [apiKeyError, setApiKeyError] = useState("");

  // Refs
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize Gemini AI
  const initializeGemini = async (key) => {
    try {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");

      const genAI = new GoogleGenerativeAI(key);
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash", // Updated to use free model
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192, // Increased for free model
        },
      });

      // Test the API with a simple request
      await model.generateContent("Hello");

      setGeminiAPI(model);
      setShowApiKeyInput(false);
      setApiKeyError("");

      return true;
    } catch (error) {
      console.error("Error initializing Gemini:", error);
      setApiKeyError(
        "Invalid API key or network error. Please check your key and try again."
      );
      return false;
    }
  };

  // Initialize on component mount if API key exists
  useEffect(() => {
    if (apiKey && !geminiAPI && !showApiKeyInput) {
      initializeGemini(apiKey);
    }
  }, []);

  // Handle API key submission
  const handleApiKeySubmit = async () => {
    if (!apiKey.trim()) {
      setApiKeyError("Please enter your Google Gemini API key");
      return;
    }

    setIsLoading(true);
    const success = await initializeGemini(apiKey.trim());
    setIsLoading(false);

    if (success) {
      const welcomeMessage = {
        id: Date.now(),
        type: "ai",
        content:
          "Great! I'm now connected to Google Gemini and ready to help you. What would you like to know?",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, welcomeMessage]);
    }
  };

  // Scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Suggested questions for quick start
  const suggestedQuestions = [
    {
      text: "Explain blockchain technology",
      icon: FaCode,
      gradient: "from-blue-500 to-purple-500",
    },
    {
      text: "What are smart contracts?",
      icon: FaBrain,
      gradient: "from-green-500 to-blue-500",
    },
    {
      text: "How does DeFi work?",
      icon: FaChartLine,
      gradient: "from-purple-500 to-pink-500",
    },
    {
      text: "Cryptocurrency investment tips",
      icon: FaRocket,
      gradient: "from-orange-500 to-red-500",
    },
  ];

  // Call Google Gemini API
  const callGeminiAPI = async (message) => {
    if (!geminiAPI) {
      throw new Error("Gemini API not initialized");
    }

    try {
      const result = await geminiAPI.generateContent(message);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini API Error:", error);

      if (
        error.message?.includes("API_KEY") ||
        error.message?.includes("401")
      ) {
        throw new Error(
          "Invalid API key. Please check your Google Gemini API key."
        );
      } else if (error.message?.includes("SAFETY")) {
        throw new Error(
          "Content was blocked for safety reasons. Please try rephrasing your question."
        );
      } else if (
        error.message?.includes("QUOTA") ||
        error.message?.includes("429")
      ) {
        throw new Error(
          "API quota exceeded. Please check your Google Cloud usage."
        );
      } else if (error.message?.includes("BLOCKED")) {
        throw new Error(
          "Request was blocked. Please try a different question."
        );
      } else {
        throw new Error(
          "An error occurred while processing your request. Please try again."
        );
      }
    }
  };

  // Handle sending messages
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !geminiAPI) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: inputMessage.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setIsTyping(true);

    try {
      const aiResponse = await callGeminiAPI(userMessage.content);

      const aiMessage = {
        id: Date.now() + 1,
        type: "ai",
        content: aiResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error calling Gemini API:", error);

      const errorMessage = {
        id: Date.now() + 1,
        type: "ai",
        content: `❌ ${error.message}`,
        timestamp: new Date(),
        isError: true,
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  // Handle keyboard events
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Clear chat history
  const clearChat = () => {
    setMessages([
      {
        id: 1,
        type: "ai",
        content:
          "Chat cleared! I'm here to help you with any new questions you have.",
        timestamp: new Date(),
      },
    ]);
  };

  // Handle suggested question click
  const handleSuggestedQuestion = (question) => {
    setInputMessage(question);
    inputRef.current?.focus();
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Reset API key
  const resetApiKey = () => {
    setShowApiKeyInput(true);
    setGeminiAPI(null);
    setApiKey("");
    setApiKeyError("");
    setMessages([
      {
        id: 1,
        type: "ai",
        content: "Please enter your Google Gemini API key to start chatting.",
        timestamp: new Date(),
      },
    ]);
  };

  // API Key Setup Screen
  if (showApiKeyInput) {
    return (
      <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        {/* Setup Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 p-6 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <FaBrain className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">AI Assistant Setup</h2>
          <p className="text-white/90">
            Connect your Google Gemini API to start chatting
          </p>
        </div>

        {/* Setup Form */}
        <div className="p-8 space-y-6">
          <div>
            <label
              htmlFor="apiKey"
              className="block text-sm font-semibold text-gray-800 mb-3 flex items-center space-x-2"
            >
              <FaKey className="h-4 w-4 text-blue-500" />
              <span>Google Gemini API Key</span>
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleApiKeySubmit()}
              placeholder="Enter your Google Gemini API key"
              className="w-full px-4 py-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-500"
              disabled={isLoading}
            />
            {apiKeyError && (
              <p className="mt-2 text-sm text-red-600 flex items-center space-x-2">
                <FaExclamationTriangle className="h-4 w-4" />
                <span>{apiKeyError}</span>
              </p>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 rounded-2xl p-6">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center space-x-2">
              <FaLightbulb className="h-5 w-5" />
              <span>How to get your API key:</span>
            </h3>
            <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
              <li>
                Visit{" "}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline font-medium"
                >
                  Google AI Studio
                </a>
              </li>
              <li>Sign in with your Google account</li>
              <li>Click "Create API Key" and select your project</li>
              <li>Copy the generated API key and paste it above</li>
            </ol>
          </div>

          {/* Free Model Notice */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200/50 rounded-2xl p-6">
            <div className="flex items-center space-x-2 mb-2">
              <FaStar className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold text-green-900">Free Model</h3>
            </div>
            <p className="text-sm text-green-800">
              Using Gemini 1.5 Flash - Google's fast and efficient free model
              with generous usage limits. Perfect for most conversational AI
              needs.
            </p>
          </div>

          {/* Security Notice */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/50 rounded-2xl p-6">
            <div className="flex items-center space-x-2 mb-2">
              <FaShield className="h-5 w-5 text-amber-600" />
              <h3 className="font-semibold text-amber-900">Security Notice</h3>
            </div>
            <p className="text-sm text-amber-800">
              Your API key is stored locally in your browser and never sent to
              our servers. It's only used to communicate directly with Google's
              Gemini API.
            </p>
          </div>

          {/* Connect Button */}
          <button
            onClick={handleApiKeySubmit}
            disabled={!apiKey.trim() || isLoading}
            className="w-full flex items-center justify-center space-x-2 py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
          >
            {isLoading ? (
              <>
                <FaSpinner className="animate-spin h-5 w-5" />
                <span>Connecting...</span>
              </>
            ) : (
              <>
                <FaRocket className="h-5 w-5" />
                <span>Start Chatting</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // Main Chat Interface
  return (
    <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <FaBrain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">AI Assistant</h2>
              <p className="text-white/90 flex items-center space-x-2">
                <span>Powered by Google Gemini</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm">Connected</span>
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="hidden sm:flex items-center space-x-2 text-sm bg-white/20 rounded-xl px-3 py-2">
              <FaStar className="h-4 w-4 text-yellow-300" />
              <span>Gemini Flash</span>
            </div>
            <button
              onClick={resetApiKey}
              className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition-colors"
              title="Change API key"
            >
              <FaCog className="h-4 w-4" />
            </button>
            <button
              onClick={clearChat}
              className="p-2 bg-white/20 rounded-xl hover:bg-white/30 transition-colors"
              title="Clear chat"
            >
              <FaTrash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Suggested Questions */}
      {messages.length <= 2 && (
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <FaLightbulb className="h-5 w-5 text-yellow-500" />
            <span>Suggested Questions</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suggestedQuestions.map((question, index) => {
              const IconComponent = question.icon;
              return (
                <button
                  key={index}
                  onClick={() => handleSuggestedQuestion(question.text)}
                  disabled={isLoading}
                  className={`p-4 bg-gradient-to-r ${question.gradient} text-white rounded-2xl hover:shadow-lg transition-all duration-200 transform hover:scale-105 text-left disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
                >
                  <div className="flex items-center space-x-3">
                    <IconComponent className="h-5 w-5" />
                    <span className="font-medium">{question.text}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50/50 to-white/50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.type === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-6 py-4 rounded-3xl shadow-lg backdrop-blur-sm transition-all duration-200 hover:shadow-xl ${
                message.type === "user"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  : message.isError
                  ? "bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200"
                  : "bg-white/80 text-gray-900 border border-white/40"
              }`}
            >
              <div className="flex items-center space-x-2 mb-2">
                {message.type === "ai" ? (
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      message.isError
                        ? "bg-red-500"
                        : "bg-gradient-to-r from-blue-500 to-purple-500"
                    }`}
                  >
                    {message.isError ? (
                      <FaExclamationTriangle className="h-3 w-3 text-white" />
                    ) : (
                      <FaRobot className="h-3 w-3 text-white" />
                    )}
                  </div>
                ) : (
                  <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                    <FaUser className="h-3 w-3 text-white" />
                  </div>
                )}
                <span
                  className={`text-xs font-medium ${
                    message.type === "user"
                      ? "text-blue-100"
                      : message.isError
                      ? "text-red-600"
                      : "text-gray-500"
                  }`}
                >
                  {message.type === "ai" ? "Gemini AI" : "You"}
                </span>
                <span
                  className={`text-xs ${
                    message.type === "user"
                      ? "text-blue-100"
                      : message.isError
                      ? "text-red-500"
                      : "text-gray-400"
                  }`}
                >
                  {formatTime(message.timestamp)}
                </span>
              </div>
              <p className="leading-relaxed whitespace-pre-wrap">
                {message.content}
              </p>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white/80 backdrop-blur-sm border border-white/40 px-6 py-4 rounded-3xl shadow-lg">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <FaRobot className="h-3 w-3 text-white" />
                </div>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
                <span className="text-sm text-gray-500">
                  Gemini is thinking...
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-gradient-to-r from-white/80 to-gray-50/80 backdrop-blur-sm border-t border-gray-100">
        <div className="flex space-x-4 items-end">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask me anything about crypto, technology, or any topic you're curious about..."
              className="w-full px-6 py-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 resize-none text-gray-900 placeholder-gray-500"
              rows={1}
              style={{ minHeight: "56px", maxHeight: "120px" }}
              disabled={isLoading}
            />
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>Press Enter to send, Shift+Enter for new line</span>
              <span>{inputMessage.length}/8000</span>
            </div>
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
          >
            {isLoading ? (
              <FaSpinner className="animate-spin h-5 w-5" />
            ) : (
              <FaPaperPlane className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-3 bg-gray-50/80 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center space-x-2">
          <FaGlobe className="h-3 w-3" />
          <span>
            Powered by Google Gemini 1.5 Flash (Free) • Your API key is stored
            locally and secure
          </span>
        </p>
      </div>
    </div>
  );
};

export default AIChatComponent;
