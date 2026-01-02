/**
 * Authentication Utilities
 * Helper functions for getting auth tokens
 */

import { supabase } from './supabase';

/**
 * Get the current user's auth token
 * @returns {Promise<string|null>} - JWT token or null if not authenticated
 */
export async function getAuthToken() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}

/**
 * Get authorization headers for API requests
 * @returns {Promise<Object>} - Headers object with Authorization if user is authenticated
 */
export async function getAuthHeaders() {
  const token = await getAuthToken();
  
  if (token) {
    return {
      'Authorization': `Bearer ${token}`
    };
  }
  
  return {};
}

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>}
 */
export async function isAuthenticated() {
  const token = await getAuthToken();
  return !!token;
}

