// Determine if this is a production build for APNs environment
const isProduction = process.env.EAS_BUILD_PROFILE === 'production';

export default {
  expo: {
    name: 'SubmissionSensAI',
    slug: 'subsensai-app',
    version: '1.1.0',
    orientation: 'portrait',
    icon: './assets/images/logo.png',
    userInterfaceStyle: 'light',
    splash: {
      backgroundColor: '#ffffff',
    },
    platforms: ['ios', 'android', 'web'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.sensai.submission',
      entitlements: {
        'aps-environment': isProduction ? 'production' : 'development',
      },
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        NSPhotoLibraryUsageDescription:
          'We need access to your photo library to let you upload training videos for AI analysis.',
        NSMicrophoneUsageDescription:
          'We need access to your microphone for video recording.',
      },
    },
    android: {
      package: 'com.sensai.submission',
    },
    plugins: [
      [
        'expo-image-picker',
        {
          photosPermission:
            'The app needs to access your photos to analyze your BJJ technique.',
          cameraPermission:
            'The app needs to access your camera to capture your BJJ technique.',
          microphonePermission:
            'The app needs to access your microphone to record audio with your video.',
        },
      ],
      'expo-video',
      [
        'expo-notifications',
        {
          icon: './assets/images/logo.png',
          color: '#B32922',
        },
      ],
    ],
    extra: {
      eas: {
        projectId: 'c32d9365-99c3-4c48-ae4b-8fefdb600af0',
      },
      // Environment variables exposed to the app
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      // Modern publishable key (client-side, safe to expose)
      supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    },
    owner: 'submissionsensai',
  },
  main: 'index.js',
};

