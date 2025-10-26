import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatHistoryService, clearCache } from '../../components/ChatHistoryService';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('ChatHistoryService', () => {
  beforeEach(() => {
    fetch.mockClear();
    jest.clearAllMocks();
    // Clear the request cache before each test
    clearCache();
  });

  describe('getOrCreateSessionId', () => {
    it('returns existing session ID from storage', async () => {
      AsyncStorage.getItem.mockResolvedValue('existing_session_123');
      
      const sessionId = await ChatHistoryService.getOrCreateSessionId();
      
      expect(sessionId).toBe('existing_session_123');
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('chatSessionId');
    });

    it('creates new session ID when none exists', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);
      AsyncStorage.setItem.mockResolvedValue();
      
      const sessionId = await ChatHistoryService.getOrCreateSessionId();
      
      expect(sessionId).toMatch(/^user_\d+_[a-z0-9]+$/);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('chatSessionId', sessionId);
    });
  });

  describe('askQuestionWithHistory', () => {
    it('successfully asks question with session ID', async () => {
      const mockResponse = {
        answer: 'Test answer',
        gifUrl: 'https://example.com/test.gif',
        chatHistory: [],
        metadata: { Technique: 'Test' }
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await ChatHistoryService.askQuestionWithHistory('Test question', 'session_123');

      expect(result.success).toBe(true);
      expect(result.data.answer).toBe('Test answer');
      expect(fetch).toHaveBeenCalledWith('https://subsensai-api.onrender.com/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Accept-Encoding': 'gzip, deflate, br'
        },
        body: JSON.stringify({
          question: 'Test question',
          sessionId: 'session_123'
        }),
        signal: expect.any(AbortSignal)
      });
    });

    it('handles API errors', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await ChatHistoryService.askQuestionWithHistory('Test question', 'session_123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('getChatHistory', () => {
    it('successfully gets chat history', async () => {
      const mockResponse = {
        history: [
          { type: 'user', message: 'Hello' },
          { type: 'ai', message: 'Hi there!' }
        ],
        sessionId: 'session_123'
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await ChatHistoryService.getChatHistory('session_123');

      expect(result.success).toBe(true);
      expect(result.data.history).toHaveLength(2);
      expect(fetch).toHaveBeenCalledWith('https://subsensai-api.onrender.com/chat-history/session_123');
    });
  });

  describe('clearChatHistory', () => {
    it('successfully clears chat history', async () => {
      const mockResponse = {
        message: 'Chat history cleared successfully',
        sessionId: 'session_123'
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await ChatHistoryService.clearChatHistory('session_123');

      expect(result.success).toBe(true);
      expect(result.data.message).toBe('Chat history cleared successfully');
      expect(fetch).toHaveBeenCalledWith('https://subsensai-api.onrender.com/chat-history/session_123', {
        method: 'DELETE'
      });
    });
  });
});
