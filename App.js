// App.js - Use mock login buttons, comment out real components
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, Modal } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import Logo from './assets/images/logo.png';
import { useDevMode } from './components/hooks/useDevMode';
import LoadingAnimation from './components/LoadingAnimation';
import HomePage from './components/HomePage';

// ✅ COMMENT OUT REAL LOGIN COMPONENTS FOR NOW
// import AppleLogin from './components/AppleLogin';
// import GoogleLogin from './components/GoogleLogin';
// import SubscriptionScreen from './components/SubscriptionScreen';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [user, setUser] = useState(null);

  // ✅ ADD DEBUG LOGGING FOR useDevMode
  console.log('🔍 About to call useDevMode...');
  const devModeValues = useDevMode();
  console.log('✅ useDevMode returned:', Object.keys(devModeValues));

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    
    return () => clearTimeout(timer);
  }, []);

  // ✅ MOCK LOGIN FUNCTION
  const handleMockLogin = (provider) => {
    console.log(`🎭 Mock ${provider} login`);
    setUser({
      id: `mock-${provider}-user`,
      email: `mock@${provider}.com`,
      name: `Mock ${provider} User`,
      provider: provider
    });
    setIsAuthenticated(true);
  };

  // ✅ HANDLE LOGOUT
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
    <View style={{ flex: 1 }}>
      {/* ✅ HAMBURGER BUTTON WITH SAFE ACCESS */}
      <TouchableOpacity 
        style={{ 
          position: 'absolute', 
          top: 60, 
          left: 20, 
          zIndex: 100,
          width: 35,
          height: 30,
          justifyContent: 'space-around',
          backgroundColor: 'rgba(179, 41, 34, 0.2)', // Red theme
          borderRadius: 6,
          paddingVertical: 6,
          paddingHorizontal: 5,
        }}
        onPress={() => {
          console.log('🍔 Hamburger menu opening');
          setIsMenuVisible(true);
        }}
      >
        <View style={{ width: 22, height: 2.5, backgroundColor: '#B32922', borderRadius: 1 }} />
        <View style={{ width: 22, height: 2.5, backgroundColor: '#B32922', borderRadius: 1 }} />
        <View style={{ width: 22, height: 2.5, backgroundColor: '#B32922', borderRadius: 1 }} />
      </TouchableOpacity>

      {/* ✅ SETTINGS MODAL WITH SAFE ACCESS */}
      <Modal
        visible={isMenuVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsMenuVisible(false)}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center' 
        }}>
          <View style={{ 
            backgroundColor: 'white', 
            padding: 30, 
            borderRadius: 10, 
            width: '80%' 
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' }}>
              Settings
            </Text>
            
            <TouchableOpacity 
              style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' }}
              onPress={() => {
                if (devModeValues?.toggleDevMode) {
                  devModeValues.toggleDevMode();
                }
                setIsMenuVisible(false);
              }}
            >
              <Text style={{ fontSize: 16 }}>
                Dev Mode: {devModeValues?.isDevMode 
                  ? `🟢 ON (Testing: ${devModeValues?.freeResponsesUsed || 0}/${devModeValues?.FREE_RESPONSE_LIMIT || 3} used)` 
                  : '🔴 OFF (Production: Unlimited)'
                }
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={{ backgroundColor: '#B32922', padding: 15, borderRadius: 8, marginTop: 20 }} // Red theme
              onPress={() => setIsMenuVisible(false)}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Logo section */}
      <View style={{ 
        flex: 1,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <Image source={Logo} style={{ width: 180, height: 180 }} resizeMode="contain" />
        <Text style={{ fontSize: 16, marginTop: 10, color: '#666' }}>SubmissionSensAI</Text>
        
        {devModeValues?.isDevMode && (
          <Text style={{ fontSize: 12, marginTop: 5, color: '#B32922', fontWeight: 'bold' }}>
            DEV MODE - TESTING SUBSCRIPTION FLOW
          </Text>
        )}
      </View>

      {/* Login buttons section */}
      <View style={{ 
        flex: 1,
        backgroundColor: '#B32922',
        padding: 20,
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <View style={{ marginTop: 20 }}>
          <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 }}>Ask a BJJ</Text>
          <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 }}>Question.</Text>
          <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 }}>Get an Answer.</Text>
          <Text style={{ color: 'white', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 }}>With a GIF.</Text>
        </View>
        
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          {/* ✅ ALWAYS USE MOCK LOGIN BUTTONS FOR NOW */}
          <TouchableOpacity 
            style={{ 
              backgroundColor: '#000', 
              padding: 15, 
              borderRadius: 8, 
              minWidth: 280, 
              alignItems: 'center', 
              marginVertical: 8 
            }}
            onPress={() => handleMockLogin('apple')}
          >
            <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
              Continue with Apple {devModeValues?.isDevMode ? '(Mock)' : ''}
            </Text>
          </TouchableOpacity>
          
          {/* ✅ FIX THE GOOGLE BUTTON - PROPERLY CLOSE THE TOUCHABLEOPACITY */}
          <TouchableOpacity 
            style={{ 
              backgroundColor: '#4285f4', 
              padding: 15, 
              borderRadius: 8, 
              minWidth: 280, 
              alignItems: 'center', 
              marginVertical: 8 
            }}
            onPress={() => handleMockLogin('google')}
          >
            <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
              Continue with Google {devModeValues?.isDevMode ? '(Mock)' : ''}
            </Text>
          </TouchableOpacity>

          {/* ✅ COMMENTED OUT REAL LOGIN COMPONENTS */}
          {/* {isDevMode ? (
            <></>
              <TouchableOpacity onPress={() => handleMockLogin('apple')}>
                <Text>Mock Apple Login</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleMockLogin('google')}>
                <Text>Mock Google Login</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <AppleLogin 
                onSuccess={handleLoginSuccess}
                onError={handleLoginError}
                style={{ marginVertical: 8 }}
              />
              <GoogleLogin 
                onSuccess={handleLoginSuccess}
                onError={handleLoginError}
                style={{ marginVertical: 8 }}
              />
            </>
          )} */}
        </View>
      </View>
    </View>
  );
}