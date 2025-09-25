// Mock ChatHistoryService
const ChatHistoryService = {
  initializeChatHistory: jest.fn(),
  handleAskWithHistory: jest.fn(),
  clearAllChatHistory: jest.fn(),
};

export { ChatHistoryService };
export default ChatHistoryService;
