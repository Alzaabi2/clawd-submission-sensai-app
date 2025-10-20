/**
 * Chat History Service Module
 * Handles chat history management with session-based persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://subsensai-api.onrender.com';
const SESSION_ID_KEY = 'chatSessionId';

export class ChatHistoryService {
  /**
   * Generates a unique session ID for the user
   * @returns {Promise<string>} - Unique session ID
   */
  static async getOrCreateSessionId() {
    try {
      let sessionId = await AsyncStorage.getItem(SESSION_ID_KEY);
      
      if (!sessionId) {
        // Generate a new session ID using timestamp and random string
        sessionId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem(SESSION_ID_KEY, sessionId);
      }
      
      return sessionId;
    } catch (error) {
      console.error('ChatHistoryService: Error managing session ID:', error);
      // Fallback to a simple session ID if AsyncStorage fails
      return `user_${Date.now()}`;
    }
  }

  /**
   * Ask a question with chat history context
   * @param {string} question - The user's question
   * @param {string} sessionId - Session ID for chat history
   * @returns {Promise<Object>} - API response with answer and chat history
   */
  static async askQuestionWithHistory(question, sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question,
          sessionId: sessionId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          answer: data.answer,
          gifUrl: data.gifUrl,
          chatHistory: data.chatHistory,
          metadata: data.metadata
        }
      };
    } catch (error) {
      console.error('ChatHistoryService: Error asking question with history:', error);
      return {
        success: false,
        error: error.message || 'Failed to get answer'
      };
    }
  }

  /**
   * Get chat history for a session
   * @param {string} sessionId - Session ID to get history for
   * @returns {Promise<Object>} - Chat history data
   */
  static async getChatHistory(sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/chat-history/${sessionId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          history: data.history,
          sessionId: data.sessionId
        }
      };
    } catch (error) {
      console.error('ChatHistoryService: Error getting chat history:', error);
      return {
        success: false,
        error: error.message || 'Failed to get chat history'
      };
    }
  }

  /**
   * Clear chat history for a session
   * @param {string} sessionId - Session ID to clear history for
   * @returns {Promise<Object>} - Result of the operation
   */
  static async clearChatHistory(sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/chat-history/${sessionId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: {
          message: data.message,
          sessionId: sessionId
        }
      };
    } catch (error) {
      console.error('ChatHistoryService: Error clearing chat history:', error);
      return {
        success: false,
        error: error.message || 'Failed to clear chat history'
      };
    }
  }

  /**
   * Load chat history from server and format for local state
   * @param {string} sessionId - Session ID to load history for
   * @returns {Promise<Array>} - Formatted chat history for local state
   */
  static async loadChatHistoryFromServer(sessionId) {
    try {
      const result = await this.getChatHistory(sessionId);
      
      if (!result.success) {
        console.warn('ChatHistoryService: Could not load chat history from server:', result.error);
        return [];
      }

      // Convert server chat history format to local format
      const localHistory = result.data.history.map(item => {
        if (item.type === 'user') {
          return {
            type: 'user',
            text: item.message || item.text
          };
        } else {
          return {
            type: 'ai',
            text: item.message || item.text,
            gifUrl: item.gifUrl,
            metadata: item.metadata,
            technique: item.metadata?.Technique,
            description: item.metadata?.Description,
            category: item.metadata?.Category,
            counter: item.metadata?.Counter_for,
            keywords: item.metadata?.Keywords,
            counterFor: item.metadata?.Counter_for,
            isCounter: item.metadata?.Is_Counter,
          };
        }
      });

      return localHistory;
    } catch (error) {
      console.error('ChatHistoryService: Error loading chat history from server:', error);
      return [];
    }
  }

  /**
   * Format chat history response for local state update
   * @param {Object} chatResult - Result from askQuestionWithHistory
   * @param {string} question - The original question
   * @returns {Array} - Array of chat messages to add to history
   */
  static formatChatResponse(chatResult, question) {
    if (!chatResult.success) {
      return [
        {
          type: 'user',
          text: question
        },
        {
          type: 'ai',
          text: `Error: ${chatResult.error}`,
          error: true
        }
      ];
    }

    const { data } = chatResult;
    
    return [
      {
        type: 'user',
        text: question
      },
      {
        type: 'ai',
        text: data.answer,
        gifUrl: data.gifUrl,
        // Store the full metadata object
        metadata: data.metadata,
        // Keep backward compatibility with individual fields
        technique: data.metadata?.Technique,
        description: data.metadata?.Description,
        category: data.metadata?.Category,
        counter: data.metadata?.Counter_for,
        keywords: data.metadata?.Keywords,
        // Store both counter fields explicitly
        counterFor: data.metadata?.Counter_for,
        isCounter: data.metadata?.Is_Counter,
      }
    ];
  }

  /**
   * Main method to handle asking a question with chat history
   * @param {string} question - The user's question
   * @param {Function} setHistory - Function to update chat history
   * @param {Function} setLoading - Function to update loading state
   * @param {Function} setError - Function to update error state
   * @param {Object} flatListRef - Reference to chat FlatList for scrolling
   */
  // ChatHistoryService.js - Add debugging to handleAskWithHistory
