/**
 * Embedding Service Module
 * Handles embedding system selection and persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const EMBEDDING_SYSTEM_KEY = 'embeddingSystem';
const DEFAULT_EMBEDDING_SYSTEM = 'openai'; // Default embedding system

// Available embedding systems (can be customized based on backend support)
export const EMBEDDING_SYSTEMS = [
  'dense',
  'rrfd',
  'wfd'
];

export class EmbeddingService {
  /**
   * Get the current embedding system
   * @returns {Promise<string>} - Current embedding system
   */
  static async getEmbeddingSystem() {
    try {
      const embeddingSystem = await AsyncStorage.getItem(EMBEDDING_SYSTEM_KEY);
      return embeddingSystem || DEFAULT_EMBEDDING_SYSTEM;
    } catch (error) {
      console.error('EmbeddingService: Error getting embedding system:', error);
      return DEFAULT_EMBEDDING_SYSTEM;
    }
  }

  /**
   * Set the embedding system
   * @param {string} embeddingSystem - The embedding system to set
   * @returns {Promise<void>}
   */
  static async setEmbeddingSystem(embeddingSystem) {
    try {
      await AsyncStorage.setItem(EMBEDDING_SYSTEM_KEY, embeddingSystem);
      console.log('EmbeddingService: Set embedding system to:', embeddingSystem);
    } catch (error) {
      console.error('EmbeddingService: Error setting embedding system:', error);
      throw error;
    }
  }

  /**
   * Get available embedding systems
   * @returns {Array} - Array of embedding system options
   */
  static getAvailableEmbeddingSystems() {
    return EMBEDDING_SYSTEMS;
  }
}

export default EmbeddingService;

