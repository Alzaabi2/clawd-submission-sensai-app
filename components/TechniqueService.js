/**
 * Technique Service Module
 * Handles saving and retrieving techniques from Supabase
 */

import { supabase } from '../utils/supabase';

export class TechniqueService {
  /**
   * Saves a technique to Supabase
   * @param {Object} techniqueData - The technique data object
   * @param {string} userId - The user ID (from Supabase auth)
   * @returns {Promise<Object>} - Result object with success status and data/error
   */
  static async saveTechnique(techniqueData, userId) {
    try {
      if (!userId) {
        console.warn('TechniqueService: No user ID provided');
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      // Prepare the data for Supabase
      const techniqueRecord = {
        user_id: userId,
        question: techniqueData.question || '',
        technique_name: techniqueData.techniqueName || techniqueData.name || 'Technique',
        gif_url: techniqueData.gifUrl || techniqueData.gif_url || '',
        metadata: techniqueData.metadata || {},
        top_matches: Array.isArray(techniqueData.topMatches) ? techniqueData.topMatches : [],
        created_at: new Date().toISOString()
      };

      // Insert into Supabase
      const { data, error } = await supabase
        .from('techniques')
        .insert([techniqueRecord])
        .select()
        .single();

      if (error) {
        console.error('TechniqueService: Error saving technique:', error);
        return {
          success: false,
          error: error.message || 'Failed to save technique'
        };
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('TechniqueService: Unexpected error saving technique:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }

  /**
   * Saves multiple techniques as a single entry with arrays
   * @param {Array} techniques - Array of technique data objects
   * @param {string} question - The original question
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} - Result object with success status and data/error
   */
  static async saveTechniques(techniques, question, userId) {
    try {
      if (!userId) {
        console.warn('TechniqueService: No user ID provided');
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      if (!Array.isArray(techniques) || techniques.length === 0) {
        return {
          success: true,
          data: null,
          message: 'No techniques to save'
        };
      }

      // Filter techniques that have GIF URLs
      const validTechniques = techniques.filter(tech => {
        const gifUrl = tech.gifUrl || tech.metadata?.cloudinary_link || '';
        return gifUrl && gifUrl.trim() !== '';
      });

      if (validTechniques.length === 0) {
        return {
          success: true,
          data: null,
          message: 'No techniques with GIF URLs to save'
        };
      }

      // Build arrays for technique_name, gif_url, and metadata
      const techniqueNames = validTechniques.map(tech => 
        tech.technique || tech.metadata?.Technique || tech.name || 'Technique'
      );
      
      const gifUrls = validTechniques.map(tech => 
        tech.gifUrl || tech.metadata?.cloudinary_link || ''
      );
      
      const metadataArray = validTechniques.map(tech => 
        tech.metadata || {}
      );

      // Check if an entry for this question already exists
      const { data: existingEntry } = await supabase
        .from('techniques')
        .select('id')
        .eq('user_id', userId)
        .eq('question', question)
        .single();

      let result;
      
      if (existingEntry) {
        // Update existing entry
        const { data, error } = await supabase
          .from('techniques')
          .update({
            technique_name: techniqueNames,
            gif_url: gifUrls,
            metadata: metadataArray,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingEntry.id)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) {
          console.error('TechniqueService: Error updating techniques:', error);
          return {
            success: false,
            error: error.message || 'Failed to update techniques'
          };
        }

        result = data;
      } else {
        // Insert new entry
        const { data, error } = await supabase
          .from('techniques')
          .insert([{
            user_id: userId,
            question: question || '',
            technique_name: techniqueNames,
            gif_url: gifUrls,
            metadata: metadataArray,
            created_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (error) {
          console.error('TechniqueService: Error saving techniques:', error);
          return {
            success: false,
            error: error.message || 'Failed to save techniques'
          };
        }

        result = data;
      }

      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error('TechniqueService: Unexpected error saving techniques:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }

  /**
   * Retrieves techniques for a user
   * @param {string} userId - The user ID
   * @param {Object} options - Optional query parameters (limit, orderBy, etc.)
   * @returns {Promise<Object>} - Result object with success status and data/error
   */
  static async getTechniques(userId, options = {}) {
    try {
      if (!userId) {
        console.warn('TechniqueService: No user ID provided');
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      let query = supabase
        .from('techniques')
        .select('*')
        .eq('user_id', userId);

      // Apply ordering (default: newest first)
      const orderBy = options.orderBy || 'created_at';
      const orderDirection = options.orderDirection || 'desc';
      query = query.order(orderBy, { ascending: orderDirection === 'asc' });

      // Apply limit if provided
      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;

      if (error) {
        console.error('TechniqueService: Error fetching techniques:', error);
        return {
          success: false,
          error: error.message || 'Failed to fetch techniques'
        };
      }

      return {
        success: true,
        data: data || []
      };
    } catch (error) {
      console.error('TechniqueService: Unexpected error fetching techniques:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }

  /**
   * Deletes a technique
   * @param {string} techniqueId - The technique ID
   * @param {string} userId - The user ID (for security)
   * @returns {Promise<Object>} - Result object with success status and error
   */
  static async deleteTechnique(techniqueId, userId) {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      const { error } = await supabase
        .from('techniques')
        .delete()
        .eq('id', techniqueId)
        .eq('user_id', userId); // Ensure user can only delete their own techniques

      if (error) {
        console.error('TechniqueService: Error deleting technique:', error);
        return {
          success: false,
          error: error.message || 'Failed to delete technique'
        };
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('TechniqueService: Unexpected error deleting technique:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }
}

export default TechniqueService;

