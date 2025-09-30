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

  // Add different rendering for initial app loading vs regular loading
  if (isInitialLoading) {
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

  // Regular loading animation (during API calls)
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
    backgroundColor: 'rgb(255, 255, 255)', // Solid background for initial loading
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
    backgroundColor: 'rgba(142, 173, 234, 0.7)',
    zIndex: 999,
  },
  
  // Base content layout
  contentLayout: {
    width: '100%',
    height: '80%',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  
  // Horizontal layout (default for tablets/desktop)
  horizontalLayout: {
    flexDirection: 'row',
  },
  
  // Vertical layout (for mobile)
  verticalLayout: {
    flexDirection: 'column',
  },
  
  // Left container styles
  leftContainer: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    backgroundColor: 'rgba(21, 52, 109, 0.0)'
  },
  
  // Mobile adaptations
  mobileImageContainer: {
    width: '100%',
    height: '20%',
    marginBottom: 5,
  },
  
  mobileAuthorImage: {
    width: '50%',
    height: '90%',
  },
  
  authorImage: {
    width: '100%',
    height: '70%',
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
    backgroundColor: 'rgba(21, 52, 109, 0.0)'
  },
  
  mobileTextContainer: {
    width: '100%',
    height: '30%',
    marginTop: 0,
    marginBottom: 10,
    paddingTop: 0,
  },
  
  // Right container styles  
  rightContainer: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(21, 52, 109, 0.0)'
  },
  
  mobileAnimationContainer: {
    width: '100%',
    height: '55%',
    paddingTop: 20,
  },
  
  animation: {
    width: '100%',
    height: '100%',
  },
  
  mobileAnimation: {
    width: '200%',
    height: '200%',
  },
  
  // Text styles
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
    paddingVertical: 10,
  },
  
  authorName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  }
});

export default LoadingAnimation;