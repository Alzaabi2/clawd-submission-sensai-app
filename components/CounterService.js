/**
 * Counter Service Module
 * Handles counter technique searches with intelligent metadata detection
 */

import EmbeddingService from '../utils/EmbeddingService';

const API_BASE_URL = 'https://subsensai-api.onrender.com';


// Simple request cache to avoid duplicate calls
const requestCache = new Map();

export class CounterService {
  /**
   * Determines the appropriate counter search strategy based on technique metadata
   * @param {Object} technique - The current technique object with metadata
   * @returns {Object} - Search parameters for counter query
   */
  static buildCounterQuery(technique) {
    const techniqueName = technique.technique || technique.metadata?.Technique || technique.name;
    
    // Check if technique has Is_Counter metadata field (note the capital C)
    if (technique.metadata?.Is_Counter) {
      return {
        searchQuery: technique.metadata.Is_Counter,
        userQuestion: `What is the counter to ${techniqueName}?`,
        searchType: 'metadata_counter'
      };
    }
    
    // Fallback to generic counter search
    return {
      searchQuery: `what is the counter to ${techniqueName}?`,
      userQuestion: `What is the counter to ${techniqueName}?`,
      searchType: 'generic_counter'
    };
  }

  /**
   * Executes counter search via API
   * @param {Object} technique - The current technique object with metadata
   * @returns {Promise<Object>} - API response with counter information
   */
  static async searchCounter(technique) {
    try {
      const { searchQuery, userQuestion, searchType } = this.buildCounterQuery(technique);

      // Get current embedding system
      const embeddingSystem = await EmbeddingService.getEmbeddingSystem();
      
      const requestBody = {
        question: searchQuery,
        // Send the full metadata object for enhanced processing
        metadata: technique.metadata,
        // Keep individual fields for backward compatibility
        technique: technique.technique || technique.metadata?.Technique,
        description: technique.description || technique.metadata?.Description,
        counter: technique.counter || technique.metadata?.Counter_for,
        category: technique.category || technique.metadata?.Category,
        keywords: technique.keywords || technique.metadata?.Keywords,
        searchType: searchType,
        originalTechnique: technique,
        embeddingSystem: embeddingSystem
      };
 
      // Check cache first to avoid duplicate requests
      const cacheKey = `counter-${JSON.stringify(requestBody)}`;
      if (requestCache.has(cacheKey)) {
        return requestCache.get(cacheKey);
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
          'Accept-Encoding': 'gzip, deflate, br'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const result = {
        success: true,
        data: {
          ...data,
          userQuestion: userQuestion,
          searchType: searchType,
          originalTechnique: technique.technique || technique.metadata?.Technique
        }
      };
      
      // Cache the result for 5 minutes
      requestCache.set(cacheKey, result);
      setTimeout(() => requestCache.delete(cacheKey), 5 * 60 * 1000);
      
      return result;
    } catch (error) {
      console.error('CounterService: Error searching for counter:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch counter information'
      };
    }
  }

  /**
   * Formats the counter response for chat display
   * @param {Object} counterResult - Result from searchCounter
   * @returns {Array} - Array of chat messages to add to history
   */
  static formatCounterResponse(counterResult) {
    if (!counterResult.success) {
      return [
        {
          type: 'user',
          text: 'What is the counter to this technique?'
        },
        {
          type: 'ai',
          text: `Error: ${counterResult.error}`,
          error: true
        }
      ];
    }

    const { data } = counterResult;
    
    return [
      {
        type: 'user',
        text: data.userQuestion
      },
      {
        type: 'ai',
        text: data.answer,
        gifUrl: data.gifUrl,
        topMatches: Array.isArray(data.topMatches) ? data.topMatches : [],
        // Store the full metadata object
        metadata: data.metadata,
        // Keep backward compatibility with individual fields
        technique: data.metadata?.Technique,
        description: data.metadata?.Description,
        category: data.metadata?.Category,
        counter: data.metadata?.Counter_for,
        keywords: data.metadata?.Keywords,
        searchType: data.searchType,
        originalTechnique: data.originalTechnique
      }
    ];
  }

  /**
   * Main method to handle counter button press
   * @param {Object} technique - The current technique object with metadata
   * @param {Function} setHistory - Function to update chat history
   * @param {Function} setLoading - Function to update loading state
   * @param {Function} setError - Function to update error state
   * @param {Object} flatListRef - Reference to chat FlatList for scrolling
   */
  static async handleCounterRequest(technique, setHistory, setLoading, setError, flatListRef) {
    setLoading(true);
    setError(null);

    try {
      const counterResult = await this.searchCounter(technique);
      const chatMessages = this.formatCounterResponse(counterResult);
      
      // Add messages to chat history
      setHistory((prevHistory) => [
        ...prevHistory,
        ...chatMessages
      ]);

      // Wait for everything to load, then scroll once
      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToEnd({ animated: true });
        }
      }, 400);

      if (!counterResult.success) {
        setError(counterResult.error);
      }
    } catch (error) {
      console.error('CounterService: Unexpected error in handleCounterRequest:', error);
      setError('An unexpected error occurred while searching for counters.');
      
      // Still add user question to show what was attempted
      const techniqueName = technique.technique || technique.metadata?.Technique || technique.name;
      setHistory((prevHistory) => [
        ...prevHistory,
        {
          type: 'user',
          text: `What is the counter to ${techniqueName}?`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Validates technique object before processing
   * @param {Object} technique - The technique to validate
   * @returns {boolean} - Whether the technique is valid
   */
  static validateTechnique(technique) {
    if (!technique) {
      console.warn('CounterService: No technique provided');
      return false;
    }

    const techniqueName = technique.technique || technique.metadata?.Technique || technique.name;
    if (!techniqueName) {
      console.warn('CounterService: Technique missing name/technique field');
      return false;
    }

    return true;
  }

  /**
   * Helper method to get technique name from various possible sources
   * @param {Object} technique - The technique object
   * @returns {string} - The technique name
   */
  static getTechniqueName(technique) {
    return technique.technique || technique.metadata?.Technique || technique.name;
  }

  /**
   * Helper method to get Counter_for information
   * @param {Object} technique - The technique object
   * @returns {string} - The Counter_for information
   */
  static getCounterFor(technique) {
    return technique.counter || technique.metadata?.Counter_for || null;
  }

  /**
   * Helper method to get Is_Counter metadata
   * @param {Object} technique - The technique object
   * @returns {string} - The Is_Counter metadata
   */
  static getIsCounter(technique) {
    return technique.metadata?.Is_Counter || null;
  }

  /**
   * Helper method to get both counter fields
   * @param {Object} technique - The technique object
   * @returns {Object} - Object containing both counter fields
   */
  static getCounterFields(technique) {
    return {
      counterFor: this.getCounterFor(technique),
      isCounter: this.getIsCounter(technique)
    };
  }
}

export default CounterService;
