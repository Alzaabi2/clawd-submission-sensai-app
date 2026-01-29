/**
 * NotificationService
 * Handles local push notifications for training reminders
 *
 * ============================================================================
 * HOW TO ADD A NEW NOTIFICATION TYPE
 * ============================================================================
 *
 * 1. Add entry to NOTIFICATION_TYPES below with:
 *    - id: unique identifier
 *    - title: notification title
 *    - body: notification message
 *    - screen: screen to navigate to when tapped
 *    - hour/minute: default schedule time (24hr format)
 *
 * 2. Create a schedule method (optional - for custom logic):
 *    scheduleMyNewReminder: async () => {
 *      return await NotificationService.scheduleNotification('my_new_type');
 *    }
 *
 * 3. Call it from your component:
 *    NotificationService.scheduleNotification('my_new_type');
 *    // or with custom time:
 *    NotificationService.scheduleNotification('my_new_type', { hour: 9, minute: 0 });
 *
 * ============================================================================
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase } from '../utils/supabase';

// ============================================================================
// NOTIFICATION CONFIGURATION REGISTRY
// Add all notification types here for easy management
// ============================================================================
export const NOTIFICATION_TYPES = {
  // Daily training reminder - "Have you trained today?"
  training_reminder: {
    id: 'training_reminder',
    title: "Have you trained today?",
    body: "Don't forget to log your training session!",
    screen: 'diary',
    hour: 20,  // 8 PM
    minute: 0,
  },

  // Daily study reminder - 4 PM
  daily_study_reminder: {
    id: 'daily_study_reminder',
    title: "Get ahead of your competition",
    body: "Study before your next training session",
    screen: 'study_plans_list',
    hour: 16,  // 4 PM
    minute: 0,
  },
};

// ============================================================================
// INTERNAL CONSTANTS
// ============================================================================
const NOTIFICATION_SETTINGS_KEY = 'notification_settings';
const PUSH_TOKEN_KEY = 'expo_push_token';
const DEFAULT_NOTIFICATION_HOUR = 20; // 8 PM
const DEFAULT_NOTIFICATION_MINUTE = 0;

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const NotificationService = {
  /**
   * Request notification permissions from the user
   * @returns {Promise<Object>} Permission status object
   */
  requestPermissions: async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Only request if not yet determined (iOS won't re-show dialog after denial)
      if (existingStatus === 'undetermined') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      // For Android, set up notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('training-reminders', {
          name: 'Training Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#B32922',
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        });
      }

      return {
        granted: finalStatus === 'granted',
        status: finalStatus,
      };
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return {
        granted: false,
        status: 'error',
        error,
      };
    }
  },

  /**
   * Check current notification permission status
   * @returns {Promise<Object>} Permission status
   */
  checkPermissions: async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return {
        granted: status === 'granted',
        status,
      };
    } catch (error) {
      console.error('Error checking notification permissions:', error);
      return {
        granted: false,
        status: 'error',
        error,
      };
    }
  },

  /**
   * Schedule a notification from the NOTIFICATION_TYPES registry
   * @param {string} typeId - The notification type ID from NOTIFICATION_TYPES
   * @param {Object} options - Optional overrides { hour, minute, title, body, screen }
   * @returns {Promise<Object>} Result with notification ID
   *
   * @example
   * // Schedule with defaults from registry
   * NotificationService.scheduleNotification('training_reminder');
   *
   * // Schedule with custom time
   * NotificationService.scheduleNotification('daily_study_reminder', { hour: 15, minute: 30 });
   *
   * // Schedule with custom message
   * NotificationService.scheduleNotification('training_reminder', {
   *   title: 'Time for Guard Work!',
   *   body: 'Focus on closed guard today'
   * });
   */
  scheduleNotification: async (typeId, options = {}) => {
    try {
      const config = NOTIFICATION_TYPES[typeId];
      if (!config) {
        console.error(`Unknown notification type: ${typeId}`);
        return { success: false, error: `Unknown notification type: ${typeId}` };
      }

      const { granted } = await NotificationService.checkPermissions();
      if (!granted) {
        return { success: false, error: 'Notification permissions not granted' };
      }

      const hour = options.hour ?? config.hour;
      const minute = options.minute ?? config.minute;
      const title = options.title ?? config.title;
      const body = options.body ?? config.body;
      const screen = options.screen ?? config.screen;

      // Validate hour and minute
      if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        return { success: false, error: 'Invalid hour or minute' };
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          ...(Platform.OS === 'android' && { channelId: 'training-reminders' }),
          data: {
            type: typeId,
            screen
          },
        },
        trigger: {
          type: 'daily',
          hour,
          minute,
        },
      });

      console.log(`🔔 Scheduled "${typeId}" notification for ${hour}:${minute.toString().padStart(2, '0')}`);
      return { success: true, notificationId, typeId };
    } catch (error) {
      console.error(`Error scheduling ${typeId} notification:`, error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get all available notification types
   * @returns {Object} The NOTIFICATION_TYPES registry
   */
  getNotificationTypes: () => NOTIFICATION_TYPES,

  /**
   * Schedule a daily training reminder notification
   * @param {number} hour - Hour of day (0-23)
   * @param {number} minute - Minute of hour (0-59)
   * @param {string} customTitle - Optional custom title/header
   * @param {string} customMessage - Optional custom message/body
   * @param {string} screen - Screen to navigate to when notification is tapped (default: 'diary')
   * @returns {Promise<Object>} Result with notification ID
   */
  scheduleTrainingReminder: async (hour = DEFAULT_NOTIFICATION_HOUR, minute = DEFAULT_NOTIFICATION_MINUTE, customTitle = null, customMessage = null, screen = 'diary') => {
    try {
      // Validate hour and minute
      if (typeof hour !== 'number' || hour < 0 || hour > 23) {
        return {
          success: false,
          error: 'Invalid hour: must be a number between 0 and 23',
        };
      }
      if (typeof minute !== 'number' || minute < 0 || minute > 59) {
        return {
          success: false,
          error: 'Invalid minute: must be a number between 0 and 59',
        };
      }

      // First, check permissions
      const { granted } = await NotificationService.checkPermissions();
      if (!granted) {
        return {
          success: false,
          error: 'Notification permissions not granted',
        };
      }

      // Cancel any existing notifications first (skip settings update since we're about to reschedule)
      await NotificationService.cancelAllNotifications(true);

      // Schedule the new notification
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: customTitle || "Have you trained today?",
          body: customMessage || "Don't forget to log your training session!",
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          ...(Platform.OS === 'android' && { channelId: 'training-reminders' }),
          data: {
            type: 'training_reminder',
            screen: screen
          },
        },
        trigger: {
          type: 'daily',
          hour,
          minute,
        },
      });

      // Save settings to AsyncStorage
      await NotificationService.updateNotificationSettings({
        enabled: true,
        hour,
        minute,
        customMessage,
        notificationId,
      });

      return {
        success: true,
        notificationId,
      };
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Schedule a notification with study plan context
   * @param {number} hour - Hour of day (0-23)
   * @param {number} minute - Minute of hour (0-59)
   * @param {string} focusArea - The current study plan focus area
   * @returns {Promise<Object>} Result with notification ID
   */
  scheduleStudyPlanReminder: async (hour, minute, focusArea) => {
    const title = "Study Plan Reminder";
    const message = focusArea
      ? `Time to practice: ${focusArea}`
      : "Your study plan is waiting. Let's train!";

    return await NotificationService.scheduleTrainingReminder(hour, minute, title, message);
  },

  /**
   * Schedule daily study reminder at 4 PM
   * "Get ahead of your competition - Study before your next training session"
   * @returns {Promise<Object>} Result with notification ID
   */
  scheduleDailyStudyReminder: async () => {
    return await NotificationService.scheduleNotification('daily_study_reminder');
  },

  /**
   * Setup notifications during onboarding (silent, non-intrusive)
   * Requests permissions and schedules daily reminders automatically
   * @returns {Promise<Object>} Result with success status and permission info
   */
  setupNotificationsOnboarding: async () => {
    try {
      // Request permissions
      const { granted } = await NotificationService.requestPermissions();

      if (!granted) {
        // Don't show error alert during onboarding, just return status
        console.log('Notification permissions not granted during onboarding');
        return {
          success: false,
          permissionDenied: true,
          message: 'Permissions not granted'
        };
      }

      // Schedule training reminder at 8pm
      const trainingResult = await NotificationService.scheduleTrainingReminder(
        DEFAULT_NOTIFICATION_HOUR,
        DEFAULT_NOTIFICATION_MINUTE
      );

      // Schedule daily study reminder at 4pm
      const studyResult = await NotificationService.scheduleNotification('daily_study_reminder');

      if (trainingResult.success || studyResult.success) {
        console.log('Notifications scheduled successfully during onboarding');
        return {
          success: true,
          permissionGranted: true,
          message: 'Notifications enabled (8:00 PM training reminder, 4:00 PM study reminder)'
        };
      } else {
        return {
          success: false,
          permissionGranted: true,
          error: trainingResult.error || studyResult.error
        };
      }
    } catch (error) {
      console.error('Error setting up notifications during onboarding:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Cancel all scheduled notifications
   * @param {boolean} skipSettingsUpdate - Skip updating settings (used when rescheduling)
   * @returns {Promise<Object>} Success status
   */
  cancelAllNotifications: async (skipSettingsUpdate = false) => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();

      // Update settings to reflect disabled state (unless skipped)
      if (!skipSettingsUpdate) {
        const settings = await NotificationService.getNotificationSettings();
        if (settings) {
          await NotificationService.updateNotificationSettings({
            ...settings,
            enabled: false,
            notificationId: null,
          });
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error canceling notifications:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Get current notification settings from AsyncStorage
   * @returns {Promise<Object|null>} Settings object or null
   */
  getNotificationSettings: async () => {
    try {
      const settingsJson = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      return settingsJson ? JSON.parse(settingsJson) : null;
    } catch (error) {
      console.error('Error getting notification settings:', error);
      return null;
    }
  },

  /**
   * Update notification settings in AsyncStorage
   * @param {Object} settings - Settings to save
   * @returns {Promise<Object>} Success status
   */
  updateNotificationSettings: async (settings) => {
    try {
      await AsyncStorage.setItem(
        NOTIFICATION_SETTINGS_KEY,
        JSON.stringify({
          ...settings,
          lastUpdated: new Date().toISOString(),
        })
      );
      return { success: true };
    } catch (error) {
      console.error('Error updating notification settings:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Get all scheduled notifications
   * @returns {Promise<Array>} Array of scheduled notifications
   */
  getAllScheduledNotifications: async () => {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  },

  /**
   * Format time for display (e.g., "6:00 PM")
   * @param {number} hour - Hour (0-23)
   * @param {number} minute - Minute (0-59)
   * @returns {string} Formatted time string
   */
  formatTime: (hour, minute) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    const displayMinute = minute.toString().padStart(2, '0');
    return `${displayHour}:${displayMinute} ${period}`;
  },

  /**
   * Initialize notification service - restore settings and reschedule if needed
   * @returns {Promise<Object>} Initialization result
   */
  initialize: async () => {
    try {
      const settings = await NotificationService.getNotificationSettings();

      if (settings && settings.enabled) {
        // Check if notifications are still scheduled
        const scheduled = await NotificationService.getAllScheduledNotifications();

        if (scheduled.length === 0) {
          // Re-schedule if settings exist but no notifications are scheduled
          console.log('Re-scheduling notifications from saved settings');
          await NotificationService.scheduleTrainingReminder(
            settings.hour,
            settings.minute,
            settings.customMessage
          );
          // Also re-schedule daily study reminder
          await NotificationService.scheduleNotification('daily_study_reminder');
        }
      }

      return { success: true, settings };
    } catch (error) {
      console.error('Error initializing notification service:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Get Expo push token for this device
   * @returns {Promise<Object>} Object with token or error
   */
  getPushToken: async () => {
    try {
      // Check if running on physical device
      if (!Device.isDevice) {
        console.warn('Push notifications only work on physical devices, not simulators');
        return {
          success: false,
          error: 'Must use physical device for push notifications'
        };
      }

      // Get the token that uniquely identifies this device
      const { data: token } = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      });

      if (!token) {
        return {
          success: false,
          error: 'Failed to get push token'
        };
      }

      // Store token locally
      await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);

      return {
        success: true,
        token,
      };
    } catch (error) {
      console.error('Error getting push token:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Register push token with Supabase backend
   * @param {string} userId - The authenticated user ID
   * @returns {Promise<Object>} Success status
   */
  registerPushToken: async (userId) => {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // First check permissions
      const { granted } = await NotificationService.checkPermissions();
      if (!granted) {
        console.log('Push notifications permission not granted');
        return {
          success: false,
          error: 'Notification permissions not granted'
        };
      }

      // Get push token
      const tokenResult = await NotificationService.getPushToken();
      if (!tokenResult.success) {
        return tokenResult;
      }

      const pushToken = tokenResult.token;
      const deviceType = Platform.OS; // 'ios' or 'android'

      // Send token to Supabase
      const { data, error } = await supabase
        .from('push_tokens')
        .upsert({
          user_id: userId,
          push_token: pushToken,
          device_type: deviceType,
          updated_at: new Date().toISOString(),
          last_used_at: new Date().toISOString(),
        }, {
          onConflict: 'push_token',
          ignoreDuplicates: false
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving push token to Supabase:', error);
        return {
          success: false,
          error: error.message
        };
      }

      console.log('Push token registered successfully:', pushToken);
      return {
        success: true,
        token: pushToken,
        data
      };
    } catch (error) {
      console.error('Error registering push token:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Unregister push token (call on logout)
   * @param {string} userId - The authenticated user ID
   * @returns {Promise<Object>} Success status
   */
  unregisterPushToken: async (userId) => {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Get stored token
      const storedToken = await AsyncStorage.getItem(PUSH_TOKEN_KEY);
      
      if (!storedToken) {
        return { success: true }; // No token to unregister
      }

      // Remove from Supabase
      const { error } = await supabase
        .from('push_tokens')
        .delete()
        .eq('user_id', userId)
        .eq('push_token', storedToken);

      if (error) {
        console.error('Error removing push token from Supabase:', error);
      }

      // Remove from local storage
      await AsyncStorage.removeItem(PUSH_TOKEN_KEY);

      return { success: true };
    } catch (error) {
      console.error('Error unregistering push token:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Schedule smart diary reminder - notifies at 8pm only if user hasn't logged today
   * @returns {Promise<Object>} Result with notification ID
   */
  scheduleSmartDiaryReminder: async () => {
    try {
      const { granted } = await NotificationService.checkPermissions();
      if (!granted) {
        const permResult = await NotificationService.requestPermissions();
        if (!permResult.granted) {
          return { success: false, error: 'Notification permissions not granted' };
        }
      }

      // Cancel existing diary reminders first
      await NotificationService.cancelAllNotifications(true);

      // Schedule 8pm reminder
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: NOTIFICATION_TYPES.training_reminder.title,
          body: NOTIFICATION_TYPES.training_reminder.body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          ...(Platform.OS === 'android' && { channelId: 'training-reminders' }),
          data: {
            type: 'training_reminder',
            screen: 'diary'
          },
        },
        trigger: {
          type: 'daily',
          hour: DEFAULT_NOTIFICATION_HOUR,
          minute: DEFAULT_NOTIFICATION_MINUTE,
        },
      });

      // Save settings
      await NotificationService.updateNotificationSettings({
        enabled: true,
        type: 'training_reminder',
        hour: DEFAULT_NOTIFICATION_HOUR,
        minute: DEFAULT_NOTIFICATION_MINUTE,
        notificationId,
      });

      console.log('🔔 Smart diary reminder scheduled for 8pm');
      return { success: true, notificationId };
    } catch (error) {
      console.error('Error scheduling smart diary reminder:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Cancel today's diary reminder and reschedule for tomorrow
   * (call when user logs an entry)
   * @returns {Promise<Object>} Success status
   */
  cancelTodaysDiaryReminder: async () => {
    try {
      // Cancel all scheduled notifications
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('🔔 Diary reminder canceled - user logged entry today');

      // Mark that we canceled for today
      const today = new Date().toISOString().split('T')[0];
      await AsyncStorage.setItem('diary_reminder_canceled_date', today);

      // Immediately reschedule the daily notification so it fires tomorrow
      // (and every day after) even if user doesn't open the app
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: NOTIFICATION_TYPES.training_reminder.title,
          body: NOTIFICATION_TYPES.training_reminder.body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          ...(Platform.OS === 'android' && { channelId: 'training-reminders' }),
          data: {
            type: 'training_reminder',
            screen: 'diary'
          },
        },
        trigger: {
          type: 'daily',
          hour: DEFAULT_NOTIFICATION_HOUR,
          minute: DEFAULT_NOTIFICATION_MINUTE,
        },
      });

      console.log('🔔 Rescheduled daily reminder for tomorrow and beyond');
      return { success: true, rescheduledId: notificationId };
    } catch (error) {
      console.error('Error canceling diary reminder:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Check if user has logged today and update reminder accordingly
   * @param {string} userId - The authenticated user ID
   * @returns {Promise<Object>} Result with action taken
   */
  checkAndUpdateDiaryReminder: async (userId) => {
    try {
      if (!userId) {
        return { success: false, error: 'User ID required' };
      }

      const today = new Date().toISOString().split('T')[0];

      // Import TrainingLogService dynamically to avoid circular dependency
      const { TrainingLogService } = await import('./TrainingLogService');
      const { hasEntry } = await TrainingLogService.hasEntryForToday(userId);

      if (hasEntry) {
        // Check if we already canceled for today (avoid duplicate work)
        const canceledDate = await AsyncStorage.getItem('diary_reminder_canceled_date');
        if (canceledDate === today) {
          return { success: true, action: 'none', reason: 'already_canceled_today' };
        }
        // User logged today - cancel today's reminder (will auto-reschedule for tomorrow)
        await NotificationService.cancelTodaysDiaryReminder();
        return { success: true, action: 'canceled', reason: 'entry_exists' };
      } else {
        // User hasn't logged today - ensure notification is scheduled
        const scheduled = await NotificationService.getAllScheduledNotifications();
        if (scheduled.length === 0) {
          // No notification scheduled - schedule one
          await NotificationService.scheduleSmartDiaryReminder();
          return { success: true, action: 'scheduled', reason: 'no_entry_today' };
        }
        return { success: true, action: 'none', reason: 'reminder_already_scheduled' };
      }
    } catch (error) {
      console.error('Error checking diary reminder:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get stored push token from local storage
   * @returns {Promise<string|null>} Stored token or null
   */
  getStoredPushToken: async () => {
    try {
      return await AsyncStorage.getItem(PUSH_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting stored push token:', error);
      return null;
    }
  },
};

export default NotificationService;
