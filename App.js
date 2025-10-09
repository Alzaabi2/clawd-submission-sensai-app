import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet,
} from 'react-native';
import Svg, { Ellipse, Defs, LinearGradient, Stop } from 'react-native-svg';

import Logo from './assets/images/logo.png';
import { useThemeColors, useThemeSpacing } from './theme/Colors';
import AppleAuth from './components/AppleLogin';
import HomePage from './components/HomePage';
import { supabase } from './utils/supabase';
import LoadingSpinner from './components/LoadingSpinner';

const BackgroundElement = () => (
  <Svg
    width={'100%'}
    height={556}
    fill="none"
    style={styles.backgroundElement}
  >
    <Ellipse cx={197} cy={305} fill="url(#a)" rx={446} ry={305} />
    <Defs>
      <LinearGradient
        id="a"
        x1={197}
        x2={197}
        y1={0}
        y2={1438}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#B32922" />
        <Stop offset={1} stopColor="#969696" />
      </LinearGradient>
    </Defs>
  </Svg>
);

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Debug logging for rating modal and response counter
  useEffect(() => {
    // Check for existing session on app startup
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error checking session:', error);
        } else if (session) {
          console.log('Existing session found:', session.user.email);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      if (event === 'SIGNED_IN' && session) {
        setIsAuthenticated(true);
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadSavedTechniques = async () => {
    try {
      const saved = await AsyncStorage.getItem('savedTechniques');
      if (saved) {
        setSavedTechniques(JSON.parse(saved));
      }
    } catch (err) {
      console.error('Failed to load saved techniques:', err);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated) {
    return <HomePage onLogout={() => setIsAuthenticated(false)} />;
  }

  return (
    <View style={styles.loginContainer}>
      {/* Top Section - White Background */}
      <View style={styles.topSection}>
        <Image source={Logo} style={styles.loginLogo} resizeMode="contain" />
      </View>
      
      <BackgroundElement />
      
      {/* Bottom Section - Dark Background */}
      <View style={styles.bottomSection}>
        <View style={styles.textContainer}>
          <Text style={styles.mainText}>Ask a BJJ</Text>
          <Text style={styles.mainText}>Question.</Text>
          <Text style={styles.mainText}>Get an Answer.</Text>
          <Text style={styles.mainText}>With a GIF.</Text>
        </View>
        
        <View style={styles.buttonContainer}>
          <AppleAuth onLoginSuccess={() => setIsAuthenticated(true)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: (colors) => ({
    flex: 1,
    backgroundColor: colors.background,
  }),
  loginContainer: {
    flex: 1,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLogo: {
    width: 200,
    height: 200,
    marginBottom: 30,
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 50,
    paddingBottom: 50,
  },
  textContainer: {
    paddingLeft: 50,
  },
  mainText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    lineHeight: 40,
    marginBottom: 8,
  },
  buttonContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  screenWrapper: (colors) => ({
    flex: 1,
    backgroundColor: colors.background,
  }),
  topHeader: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
    alignItems: 'center',
  },
  logoImage: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  title: (colors) => ({
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  }),
  subtitle: (colors) => ({
    fontSize: 16,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 24,
  }),
  backgroundElement: {
    position: 'absolute',
    bottom: -30,
    left: 0,
    zIndex: -1,
  }
});

