import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Text, Dimensions, useWindowDimensions, Keyboard } from 'react-native';
import { getRandomQuote } from './quotes';

// Temporarily comment out problematic image requires
// const defaultImage = require('../assets/quote-images/Picture1.png');

export default function LoadingAnimation({ isInitialLoading = false }) {
  const [currentQuote, setCurrentQuote] = React.useState(null);
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();

  useEffect(() => {
    const quote = getRandomQuote();
    setCurrentQuote(quote);

    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  const availableHeight = windowHeight - keyboardHeight;

  return (
    <View style={[styles.overlay, { height: availableHeight }]}>
      <View style={styles.container}>
        {isInitialLoading ? (
          // Initial loading - temporarily remove problematic image
          <View style={styles.initialContent}>
            {/* Temporarily comment out the problematic gif */}
            <Image
              source={require('../assets/images/loading-animation.aep_AME/opening-animation.gif')}
              style={[styles.initialGif, { maxWidth: windowWidth * 0.8 }]}
              resizeMode="contain"
            />
            
          </View>
        ) : (
          // Regular loading
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              {/* Temporarily comment out the problematic gif */}
              <Image
                source={require('../assets/images/loading-animation.aep_AME/logo_2.gif')}
                style={[styles.logo, { maxWidth: windowWidth * 0.6 }]}
                resizeMode="contain"
              />
              
              {/* Simple text loading indicator instead */}
            </View>
            
            {currentQuote && (
              <View style={styles.quoteContainer}>
                <Text style={styles.quote}>"{currentQuote.text}"</Text>
                <Text style={styles.author}>- {currentQuote.author}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  initialContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  initialGif: {
    width: 300,
    height: 200,
  },
  logo: {
    width: 2000,
    height: 800,
  },
  quoteContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 10,
    maxWidth: '90%',
    alignItems: 'center',
  },
  quote: {
    fontSize: 16,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 10,
    color: 'white',
    lineHeight: 22,
  },
  author: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ccc',
  },
});