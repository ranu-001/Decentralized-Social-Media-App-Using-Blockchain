// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title OptimizedSocialMediaDapp
 * @dev A gas-optimized, secure social media smart contract with enhanced features
 * @author Your Name
 */
contract SocialMediaDapp is ReentrancyGuard, Ownable, Pausable {
    
    // ============ CONSTANTS ============
    uint256 private constant MAX_USERNAME_LENGTH = 50;
    uint256 private constant MAX_POST_DESCRIPTION_LENGTH = 1000;
    uint256 private constant MAX_GROUP_NAME_LENGTH = 100;
    uint256 private constant MAX_MESSAGE_LENGTH = 500;
    uint256 private constant MAX_COMMENT_LENGTH = 300;

    // ============ STATE VARIABLES ============
    uint256 public postCounter;
    uint256 public userCounter;
    uint256 public groupCounter;
    
    // Packed struct for gas optimization
    struct Profile {
        address owner;
        string name;
        uint32 timeCreated;
        uint32 id;
        uint32 postCount;
        uint32 followerCount;
        uint32 followingCount;
    }

    struct Post {
        address author;
        string postType;
        string postDescription;
        string postURL;
        uint32 timeCreated;
        uint32 postID;
        uint32 likes;
        bool isDeleted;
    }

    struct Message {
        address sender;
        uint32 timestamp;
        string content;
    }

    struct Group {
        string name;
        string description;
        uint32 groupID;
        uint32 memberCount;
        address creator;
        bool isActive;
    }

    struct UserSummary {
        address owner;
        string name;
        uint32 timeCreated;
        uint32 id;
        uint32 postCount;
        uint32 followerCount;
        uint32 followingCount;
    }

    // ============ MAPPINGS ============
    mapping(address => Profile) public profiles;
    mapping(string => address) private usernameToAddress;
    mapping(address => Post[]) private userPosts;
    mapping(address => address[]) private userFollowers;
    mapping(address => address[]) private userFollowing;
    mapping(address => mapping(address => bool)) private isFollowing;
    mapping(uint256 => Post) private allPostsById;
    mapping(uint256 => string[]) private postComments;
    mapping(uint256 => mapping(address => bool)) private hasLikedPost;
    
    // Group mappings
    mapping(uint256 => Group) public groups;
    mapping(uint256 => address[]) private groupMembers;
    mapping(uint256 => mapping(address => bool)) private isGroupMember;
    mapping(uint256 => mapping(uint256 => string)) private groupMessages;
    mapping(uint256 => uint256) private groupMessageCount;
    
    // Chat mappings
    mapping(bytes32 => Message[]) private chatMessages;
    
    // Active users array for iteration (gas-optimized)
    address[] private activeUsers;
    mapping(address => bool) private isActiveUser;

    // ============ EVENTS ============
    event ProfileCreated(address indexed user, string name, uint256 userId);
    event PostCreated(address indexed author, uint256 indexed postId, string postType);
    event PostLiked(address indexed liker, uint256 indexed postId);
    event PostUnliked(address indexed unliker, uint256 indexed postId);
    event CommentAdded(address indexed commenter, uint256 indexed postId, string comment);
    event UserFollowed(address indexed follower, address indexed followed);
    event UserUnfollowed(address indexed unfollower, address indexed unfollowed);
    event GroupCreated(uint256 indexed groupId, address indexed creator, string name);
    event UserJoinedGroup(uint256 indexed groupId, address indexed user);
    event GroupMessageSent(uint256 indexed groupId, address indexed sender, string message);
    event DirectMessageSent(address indexed sender, address indexed recipient);
    event PostDeleted(address indexed author, uint256 indexed postId);
    event PostEdited(address indexed author, uint256 indexed postId);

    // ============ MODIFIERS ============
    modifier hasProfile() {
        require(profiles[msg.sender].owner == msg.sender, "Profile required");
        _;
    }

    modifier profileExists(address user) {
        require(profiles[user].owner == user, "Profile does not exist");
        _;
    }

    modifier validString(string calldata str, uint256 maxLength) {
        require(bytes(str).length > 0 && bytes(str).length <= maxLength, "Invalid string length");
        _;
    }

    modifier postExists(uint256 postId) {
        require(postId > 0 && postId <= postCounter && !allPostsById[postId].isDeleted, "Post does not exist");
        _;
    }

    modifier onlyPostAuthor(uint256 postId) {
        require(allPostsById[postId].author == msg.sender, "Not post author");
        _;
    }

    modifier validGroupId(uint256 groupId) {
        require(groupId > 0 && groupId <= groupCounter && groups[groupId].isActive, "Invalid group");
        _;
    }

    modifier onlyGroupMember(uint256 groupId) {
        require(isGroupMember[groupId][msg.sender], "Not a group member");
        _;
    }

    // ============ CONSTRUCTOR ============
    constructor() {
        _transferOwnership(msg.sender);
    }

    // ============ PROFILE FUNCTIONS ============
    
    /**
     * @dev Create a new user profile
     * @param name Username (must be unique and within length limits)
     */
    function createProfile(string calldata name) 
        external 
        validString(name, MAX_USERNAME_LENGTH)
        whenNotPaused
    {
        require(profiles[msg.sender].owner == address(0), "Profile already exists");
        require(usernameToAddress[name] == address(0), "Username taken");

        unchecked {
            ++userCounter;
        }

        profiles[msg.sender] = Profile({
            owner: msg.sender,
            name: name,
            timeCreated: uint32(block.timestamp),
            id: uint32(userCounter),
            postCount: 0,
            followerCount: 0,
            followingCount: 0
        });

        usernameToAddress[name] = msg.sender;
        
        if (!isActiveUser[msg.sender]) {
            activeUsers.push(msg.sender);
            isActiveUser[msg.sender] = true;
        }

        emit ProfileCreated(msg.sender, name, userCounter);
    }

    /**
     * @dev Follow another user
     * @param userToFollow Address of user to follow
     */
    function followUser(address userToFollow) 
        external 
        hasProfile 
        profileExists(userToFollow)
        whenNotPaused
    {
        require(userToFollow != msg.sender, "Cannot follow yourself");
        require(!isFollowing[msg.sender][userToFollow], "Already following");

        isFollowing[msg.sender][userToFollow] = true;
        userFollowers[userToFollow].push(msg.sender);
        userFollowing[msg.sender].push(userToFollow);

        unchecked {
            ++profiles[userToFollow].followerCount;
            ++profiles[msg.sender].followingCount;
        }

        emit UserFollowed(msg.sender, userToFollow);
    }

    /**
     * @dev Unfollow a user
     * @param userToUnfollow Address of user to unfollow
     */
    function unfollowUser(address userToUnfollow) 
        external 
        hasProfile 
        profileExists(userToUnfollow)
        whenNotPaused
    {
        require(userToUnfollow != msg.sender, "Cannot unfollow yourself");
        require(isFollowing[msg.sender][userToUnfollow], "Not following");

        isFollowing[msg.sender][userToUnfollow] = false;

        // Remove from arrays (gas-optimized removal)
        _removeFromArray(userFollowers[userToUnfollow], msg.sender);
        _removeFromArray(userFollowing[msg.sender], userToUnfollow);

        unchecked {
            --profiles[userToUnfollow].followerCount;
            --profiles[msg.sender].followingCount;
        }

        emit UserUnfollowed(msg.sender, userToUnfollow);
    }

    // ============ POST FUNCTIONS ============

    /**
     * @dev Create a new post
     * @param postType Type of post (text, image, video)
     * @param description Post description
     * @param postURL IPFS URL for media content
     */
    function createPost(
        string calldata postType,
        string calldata description,
        string calldata postURL
    ) 
        external 
        hasProfile
        validString(postType, 20)
        validString(description, MAX_POST_DESCRIPTION_LENGTH)
        whenNotPaused
    {
        unchecked {
            ++postCounter;
        }

        Post memory newPost = Post({
            author: msg.sender,
            postType: postType,
            postDescription: description,
            postURL: postURL,
            timeCreated: uint32(block.timestamp),
            postID: uint32(postCounter),
            likes: 0,
            isDeleted: false
        });

        userPosts[msg.sender].push(newPost);
        allPostsById[postCounter] = newPost;

        unchecked {
            ++profiles[msg.sender].postCount;
        }

        emit PostCreated(msg.sender, postCounter, postType);
    }

    /**
     * @dev Like a post
     * @param postId ID of post to like
     */
    function likePost(uint256 postId) 
        external 
        hasProfile 
        postExists(postId)
        whenNotPaused
    {
        require(!hasLikedPost[postId][msg.sender], "Already liked");

        hasLikedPost[postId][msg.sender] = true;
        unchecked {
            ++allPostsById[postId].likes;
        }

        // Update in user's posts array
        _updatePostInUserArray(allPostsById[postId].author, postId);

        emit PostLiked(msg.sender, postId);
    }

    /**
     * @dev Unlike a post
     * @param postId ID of post to unlike
     */
    function unlikePost(uint256 postId) 
        external 
        hasProfile 
        postExists(postId)
        whenNotPaused
    {
        require(hasLikedPost[postId][msg.sender], "Not liked");

        hasLikedPost[postId][msg.sender] = false;
        unchecked {
            --allPostsById[postId].likes;
        }

        // Update in user's posts array
        _updatePostInUserArray(allPostsById[postId].author, postId);

        emit PostUnliked(msg.sender, postId);
    }

    /**
     * @dev Add comment to a post
     * @param comment Comment text
     * @param postId ID of post to comment on
     */
    function addComment(string calldata comment, uint256 postId) 
        external 
        hasProfile 
        postExists(postId)
        validString(comment, MAX_COMMENT_LENGTH)
        whenNotPaused
    {
        postComments[postId].push(comment);
        emit CommentAdded(msg.sender, postId, comment);
    }

    /**
     * @dev Edit a post (only description)
     * @param postId ID of post to edit
     * @param newDescription New description
     */
    function editPost(uint256 postId, string calldata newDescription) 
        external 
        hasProfile 
        postExists(postId)
        onlyPostAuthor(postId)
        validString(newDescription, MAX_POST_DESCRIPTION_LENGTH)
        whenNotPaused
    {
        allPostsById[postId].postDescription = newDescription;
        
        // Update in user's posts array
        _updatePostInUserArray(msg.sender, postId);

        emit PostEdited(msg.sender, postId);
    }

    /**
     * @dev Delete a post
     * @param postId ID of post to delete
     */
    function deletePost(uint256 postId) 
        external 
        hasProfile 
        postExists(postId)
        onlyPostAuthor(postId)
        whenNotPaused
    {
        allPostsById[postId].isDeleted = true;
        
        unchecked {
            --profiles[msg.sender].postCount;
        }

        emit PostDeleted(msg.sender, postId);
    }

    // ============ GROUP FUNCTIONS ============

    /**
     * @dev Create a new group (only owner)
     * @param name Group name
     * @param description Group description
     */
    function createGroup(string calldata name, string calldata description) 
        external 
        onlyOwner
        validString(name, MAX_GROUP_NAME_LENGTH)
        validString(description, 500)
        whenNotPaused
    {
        unchecked {
            ++groupCounter;
        }

        groups[groupCounter] = Group({
            name: name,
            description: description,
            groupID: uint32(groupCounter),
            memberCount: 1,
            creator: msg.sender,
            isActive: true
        });

        groupMembers[groupCounter].push(msg.sender);
        isGroupMember[groupCounter][msg.sender] = true;

        emit GroupCreated(groupCounter, msg.sender, name);
    }

    /**
     * @dev Join a group
     * @param groupId ID of group to join
     */
    function joinGroup(uint256 groupId) 
        external 
        hasProfile
        validGroupId(groupId)
        whenNotPaused
    {
        require(!isGroupMember[groupId][msg.sender], "Already a member");

        groupMembers[groupId].push(msg.sender);
        isGroupMember[groupId][msg.sender] = true;
        
        unchecked {
            ++groups[groupId].memberCount;
        }

        emit UserJoinedGroup(groupId, msg.sender);
    }

    /**
     * @dev Send message to group
     * @param groupId Group ID
     * @param message Message content
     */
    function sendGroupMessage(uint256 groupId, string calldata message) 
        external 
        hasProfile
        validGroupId(groupId)
        onlyGroupMember(groupId)
        validString(message, MAX_MESSAGE_LENGTH)
        whenNotPaused
    {
        uint256 messageId = groupMessageCount[groupId];
        groupMessages[groupId][messageId] = message;
        
        unchecked {
            ++groupMessageCount[groupId];
        }

        emit GroupMessageSent(groupId, msg.sender, message);
    }

    // ============ MESSAGING FUNCTIONS ============

    /**
     * @dev Send direct message to another user
     * @param recipient Message recipient
     * @param messageContent Message content
     */
    function sendDirectMessage(address recipient, string calldata messageContent) 
        external 
        hasProfile
        profileExists(recipient)
        validString(messageContent, MAX_MESSAGE_LENGTH)
        whenNotPaused
    {
        require(recipient != msg.sender, "Cannot message yourself");

        bytes32 chatId = _getChatId(msg.sender, recipient);
        
        chatMessages[chatId].push(Message({
            sender: msg.sender,
            timestamp: uint32(block.timestamp),
            content: messageContent
        }));

        emit DirectMessageSent(msg.sender, recipient);
    }

    // ============ VIEW FUNCTIONS ============

    /**
     * @dev Get user's posts
     * @param user User address
     * @return Array of user's posts
     */
    function getUserPosts(address user) external view profileExists(user) returns (Post[] memory) {
        return userPosts[user];
    }

    /**
     * @dev Get all posts (paginated)
     * @param offset Starting index
     * @param limit Number of posts to return
     * @return posts Array of posts
     * @return total Total number of posts
     */
    function getAllPosts(uint256 offset, uint256 limit) 
        external 
        view 
        returns (Post[] memory posts, uint256 total) 
    {
        total = postCounter;
        
        if (offset >= total) {
            return (new Post[](0), total);
        }

        uint256 end = offset + limit;
        if (end > total) {
            end = total;
        }

        uint256 resultCount = 0;
        // Count non-deleted posts in range
        for (uint256 i = offset + 1; i <= end; i++) {
            if (!allPostsById[i].isDeleted) {
                resultCount++;
            }
        }

        posts = new Post[](resultCount);
        uint256 currentIndex = 0;

        for (uint256 i = offset + 1; i <= end; i++) {
            if (!allPostsById[i].isDeleted) {
                posts[currentIndex] = allPostsById[i];
                currentIndex++;
            }
        }
    }

    /**
     * @dev Get post comments
     * @param postId Post ID
     * @return Array of comments
     */
    function getPostComments(uint256 postId) external view postExists(postId) returns (string[] memory) {
        return postComments[postId];
    }

    /**
     * @dev Get user followers
     * @param user User address
     * @return Array of follower addresses
     */
    function getUserFollowers(address user) external view profileExists(user) returns (address[] memory) {
        return userFollowers[user];
    }

    /**
     * @dev Get users that a user is following
     * @param user User address
     * @return Array of following addresses
     */
    function getUserFollowing(address user) external view profileExists(user) returns (address[] memory) {
        return userFollowing[user];
    }

    /**
     * @dev Check if user is following another user
     * @param follower Follower address
     * @param followed Followed address
     * @return true if following
     */
    function checkIsFollowing(address follower, address followed) external view returns (bool) {
        return isFollowing[follower][followed];
    }

    /**
     * @dev Get all active users (paginated)
     * @param offset Starting index
     * @param limit Number of users to return
     * @return users Array of user summaries
     * @return total Total number of users
     */
    function getAllUsers(uint256 offset, uint256 limit) 
        external 
        view 
        returns (UserSummary[] memory users, uint256 total) 
    {
        total = activeUsers.length;
        
        if (offset >= total) {
            return (new UserSummary[](0), total);
        }

        uint256 end = offset + limit;
        if (end > total) {
            end = total;
        }

        users = new UserSummary[](end - offset);

        for (uint256 i = offset; i < end; i++) {
            address userAddr = activeUsers[i];
            Profile memory profile = profiles[userAddr];
            
            users[i - offset] = UserSummary({
                owner: profile.owner,
                name: profile.name,
                timeCreated: profile.timeCreated,
                id: profile.id,
                postCount: profile.postCount,
                followerCount: profile.followerCount,
                followingCount: profile.followingCount
            });
        }
    }

   
    function getGroupDetails(uint256 groupId) 
        external 
        view 
        validGroupId(groupId)
        returns (
            address[] memory members,
            string memory name,
            string memory description,
            uint256 memberCount,
            address creator
        ) 
    {
        Group memory group = groups[groupId];
        return (
            groupMembers[groupId],
            group.name,
            group.description,
            group.memberCount,
            group.creator
        );
    }

    /**
     * @dev Get direct messages between two users
     * @param otherUser Other user in conversation
     * @return Array of messages
     */
    function getDirectMessages(address otherUser) 
        external 
        view 
        hasProfile
        profileExists(otherUser)
        returns (Message[] memory) 
    {
        bytes32 chatId = _getChatId(msg.sender, otherUser);
        return chatMessages[chatId];
    }

    /**
     * @dev Get all group IDs
     * @return Array of active group IDs
     */
    function getAllGroupIds() external view returns (uint256[] memory) {
        uint256 activeCount = 0;
        
        // Count active groups
        for (uint256 i = 1; i <= groupCounter; i++) {
            if (groups[i].isActive) {
                activeCount++;
            }
        }

        uint256[] memory activeGroups = new uint256[](activeCount);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= groupCounter; i++) {
            if (groups[i].isActive) {
                activeGroups[currentIndex] = i;
                currentIndex++;
            }
        }

        return activeGroups;
    }

    // ============ ADMIN FUNCTIONS ============

    /**
     * @dev Pause contract (emergency stop)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Deactivate a group
     * @param groupId Group ID to deactivate
     */
    function deactivateGroup(uint256 groupId) external onlyOwner validGroupId(groupId) {
        groups[groupId].isActive = false;
    }

    /**
     * @dev Emergency withdrawal (only owner)
     */
    function emergencyWithdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Withdrawal failed");
    }

    // ============ INTERNAL FUNCTIONS ============

    /**
     * @dev Generate chat ID for two users
     * @param user1 First user
     * @param user2 Second user
     * @return Chat ID
     */
    function _getChatId(address user1, address user2) internal pure returns (bytes32) {
        return user1 < user2 
            ? keccak256(abi.encodePacked(user1, user2))
            : keccak256(abi.encodePacked(user2, user1));
    }

    /**
     * @dev Remove address from array (gas-optimized)
     * @param array Array to modify
     * @param addr Address to remove
     */
    function _removeFromArray(address[] storage array, address addr) internal {
        uint256 length = array.length;
        for (uint256 i = 0; i < length; i++) {
            if (array[i] == addr) {
                array[i] = array[length - 1];
                array.pop();
                break;
            }
        }
    }

    /**
     * @dev Update post in user's posts array
     * @param author Post author
     * @param postId Post ID
     */
    function _updatePostInUserArray(address author, uint256 postId) internal {
        Post[] storage posts = userPosts[author];
        uint256 length = posts.length;
        
        for (uint256 i = 0; i < length; i++) {
            if (posts[i].postID == uint32(postId)) {
                posts[i] = allPostsById[postId];
                break;
            }
        }
    }

    // ============ RECEIVE/FALLBACK ============

    /**
     * @dev Receive function for ETH donations
     */
    receive() external payable {
        // Contract can receive ETH
    }

    /**
     * @dev Get contract balance
     * @return Contract balance in wei
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}