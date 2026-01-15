import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Text, Dimensions, useWindowDimensions, Keyboard } from 'react-native';
import { getRandomQuote } from './quotes';

const defaultImage = require('../assets/quote-images/Picture1.png'); // Use a known good image
const { height: screenHeight, width: screenWidth } = Dimensions.get('window');

const LoadingAnimation = ({ style, message, isInitialLoading = false }) => {
  // Get real-time dimensions for responsive layout
  const { width: windowWidth } = useWindowDimensions();
  const isMobile = windowWidth < 600; // Threshold to determine mobile layout
  
  // Dismiss keyboard when component mounts
  useEffect(() => {
    Keyboard.dismiss();
    return () => {
      // Optional: Any cleanup code if needed when component unmounts
    };
  }, []);

  // ✅ FIX: Show fullscreen animation for app startup
  if (isInitialLoading) {
    console.log('🎬 LoadingAnimation showing initial loading animation');
    return (
      <View style={[styles.fullscreenContainer, style]}>
        <Image
          source={require('../assets/images/loading-animation.aep_AME/opening-animation.gif')}
          style={styles.fullscreenAnimation}
          resizeMode="contain"
        />
      </View>
    );
  }

  // ✅ FIX: Show regular loading animation for AI responses (when isInitialLoading is false)
  console.log('🎬 LoadingAnimation showing regular loading animation');
  
  try {
    const quoteData = message ? { text: message } : getRandomQuote();
    
    return (
      <View style={[styles.container, style]}>
        <View style={[
          styles.contentLayout, 
          isMobile ? styles.verticalLayout : styles.horizontalLayout
        ]}>
          {/* Left container with fallbacks for everything */}
          <View style={[
            styles.leftContainer, 
            isMobile && styles.mobileImageContainer
          ]}>
            <Image
              source={quoteData && quoteData.image ? quoteData.image : defaultImage}
              style={[
                styles.authorImage,
                isMobile && styles.mobileAuthorImage
              ]}
              resizeMode="cover"
            />
          </View>
          
          {/* Middle container with text */}
          <View style={[
            styles.middleContainer,
            isMobile && styles.mobileTextContainer
          ]}>
            <Text 
              style={styles.loadingText} 
              numberOfLines={isMobile ? 3 : 4} 
              ellipsizeMode="tail"
            >
              {quoteData && typeof quoteData === 'object' ? quoteData.text : String(quoteData || 'Loading...')}
            </Text>
            <Text style={styles.authorName}>
              {quoteData && quoteData.author ? quoteData.author : ''}
            </Text>
          </View>
          
          {/* Right container with animation */}
          <View style={[
            styles.rightContainer,
            isMobile && styles.mobileAnimationContainer
          ]}>
            <Image
              source={require('../assets/images/loading-animation.aep_AME/logo_2.gif')}
              style={[
                styles.animation,
                isMobile && styles.mobileAnimation
              ]}
              resizeMode="contain"
            />
          </View>
        </View>
      </View>
    );
  } catch (error) {
    console.error("LoadingAnimation error:", error);
    return (
      <View style={[styles.container, style]}>
        <Text style={{ color: 'white', fontSize: 16 }}>Loading...</Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  // Add new styles for fullscreen initial loading
  fullscreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgb(255, 255, 255)',
    zIndex: 1000,
  },
  fullscreenAnimation: {
    width: screenWidth * 0.8,
    height: screenHeight * 0.5,
  },
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    zIndex: 999,
  },
  
  // Base content layout
  contentLayout: {
    width: '90%',
    maxWidth: 1200,
    height: '85%',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    padding: 20,
  },
  
  // Horizontal layout (default for tablets/desktop)
  horizontalLayout: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  // Vertical layout (for mobile)
  verticalLayout: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    paddingTop: 40,
  },
  
  // Left container styles
  leftContainer: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  
  // Mobile adaptations
  mobileImageContainer: {
    width: '100%',
    height: '35%',
    flex: 0,
    marginBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  mobileAuthorImage: {
    width: '85%',
    height: '100%',
    aspectRatio: 1,
  },
  
  authorImage: {
    width: '95%',
    height: '90%',
    maxWidth: 500,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'white',
  },
  
  // Middle container styles
  middleContainer: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  
  mobileTextContainer: {
    width: '100%',
    height: '20%',
    flex: 0,
    marginVertical: 15,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  
  // Right container styles  
  rightContainer: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  mobileAnimationContainer: {
    width: '100%',
    height: '40%',
    flex: 0,
    marginTop: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  animation: {
    width: '100%',
    height: '100%',
    maxWidth: 600,
    maxHeight: 600,
  },
  
  mobileAnimation: {
    width: '100%',
    height: '100%',
    maxWidth: 450,
    maxHeight: 450,
  },
  
  // Text styles
  loadingText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
    paddingVertical: 8,
    lineHeight: 22,
  },
  
  authorName: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  }
});

export default LoadingAnimation;