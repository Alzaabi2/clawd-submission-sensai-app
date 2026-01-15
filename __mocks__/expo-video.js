import React from 'react';
import { View } from 'react-native';

// Mock VideoView component
export const VideoView = ({ children, ...props }) => {
  return React.createElement(View, { ...props, testID: 'video-view-mock' }, children);
};

// Mock useVideoPlayer hook
export const useVideoPlayer = (source, callback) => {
  const mockPlayer = {
    loop: false,
    muted: true,
    play: jest.fn(),
    pause: jest.fn(),
    seekTo: jest.fn(),
    release: jest.fn(),
  };
  
  // Call the callback with mock player if provided
  if (typeof callback === 'function') {
    callback(mockPlayer);
  }
  
  return mockPlayer;
};

// Mock Video component (for backwards compatibility)
export const Video = ({ children, ...props }) => {
  return React.createElement(View, { ...props, testID: 'video-mock' }, children);
};

export default {
  VideoView,
  useVideoPlayer,
  Video,
};

