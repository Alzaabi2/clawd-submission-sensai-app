import React from 'react'
import { Platform, StyleSheet } from 'react-native'
import * as AppleAuthentication from 'expo-apple-authentication'
import { supabase } from '../utils/supabase'

export default function AppleAuth({ onLoginSuccess }) {
  if (Platform.OS === 'ios')
    return (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={12}
          style={styles.appleButton}
          onPress={async () => {
          try {
            const credential = await AppleAuthentication.signInAsync({
              requestedScopes: [
                AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
                AppleAuthentication.AppleAuthenticationScope.EMAIL,
              ],
            })
            // Sign in via Supabase Auth.
            if (credential.identityToken) {
              const {
                error,
                data: { user },
              } = await supabase.auth.signInWithIdToken({
                provider: 'apple',
                token: credential.identityToken,
                nonce: credential.nonce,
              })
              console.log("c")
              console.log(JSON.stringify({ error, user }, null, 2))
              if (!error) {
                console.log('Login successful!')
                onLoginSuccess && onLoginSuccess()
              }
            } else {
              throw new Error('No identityToken.')
            }
          } catch (e) {
            if (e.code === 'ERR_REQUEST_CANCELED') {
              // handle that the user canceled the sign-in flow
              console.log("a")
            } else {
              // handle other errors
              console.log("b")
            }
          }
        }}
        />
    )
  return <>{/* Implement Android Auth options. */}</>
}

const styles = StyleSheet.create({
  appleButton: {
    width: 280,
    height: 56,
  },
});