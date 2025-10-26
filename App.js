import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import Svg, { Ellipse, Defs, LinearGradient, Stop } from 'react-native-svg';
import Logo from './assets/images/logo.png';
import { useDevMode } from './components/hooks/useDevMode';
import LoadingAnimation from './components/LoadingAnimation';
import HomePage from './components/HomePage';
import { HamburgerButton } from './components/HamburgerMenu';
import { supabase } from './utils/supabase';
import AppleAuth from './components/AppleLogin';
import GoogleAuth from './components/GoogleLogin';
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

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [user, setUser] = useState(null);
  const [splashElapsed, setSplashElapsed] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);

  // ✅ ADD DEBUG LOGGING FOR useDevMode
  console.log('🔍 About to call useDevMode...');
  const devModeValues = useDevMode();
  console.log('✅ useDevMode returned:', Object.keys(devModeValues));

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashElapsed(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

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
        setSessionChecked(true);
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

  // Keep loading true until both: 3s splash elapsed AND session check finished
  useEffect(() => {
    if (splashElapsed && sessionChecked) {
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }
  }, [splashElapsed, sessionChecked]);

  const handleLogout = () => {
    console.log('👋 User logged out');
    setUser(null);
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return <LoadingAnimation isInitialLoading={true} />;
  }

  if (isAuthenticated) {
    console.log('🏠 Rendering HomePage with props:', Object.keys(devModeValues));
    return (
      <HomePage
        onLogout={handleLogout}
        user={user}
        {...devModeValues} // ✅ ONLY pass devModeValues spread
      />
    );
  }

  return (
    <View style={{ flex: 1 }} >
      <HamburgerButton user={user} isMenuVisible={isMenuVisible} devModeValues={devModeValues} setIsMenuVisible={(v) => setIsMenuVisible(v)} />
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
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

      <BackgroundElement />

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
          <GoogleAuth onLoginSuccess={() => setIsAuthenticated(true)} />
        </View>
      </View>
    </View>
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