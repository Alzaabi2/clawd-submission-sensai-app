/**
 * Chat History Service Module
 * Handles chat history management with session-based persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TechniqueService } from './TechniqueService';
import { API_BASE_URL } from '../config/env';
import { getAuthHeaders } from '../utils/auth';
const SESSION_ID_KEY = 'chatSessionId';

// Simple request cache to avoid duplicate calls
const requestCache = new Map();

// Expose cache for testing
export const clearCache = () => requestCache.clear();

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
  static async askQuestionWithHistory(question, sessionId, isCoachMode = false) {
    try {
      // Check cache first to avoid duplicate requests
      const cacheKey = `${question}-${sessionId}-${isCoachMode}`;
      if (requestCache.has(cacheKey)) {
        return requestCache.get(cacheKey);
      }

      // Get auth headers (includes JWT token if user is authenticated)
      const authHeaders = await getAuthHeaders();

      // Retrieve onboarding data
      let onboardingData = null;
      try {
        const storedData = await AsyncStorage.getItem('userOnboardingData');
        if (storedData) {
          onboardingData = JSON.parse(storedData);
        }
      } catch (e) {
        console.error('ChatHistoryService: Error reading onboarding data', e);
      }

      // Add timeout and abort controller for faster failure handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(`${API_BASE_URL}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Accept-Encoding': 'gzip, deflate, br',
          ...authHeaders  // Add authentication token
        },
        body: JSON.stringify({
          question: question,
          sessionId: sessionId,
          mode: isCoachMode ? 'coach' : 'standard',
          onboardingData: onboardingData
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Log the full API response for debugging
      console.log('🔍 FULL API RESPONSE:', JSON.stringify(data, null, 2));
      console.log('📊 Response Status:', response.status);
      console.log('📋 Response Headers:', Object.fromEntries(response.headers.entries()));

      const result = {
        success: true,
        data: {
          answer: data.answer,
          coachingQuestion: data.coachingQuestion,
          gifUrl: data.gifUrl,
          topMatches: Array.isArray(data.topMatches) ? data.topMatches : [],
          chatHistory: data.chatHistory,
          metadata: data.metadata,
          // Include full raw response for debugging
          rawResponse: data
        }
      };

      // Cache the result for 5 minutes
      requestCache.set(cacheKey, result);
      setTimeout(() => requestCache.delete(cacheKey), 5 * 60 * 1000);

      return result;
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
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/chat-history/${sessionId}`, {
        headers: authHeaders
      });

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
      const authHeaders = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/chat-history/${sessionId}`, {
        method: 'DELETE',
        headers: authHeaders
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
        return [];
      }

      // Convert server chat history format to local format
      const localHistory = result.data.history
        .map(item => {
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
        })
        .filter(item => item && item.type && item.text); // Filter out empty/invalid items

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
  static formatChatResponse(chatResult, question, mode = 'standard') {
    if (!chatResult.success) {
      return [
        {
          type: 'user',
          text: question,
          mode: mode
        },
        {
          type: 'ai',
          text: `Error: ${chatResult.error}`,
          error: true,
          mode: mode
        }
      ];
    }

    const { data } = chatResult;

    return [
      {
        type: 'user',
        text: question,
        mode: mode
      },
      {
        type: 'ai',
        text: data.answer,
        coachingQuestion: data.coachingQuestion,
        gifUrl: data.gifUrl || data.metadata?.gifUrl || data.metadata?.cloudinary_link || (data.topMatches?.[0]?.gifUrl || data.topMatches?.[0]?.metadata?.cloudinary_link),
        mode: mode,
        // Provide up to three matches for the static GIF carousel
        topMatches: Array.isArray(data.topMatches) ? data.topMatches : [],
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
   * @param {boolean} isCoachMode - Whether coach mode is enabled
   * @param {string} userId - Optional user ID for saving techniques to Supabase
   */
  // ChatHistoryService.js - Add debugging to handleAskWithHistory
  static async handleAskWithHistory(question, setHistory, setLoading, setError, flatListRef, isCoachMode = false, userId = null) {
    setLoading(true);
    setError(null);
    console.log('🛠️ ChatHistoryService: handleAskWithHistory called with isCoachMode:', isCoachMode);

    try {
      const sessionId = await this.getOrCreateSessionId();
      console.log('🆔 Session ID:', sessionId);
      console.log('❓ Question:', question);

      const chatResult = await this.askQuestionWithHistory(question, sessionId, isCoachMode);
      console.log('📨 Chat Result:', JSON.stringify(chatResult, null, 2));

      const mode = isCoachMode ? 'coach' : 'standard';
      const chatMessages = this.formatChatResponse(chatResult, question, mode);
      console.log('💬 Formatted Messages:', JSON.stringify(chatMessages, null, 2));

      // Add messages to chat history
      setHistory((prevHistory) => {
        return [...prevHistory, ...chatMessages];
      });

      // Automatically save techniques and GIFs to Supabase if user is authenticated
      if (userId && chatResult.success && chatResult.data) {
        const { data } = chatResult;

        // Collect all unique GIFs (up to 3 maximum)
        // The response can have: gifUrl (main) + topMatches (up to 3 additional)
        // We need to consolidate and save all unique GIFs
        const allTechniques = [];
        const seenGifUrls = new Set(); // Track URLs to avoid duplicates

        // Add main technique if it has a GIF URL
        if (data.gifUrl && !seenGifUrls.has(data.gifUrl)) {
          seenGifUrls.add(data.gifUrl);
          allTechniques.push({
            technique: data.metadata?.Technique || 'Technique',
            gifUrl: data.gifUrl,
            metadata: data.metadata || {},
            name: data.metadata?.Technique || 'Technique'
          });
        }

        // Add top matches (up to 3 total, avoiding duplicates)
        if (Array.isArray(data.topMatches)) {
          for (const match of data.topMatches) {
            const gifUrl = match?.gifUrl || match?.metadata?.cloudinary_link;
            if (gifUrl && !seenGifUrls.has(gifUrl) && allTechniques.length < 3) {
              seenGifUrls.add(gifUrl);
              allTechniques.push({
                technique: match?.technique || match?.metadata?.Technique || 'Technique',
                gifUrl: gifUrl,
                metadata: match?.metadata || {},
                name: match?.technique || match?.metadata?.Technique || 'Technique'
              });
            }
          }
        }

        // Save all collected techniques as a single entry with arrays (up to 3 GIFs)
        if (allTechniques.length > 0) {
          TechniqueService.saveTechniques(allTechniques, question, userId)
            .then(result => {
              if (result.success) {
                console.log(`✅ Saved ${allTechniques.length} technique(s) as single entry to Supabase for question: "${question}"`);
              } else {
                console.warn('⚠️ Failed to save techniques to Supabase:', result.error);
              }
            })
            .catch(err => {
              console.error('❌ Error saving techniques to Supabase:', err);
            });
        }
      }

      // Wait for everything to load, then scroll once
      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToEnd({ animated: true });
        }
      }, 400);

      if (!chatResult.success) {
        setError(chatResult.error);
      }
    } catch (error) {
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
