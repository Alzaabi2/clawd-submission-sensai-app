import React, { useState, useEffect, useMemo } from 'react';
import { View, Image, Text, StyleSheet, Dimensions, Animated, ScrollView, Keyboard, TouchableOpacity, Pressable } from 'react-native';
import { Bookmark, X } from 'lucide-react-native';
import VideoPlayer from './VideoPlayer';
import { useThemeColors } from '../theme/Colors';

const { width: screenWidth } = Dimensions.get('window');

const StaticGifDisplay = ({
  currentGifUrl,
  topMatches = [],
  isVisible = true,
  style = 'fixed', // 'fixed', 'split', 'floating', 'card'
  onGifPress,
  onActiveMediaChange = () => { },
  onSave,
  allowHide = true,
  isSaved = false // Added prop
}) => {
  const colors = useThemeColors();
  const [fadeAnim] = useState(new Animated.Value(1));
  const [scaleAnim] = useState(new Animated.Value(1));
  const [activeIndex, setActiveIndex] = useState(0);

  // Animation when GIF changes
  useEffect(() => {
    if (currentGifUrl) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.7,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [currentGifUrl]);

  const getContainerStyle = () => {
    switch (style) {
      case 'split':
        return styles.splitContainer;
      case 'floating':
        return styles.floatingContainer(colors);
      case 'card':
        return styles.cardContainer(colors);
      default:
        return styles.fixedContainer;
    }
  };

  const getGifStyle = () => {
    switch (style) {
      case 'split':
        return styles.splitGif;
      case 'floating':
        return styles.floatingGif;
      case 'card':
        return styles.cardGif;
      default:
        return styles.fixedGif;
    }
  };

  // Build media list: prefer topMatches (first 3), fallback to currentGifUrl
  const mediaItems = useMemo(() => {
    if (Array.isArray(topMatches) && topMatches.length > 0) {
      return topMatches
        .slice(0, 3)
        .map(match => {
          const uri = match?.gifUrl || match?.metadata?.cloudinary_link;
          if (!uri) return null;
          return { uri, match };
        })
        .filter(Boolean);
    }

    if (currentGifUrl) {
      return [{ uri: currentGifUrl, match: null }];
    }

    return [];
  }, [topMatches, currentGifUrl]);

  useEffect(() => {
    setActiveIndex(0);
  }, [mediaItems.length]);

  useEffect(() => {
    if (!isVisible) {
      onActiveMediaChange(null);
    }
  }, [isVisible, onActiveMediaChange]);

  useEffect(() => {
    if (!mediaItems.length) {
      onActiveMediaChange(null);
      return;
    }

    const nextIndex = Math.min(activeIndex, mediaItems.length - 1);

    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
      return;
    }

    onActiveMediaChange(mediaItems[nextIndex]);
  }, [activeIndex, mediaItems, onActiveMediaChange]);

  const renderMedia = (mediaItem, idx) => {
    if (!mediaItem) return null;
    const { uri } = mediaItem;
    const isVideo = uri.endsWith('.mp4') || uri.endsWith('.mov') || uri.endsWith('.m4v');
    return isVideo ? (
      <VideoPlayer
        key={`v-${idx}`}
        source={{ uri }}
        style={styles.gifImage}
        resizeMode="contain"
        shouldPlay={true}
        isLooping={true}
        isMuted={true}
      />
    ) : (
      <Image
        key={`i-${idx}`}
        source={{ uri }}
        style={styles.gifImage}
        resizeMode="contain"
        onPress={onGifPress}
      />
    );
  };

  if (!isVisible) {
    return null;
  }

  return (
    <View style={getContainerStyle()}>
      {mediaItems.length > 0 ? (
        <Animated.View
          style={[
            getGifStyle(),
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          {mediaItems.length > 1 ? (
            <>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width);
                  if (index !== activeIndex) setActiveIndex(index);
                }}
                onScrollBeginDrag={Keyboard.dismiss}
                scrollEventThrottle={16}
                style={{ width: '100%', height: '100%' }}
              >
                {mediaItems.map((mediaItem, idx) => (
                  <View key={`m-${idx}`} style={{ width: screenWidth, height: '100%' }}>
                    {renderMedia(mediaItem, idx)}
                  </View>
                ))}
              </ScrollView>

            </>
          ) : (
            renderMedia(mediaItems[0], 0)
          )}

          {/* Top Overlay with Hide and Save Buttons */}
          <View style={styles.topOverlay}>
            {/* Save Button (if provided) */}
            {onSave && (
              <Pressable
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.saveButtonCommon,
                  isSaved
                    ? (pressed ? styles.saveButtonSavedPressed : styles.saveButtonSaved)
                    : (pressed ? styles.saveButtonPressed : styles.saveButtonDefault)
                ]}
                onPress={() => onSave()}
                disabled={false}
              >
                <Bookmark size={14} color={isSaved ? '#1A1A1A' : '#FFF'} fill={isSaved ? '#1A1A1A' : '#FFF'} />
                <Text style={[
                  styles.actionButtonText,
                  isSaved && styles.saveButtonTextSaved
                ]}>{isSaved ? 'Saved' : 'Save'}</Text>
              </Pressable>
            )}

            {/* Hide Button (conditional) */}
            {allowHide && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: 'rgba(0,0,0,0.6)' }]}
                onPress={() => onActiveMediaChange(null)}
              >
                <X size={14} color="#FFF" />
                <Text style={styles.actionButtonText}>Hide</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Bottom Overlay Strip */}
          <View style={styles.bottomOverlay}>
            <View style={styles.dotsContainer}>
              {mediaItems.length > 1 && mediaItems.map((_, idx) => (
                <View
                  key={`d-${idx}`}
                  style={[styles.dot, { opacity: activeIndex === idx ? 1 : 0.3 }]}
                />
              ))}
            </View>

            {Array.isArray(topMatches) && topMatches.length > 0 && (
              <View style={styles.techLabelContainer}>
                <Text style={styles.techLabelText} numberOfLines={1}>
                  {topMatches[activeIndex]?.technique || topMatches[activeIndex]?.metadata?.Technique || ''}
                </Text>
              </View>
            )}
          </View>
        </Animated.View>
      ) : (
        <View style={[getGifStyle(), styles.placeholderContainer(colors)]}>
          <Text style={styles.placeholderText(colors)}>
            Ask a question to see a BJJ technique GIF
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Fixed header style (Option 1)
  fixedContainer: {
    width: '100%',
    height: 250, // Compact height
    zIndex: 10,
    backgroundColor: '#000', // Solid background for video
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fixedGif: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Split screen style (Option 2) - adjusted for header
  splitContainer: {
    width: '100%',
    height: 250, // Constrained height (16:9 approx)
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(179, 41, 34, 0.3)',
  },
  splitGif: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40, // Consistent height for the strip
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Consistent semi-transparent background
    flexDirection: 'row',
    alignItems: 'center', // Vertical optical alignment
    justifyContent: 'space-between',
    paddingHorizontal: 16, // Breathing room
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    minWidth: 40, // Reserve space even if empty to maintain height if needed, though flex handles it
  },
  dot: {
    width: 6, // Slightly refined size
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffffff',
  },
  techLabelContainer: {
    flex: 1, // Take remaining space
    marginLeft: 16, // Separation from dots
    justifyContent: 'center',
  },
  techLabelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600', // Refined weight
    textAlign: 'right',
    letterSpacing: 0.5, // Slight tracking for elegance
  },

  // Floating panel style (Option 3)
  floatingContainer: (colors) => ({
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    height: 200,
    backgroundColor: colors.card,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  }),
  floatingGif: {
    width: '90%',
    height: '90%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Card style (Option 4)
  cardContainer: (colors) => ({
    margin: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  }),
  cardGif: {
    height: 250,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  gifImage: {
    width: '100%',
    height: '100%',
  },

  placeholderContainer: (colors) => ({
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  }),

  placeholderText: (colors) => ({
    color: colors.secondaryText,
    fontSize: 16,
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 20,
  }),
  topOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  saveButtonCommon: {
    marginRight: 8,
  },
  saveButtonDefault: {
    backgroundColor: '#E63946',
  },
  saveButtonPressed: {
    backgroundColor: '#B71C1C',
  },
  saveButtonSaved: {
    backgroundColor: '#E5E5E5',
  },
  saveButtonTextSaved: {
    color: '#1A1A1A',
  },
  saveButtonSavedPressed: {
    backgroundColor: '#CCCCCC',
  },
});

export default StaticGifDisplay;
