import React, { useState, useEffect, useMemo } from 'react';
import { View, Image, Text, StyleSheet, Dimensions, Animated, ScrollView } from 'react-native';
import { Video } from 'expo-av';
import { useThemeColors } from '../theme/Colors';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const StaticGifDisplay = ({
  currentGifUrl,
  topMatches = [],
  isVisible = true,
  style = 'fixed', // 'fixed', 'split', 'floating', 'card'
  onGifPress,
  onActiveMediaChange = () => { }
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
      <Video
        key={`v-${idx}`}
        source={{ uri }}
        style={styles.gifImage}
        resizeMode="contain"
        shouldPlay
        isLooping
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
                scrollEventThrottle={16}
                style={{ width: '100%', height: '100%' }}
              >
                {mediaItems.map((mediaItem, idx) => (
                  <View key={`m-${idx}`} style={{ width: screenWidth, height: '100%' }}>
                    {renderMedia(mediaItem, idx)}
                  </View>
                ))}
              </ScrollView>
              {/* Pagination dots */}
              <View style={styles.dotsContainer}>
                {mediaItems.map((_, idx) => (
                  <View
                    key={`d-${idx}`}
                    style={[styles.dot, { opacity: activeIndex === idx ? 1 : 0.3 }]}
                  />
                ))}
              </View>
            </>
          ) : (
            renderMedia(mediaItems[0], 0)
          )}
          {/* Technique label (top-right) */}
          {Array.isArray(topMatches) && topMatches.length > 0 && (
            <View style={styles.techLabelContainer}>
              <Text style={styles.techLabelText} numberOfLines={1}>
                {topMatches[activeIndex]?.technique || topMatches[activeIndex]?.metadata?.Technique || ''}
              </Text>
            </View>
          )}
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fixedGif: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Split screen style (Option 2) - adjusted for header
  splitContainer: {
    position: 'absolute',
    top: 85, // Position directly below header
    left: 0,
    right: 0,
    height: screenHeight * 0.32, // Slightly more space below the GIF
    backgroundColor: '#000000', // Changed to black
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
  dotsContainer: {
    position: 'absolute',
    bottom: 8,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
  },
  techLabelContainer: {
    position: 'absolute',
    top: 40, // Moved down to avoid header overlap
    left: 0,
    right: 0,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  techLabelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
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
});

export default StaticGifDisplay;
