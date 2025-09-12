import React from 'react';
import { View } from 'react-native';

// Mock Video component
export const Video = ({ children, ...props }) => {
  return React.createElement(View, { ...props, testID: 'video-mock' }, children);
};

// Mock Audio component
export const Audio = {
  setAudioModeAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
};

// Mock other expo-av exports
export default {
  Video,
  Audio,
};