static async handleAskWithHistory(question, setHistory, setLoading, setError, flatListRef) {
  console.log('🔄 ChatHistoryService: Setting loading to true');
  setLoading(true);
  setError(null);

  try {
      console.log('🆔 ChatHistoryService: Getting session ID...');
      const sessionId = await this.getOrCreateSessionId();
      console.log('🆔 ChatHistoryService: Session ID:', sessionId);
      
      console.log('🌐 ChatHistoryService: Making API call...');
      const chatResult = await this.askQuestionWithHistory(question, sessionId);
      console.log('🌐 ChatHistoryService: API call completed:', chatResult.success);
      
      const chatMessages = this.formatChatResponse(chatResult, question);
      console.log('💬 ChatHistoryService: Formatted messages:', chatMessages.length);
      
      // Add messages to chat history
      setHistory((prevHistory) => {
          console.log('📝 ChatHistoryService: Updating history from', prevHistory.length, 'to', prevHistory.length + chatMessages.length, 'messages');
          return [...prevHistory, ...chatMessages];
      });

      // Scroll to bottom after messages are added
      setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);

      if (!chatResult.success) {
          console.log('❌ ChatHistoryService: Setting error:', chatResult.error);
          setError(chatResult.error);
      }
  } catch (error) {
      console.error('❌ ChatHistoryService: Caught error:', error);
      setError('An unexpected error occurred while asking the question.');
      
      // Still add user question to show what was attempted
      setHistory((prevHistory) => [
          ...prevHistory,
          {
              type: 'user',
              text: question
          }
      ]);
  } finally {
      console.log('🔄 ChatHistoryService: Setting loading to false in finally block');
      setLoading(false);
  }
}

  /**
   * Initialize chat history from server on app start
   * @param {Function} setHistory - Function to update chat history
   * @param {Function} setLoading - Function to update loading state
   */
  static async initializeChatHistory(setHistory, setLoading) {
    try {
      setLoading(true);
      const sessionId = await this.getOrCreateSessionId();
      const history = await this.loadChatHistoryFromServer(sessionId);
      
      if (history.length > 0) {
        setHistory(history);
        console.log('ChatHistoryService: Loaded', history.length, 'messages from server');
      }
    } catch (error) {
      console.error('ChatHistoryService: Error initializing chat history:', error);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Clear chat history both locally and on server
   * @param {Function} setHistory - Function to update chat history
   * @param {Function} setError - Function to update error state
   */
  static async clearAllChatHistory(setHistory, setError) {
    try {
      const sessionId = await this.getOrCreateSessionId();
      const result = await this.clearChatHistory(sessionId);
      
      if (result.success) {
        setHistory([]);
        console.log('ChatHistoryService: Chat history cleared successfully');
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error('ChatHistoryService: Error clearing all chat history:', error);
      setError('Failed to clear chat history');
    }
  }
}

export default ChatHistoryService;
