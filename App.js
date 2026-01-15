import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, Image, StyleSheet } from 'react-native';
import { RevenueCatProvider } from './components/RevenueCatProvider';

import Svg, { Ellipse, Defs, LinearGradient, Stop } from 'react-native-svg';
import Logo from './assets/images/logo.png';
import { useDevMode } from './components/hooks/useDevMode';
import LoadingAnimation from './components/LoadingAnimation';

import { HamburgerButton } from './components/HamburgerMenu';
import { supabase } from './utils/supabase';
import AppleAuth from './components/AppleLogin';
import ChatHomeScreen from './components/ChatHomeScreen';
import OnboardingSequence from './components/OnboardingSequence';
import WelcomeScreen from './components/WelcomeScreen';

// import GoogleAuth from './components/GoogleLogin';
//import SubscriptionScreen from './components/SubscriptionScreen';

const BackgroundElement = () => (
  <Svg
    width={'100%'}
    height={556}
    fill="none"
    style={{ position: 'absolute', bottom: -30, left: 0, zIndex: -1 }}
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

import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [user, setUser] = useState(null);
  const [splashElapsed, setSplashElapsed] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  const devModeValues = useDevMode();

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashElapsed(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Check for existing session on app startup
    const checkSession = async () => {
      console.log("hello")
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Error checking session:', error);
        } else if (session) {
          setIsAuthenticated(true);
          setUser(session["user"])
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setSessionChecked(true);
      }
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setIsAuthenticated(true);
        setUser(session["user"])
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setIsGuest(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Keep loading true until both: 3s splash elapsed AND session check finished
  useEffect(() => {
    if (splashElapsed && sessionChecked) {
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }
  }, [splashElapsed, sessionChecked]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      }
      setUser(null);
      setIsAuthenticated(false);
      setIsGuest(false);
    } catch (error) {
      console.error('Error signing out:', error);
      // Still update local state even if signOut fails
      setUser(null);
      setIsAuthenticated(false);
      setIsGuest(false);
    }
  };

  if (isLoading) {
    return <LoadingAnimation isInitialLoading={true} />;
  }

  return (
    <RevenueCatProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {false /* Design Mode Forced */ ? (
          hasCompletedOnboarding ? (
            <ChatHomeScreen
              onMenuPress={() => setIsMenuVisible(true)}
              initialTab={isGuest ? 'chat' : 'home'}
              isGuest={isGuest}
            />
          ) : (
            <OnboardingSequence
              onComplete={async (data) => {
                console.log('Onboarding completed with data:', data);
                try {
                  await AsyncStorage.setItem('userOnboardingData', JSON.stringify(data));
                  console.log('Onboarding data saved to AsyncStorage');
                } catch (e) {
                  console.error('Failed to save onboarding data:', e);
                }
                setHasCompletedOnboarding(true);
              }}
            />
          )
        ) : (
          <WelcomeScreen
            onLoginSuccess={() => setIsAuthenticated(true)}
            onGuestAccess={() => {
              setIsAuthenticated(true);
              setHasCompletedOnboarding(true);
              setIsGuest(true);
            }}
          />
        )}
      </GestureHandlerRootView>
    </RevenueCatProvider>
  );
}

const styles = StyleSheet.create({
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
})