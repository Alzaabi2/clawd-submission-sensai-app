/**
 * Training Log Service Module
 * Handles saving and retrieving training logs from Supabase
 */

import { supabase } from '../utils/supabase';

export class TrainingLogService {
  /**
   * Saves a training log entry to Supabase
   * @param {Object} entry - The training log entry object
   * @param {string} userId - The user ID (from Supabase auth)
   * @returns {Promise<Object>} - Result object with success status and data/error
   */
  static async saveTrainingLog(entry, userId) {
    try {
      if (!userId) {
        console.warn('TrainingLogService: No user ID provided');
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      // Prepare the data for Supabase
      const trainingLogData = {
        user_id: userId,
        date: entry.date,
        type: entry.type || 'Gi',
        intensity: entry.intensity || 3,
        score: entry.score || 0,
        duration: entry.duration || 0,
        summary: entry.summary || '',
        feedback: entry.feedback || '',
        recommendations: entry.recommendations || [],
        created_at: new Date().toISOString()
      };

      // Insert into Supabase
      const { data, error } = await supabase
        .from('training_logs')
        .insert([trainingLogData])
        .select()
        .single();

      if (error) {
        console.error('TrainingLogService: Error saving training log:', error);
        return {
          success: false,
          error: error.message || 'Failed to save training log'
        };
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('TrainingLogService: Unexpected error saving training log:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }

  /**
   * Retrieves training logs for a user
   * @param {string} userId - The user ID
   * @param {Object} options - Optional query parameters (limit, orderBy, etc.)
   * @returns {Promise<Object>} - Result object with success status and data/error
   */
  static async getTrainingLogs(userId, options = {}) {
    try {
      if (!userId) {
        console.warn('TrainingLogService: No user ID provided');
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      let query = supabase
        .from('training_logs')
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
        console.error('TrainingLogService: Error fetching training logs:', error);
        return {
          success: false,
          error: error.message || 'Failed to fetch training logs'
        };
      }

      return {
        success: true,
        data: data || []
      };
    } catch (error) {
      console.error('TrainingLogService: Unexpected error fetching training logs:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }

  /**
   * Updates an existing training log
   * @param {string} logId - The training log ID
   * @param {Object} updates - The fields to update
   * @param {string} userId - The user ID (for security)
   * @returns {Promise<Object>} - Result object with success status and data/error
   */
  static async updateTrainingLog(logId, updates, userId) {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      const { data, error } = await supabase
        .from('training_logs')
        .update(updates)
        .eq('id', logId)
        .eq('user_id', userId) // Ensure user can only update their own logs
        .select()
        .single();

      if (error) {
        console.error('TrainingLogService: Error updating training log:', error);
        return {
          success: false,
          error: error.message || 'Failed to update training log'
        };
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('TrainingLogService: Unexpected error updating training log:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }

  /**
   * Checks if user has a diary entry for today
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} - Result object with hasEntry boolean
   */
  static async hasEntryForToday(userId) {
    try {
      if (!userId) {
        return { hasEntry: false, error: 'User not authenticated' };
      }

      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

      const { data, error } = await supabase
        .from('training_logs')
        .select('id')
        .eq('user_id', userId)
        .eq('date', today)
        .limit(1);

      if (error) {
        console.error('TrainingLogService: Error checking today entry:', error);
        return { hasEntry: false, error: error.message };
      }

      return { hasEntry: data && data.length > 0 };
    } catch (error) {
      console.error('TrainingLogService: Unexpected error checking today entry:', error);
      return { hasEntry: false, error: error.message };
    }
  }

  /**
   * Deletes a training log
   * @param {string} logId - The training log ID
   * @param {string} userId - The user ID (for security)
   * @returns {Promise<Object>} - Result object with success status and error
   */
  static async deleteTrainingLog(logId, userId) {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User not authenticated'
        };
      }

      const { error } = await supabase
        .from('training_logs')
        .delete()
        .eq('id', logId)
        .eq('user_id', userId); // Ensure user can only delete their own logs

      if (error) {
        console.error('TrainingLogService: Error deleting training log:', error);
        return {
          success: false,
          error: error.message || 'Failed to delete training log'
        };
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('TrainingLogService: Unexpected error deleting training log:', error);
      return {
        success: false,
        error: error.message || 'An unexpected error occurred'
      };
    }
  }
}

export default TrainingLogService;
