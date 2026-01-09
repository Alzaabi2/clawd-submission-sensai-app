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

import { API_BASE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config/env';

export default function App() {
  // CRITICAL: Check for missing configuration immediately
  // CRITICAL: Check for missing configuration immediately
  // Relaxed check for debugging crash
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000', padding: 20 }}>
        <Text style={{ color: '#FF3B30', fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>
          Configuration Error
        </Text>
        <Text style={{ color: '#FFF', textAlign: 'center', marginBottom: 10 }}>
          Missing Environment Variables.
        </Text>
        <Text style={{ color: '#AAA', fontSize: 12, fontFamily: 'Courier', marginBottom: 5 }}>
          API: {API_BASE_URL ? 'OK' : 'MISSING'}
        </Text>
        <Text style={{ color: '#AAA', fontSize: 12, fontFamily: 'Courier', marginBottom: 5 }}>
          Supabase URL: {SUPABASE_URL ? 'OK' : 'MISSING'}
        </Text>
        {(!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) && (
          <Text style={{ color: '#FF3B30', marginTop: 20, textAlign: 'center' }}>
            Please rebuild the app with updated secrets.
          </Text>
        )}
      </View>
    );
  }

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [user, setUser] = useState(null);
  const [splashElapsed, setSplashElapsed] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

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
          
          // Check if onboarding is already completed
          try {
            const onboardingData = await AsyncStorage.getItem('userOnboardingData');
            if (onboardingData) {
              setHasCompletedOnboarding(true);
            }
          } catch (e) {
            console.error('Error checking onboarding status:', e);
          }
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
    } catch (error) {
      console.error('Error signing out:', error);
      // Still update local state even if signOut fails
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  if (isLoading) {
    return <LoadingAnimation isInitialLoading={true} />;
  }

  return (
    <RevenueCatProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {isAuthenticated ? (
          hasCompletedOnboarding ? (
            <ChatHomeScreen
              onMenuPress={() => setIsMenuVisible(true)}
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
          <View style={{ flex: 1 }} >
            <HamburgerButton onLogout={handleLogout} user={user} isMenuVisible={isMenuVisible} devModeValues={devModeValues} setIsMenuVisible={(v) => setIsMenuVisible(v)} />
            <View style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <Image source={Logo} style={{ width: 200, height: 200, marginBottom: 30 }} resizeMode="contain" />

              {devModeValues?.isDevMode && (
                <Text style={{ fontSize: 12, marginTop: 5, color: '#B32922', fontWeight: 'bold' }}>
                  DEV MODE - TESTING SUBSCRIPTION FLOW
                </Text>
              )}
            </View>

            {/* <BackgroundElement /> */}

            <View style={{
              flex: 1,
              justifyContent: 'space-between',
              paddingHorizontal: 50,
              paddingBottom: 50
            }}>
              <View style={styles.textContainer}>
                <Text style={styles.mainText}>Ask a BJJ</Text>
                <Text style={styles.mainText}>Question.</Text>
                <Text style={styles.mainText}>Get an Answer.</Text>
                <Text style={styles.mainText}>With a GIF.</Text>
              </View>

              <View style={{ alignItems: 'center', paddingBottom: 20 }}>
                <AppleAuth onLoginSuccess={() => setIsAuthenticated(true)} />
                {/* <GoogleAuth onLoginSuccess={() => setIsAuthenticated(true)} /> */}
              </View>
            </View>
          </View>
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