import { useState } from "react";
import { useWalletClient } from "wagmi";
import {
  FaTimes,
  FaSpinner,
  FaUsers,
  FaLock,
  FaInfoCircle,
  FaStar,
  FaRocket,
  FaCheck,
} from "react-icons/fa";
import { contractService } from "../../lib/contract";
import { LIMITS } from "../../lib/constants";
import toast from "react-hot-toast";

const CreateGroupModal = ({ onClose, onGroupCreated }) => {
  const { data: walletClient } = useWalletClient();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [isCreating, setIsCreating] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Group name is required");
      return false;
    }

    if (formData.name.length > LIMITS.maxGroupName) {
      toast.error(
        `Group name must be less than ${LIMITS.maxGroupName} characters`
      );
      return false;
    }

    if (!formData.description.trim()) {
      toast.error("Group description is required");
      return false;
    }

    if (formData.description.length > 500) {
      toast.error("Description must be less than 500 characters");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (!walletClient) {
      toast.error("Please connect your wallet");
      return;
    }

    setIsCreating(true);

    try {
      const result = await contractService.createGroup(
        walletClient,
        formData.name.trim(),
        formData.description.trim()
      );

      if (result.success) {
        toast.success("Group created successfully!");
        onGroupCreated();
      }
    } catch (error) {
      console.error("Error creating group:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const isFormValid = formData.name.trim() && formData.description.trim();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Enhanced background overlay */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-all duration-300"
          onClick={onClose}
        />

        {/* Modal with enhanced design */}
        <div className="inline-block align-bottom bg-white/95 backdrop-blur-xl rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full border border-white/20 animate-in slide-in-from-bottom-4 duration-300">
          {/* Enhanced Header */}
          <div className="relative bg-gradient-to-br from-blue-50 to-purple-50 px-6 pt-6 pb-4 border-b border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="h-14 w-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <FaUsers className="h-7 w-7 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <FaStar className="h-3 w-3 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    Create New Group
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Build your community on the blockchain
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-xl transition-all duration-200"
              >
                <FaTimes className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="px-6 py-6">
            <div onSubmit={handleSubmit} className="space-y-6">
              {/* Group Name */}
              <div className="space-y-3">
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Group Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    maxLength={LIMITS.maxGroupName}
                    placeholder="Enter a catchy group name"
                    className="w-full px-4 py-4 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-gray-900"
                    disabled={isCreating}
                  />
                  <div className="absolute top-4 right-4 text-xs text-gray-400 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-lg border">
                    {formData.name.length}/{LIMITS.maxGroupName}
                  </div>
                </div>
                <p className="text-xs text-gray-500 flex items-center space-x-1">
                  <FaInfoCircle className="h-3 w-3" />
                  <span>
                    Choose a unique, descriptive name that represents your
                    community
                  </span>
                </p>
              </div>

              {/* Group Description */}
              <div className="space-y-3">
                <label
                  htmlFor="description"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Description *
                </label>
                <div className="relative">
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={5}
                    maxLength={500}
                    placeholder="Describe your group's purpose, goals, and what members can expect. Be specific about the topics you'll discuss and community guidelines..."
                    className="w-full px-4 py-4 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all duration-200 text-gray-900"
                    disabled={isCreating}
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-gray-400 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-lg border">
                    {formData.description.length}/500
                  </div>
                </div>
                <p className="text-xs text-gray-500 flex items-center space-x-1">
                  <FaInfoCircle className="h-3 w-3" />
                  <span>
                    Help potential members understand what your group is about
                  </span>
                </p>
              </div>

              {/* Enhanced Guidelines Section */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/50 rounded-2xl p-6 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <FaLock className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-blue-900">
                      Group Creation Guidelines
                    </h4>
                    <p className="text-sm text-blue-700">
                      Important information about your new group
                    </p>
                  </div>
                </div>

                <div className="grid gap-3">
                  <div className="flex items-start space-x-3 p-3 bg-white/60 backdrop-blur-sm rounded-xl border border-white/40">
                    <FaCheck className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Automatic Leadership:</span>{" "}
                      You'll become the group creator and first member
                    </p>
                  </div>

                  <div className="flex items-start space-x-3 p-3 bg-white/60 backdrop-blur-sm rounded-xl border border-white/40">
                    <FaLock className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">
                        Blockchain Permanence:
                      </span>{" "}
                      Groups are permanently stored on the blockchain
                    </p>
                  </div>

                  <div className="flex items-start space-x-3 p-3 bg-white/60 backdrop-blur-sm rounded-xl border border-white/40">
                    <FaUsers className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Community Standards:</span>{" "}
                      Maintain respectful and on-topic discussions
                    </p>
                  </div>

                  <div className="flex items-start space-x-3 p-3 bg-white/60 backdrop-blur-sm rounded-xl border border-white/40">
                    <FaStar className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Exclusive Access:</span>{" "}
                      Only verified users can create groups
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Footer */}
          <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-t border-gray-100/80 flex flex-col sm:flex-row sm:justify-end space-y-3 sm:space-y-0 sm:space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isCreating}
              className="w-full sm:w-auto px-6 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-700 font-medium rounded-2xl hover:bg-gray-50/80 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-500/20 disabled:opacity-50 transition-all duration-200"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={isCreating || !isFormValid}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
            >
              {isCreating ? (
                <div className="flex items-center justify-center space-x-2">
                  <FaSpinner className="animate-spin h-4 w-4" />
                  <span>Creating Group...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <FaRocket className="h-4 w-4" />
                  <span>Create Group</span>
                </div>
              )}
            </button>
          </div>

          {/* Progress indicator when creating */}
          {isCreating && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
              <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;
