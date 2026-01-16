/**
 * Environment Configuration
 * Centralizes all environment-dependent values
 */

import Constants from 'expo-constants';

// Get API base URL from Expo config (which reads from .env)
// Falls back to production URL if not set
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  Constants.expoConfig?.extra?.apiBaseUrl ||
  'https://subsensai-api-3fyz.onrender.com'; // Fallback

// Get Supabase credentials from Expo config
// Modern publishable key (replaces outdated "anon" key terminology)
export const SUPABASE_URL = 
  Constants.expoConfig?.extra?.supabaseUrl || 
  process.env.EXPO_PUBLIC_SUPABASE_URL;

export const SUPABASE_PUBLISHABLE_KEY = 
  Constants.expoConfig?.extra?.supabasePublishableKey || 
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Log environment configuration for debugging
console.log('=====================================');
console.log('🔧 ENVIRONMENT CONFIGURATION');
console.log('=====================================');
console.log('📍 API Base URL:', API_BASE_URL);
console.log('🗄️  Supabase URL:', SUPABASE_URL || '❌ NOT SET');
console.log('🔑 Supabase Key:', SUPABASE_PUBLISHABLE_KEY ? '✅ Set' : '❌ NOT SET');
console.log('');
console.log('🔍 Raw process.env values:');
console.log('   EXPO_PUBLIC_API_BASE_URL:', process.env.EXPO_PUBLIC_API_BASE_URL || '❌ NOT SET');
console.log('   EXPO_PUBLIC_SUPABASE_URL:', process.env.EXPO_PUBLIC_SUPABASE_URL || '❌ NOT SET');
console.log('   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY:', process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ? '✅ Set' : '❌ NOT SET');
console.log('=====================================');

