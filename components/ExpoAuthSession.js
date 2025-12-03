import React, { useEffect } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { TouchableOpacity, Text } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export default function ExpoAuthSession({ onLoginSuccess }) {
  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: 'YOUR_EXPO_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
    androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    scopes: ['profile', 'email'],
  });

  useEffect(() => {
    if (response?.type === 'success') {
      // You can use response.params.id_token or access_token here
      onLoginSuccess && onLoginSuccess(response);
    }
  }, [response]);

  return (
    <TouchableOpacity
      disabled={!request}
      style={{
        backgroundColor: '#4285F4',
        padding: 12,
        borderRadius: 6,
        alignItems: 'center',
        margin: 10,
      }}
      onPress={() => promptAsync()}
    >
      <Text style={{ color: 'white', fontWeight: 'bold' }}>Sign in with Google</Text>
    </TouchableOpacity>
  );
}