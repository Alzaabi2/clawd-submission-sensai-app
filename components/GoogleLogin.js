import React from 'react'
import {
    GoogleSignin,
    GoogleSigninButton,
    statusCodes,
  } from '@react-native-google-signin/google-signin'
  import { supabase } from '../utils/supabase'
  
  export default function GoogleAuth({ onLoginSuccess }) {
    GoogleSignin.configure({
      scopes: ['https://www.googleapis.com/auth/userinfo.email', 'https://www.googleapis.com/auth/userinfo.profile'],
      iosClientId: "454536589323-8jnklfkk8f8nelk421cln0q9j43rl7m3.apps.googleusercontent.com",
    })
  
    return (
      <GoogleSigninButton
        size={GoogleSigninButton.Size.Wide}
        color={GoogleSigninButton.Color.Dark}
        onPress={async () => {
          try {
            await GoogleSignin.hasPlayServices()
            const userInfo = await GoogleSignin.signIn()
            console.log(userInfo)
            if (userInfo.data.idToken) {
              const { data, error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: userInfo.data.idToken,
              })
              console.log(error, data)
              if (!error) {
                console.log('Login successful!')
                onLoginSuccess && onLoginSuccess()
              }
            } else {
              throw new Error('no ID token present!')
            }
          } catch (error) {
            if (error.code === statusCodes.SIGN_IN_CANCELLED) {
              // user cancelled the login flow
              console.log('a')
            } else if (error.code === statusCodes.IN_PROGRESS) {
              // operation (e.g. sign in) is in progress already
              console.log('b')
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
              // play services not available or outdated
              console.log('c')
            } else {
              console.log('d')
              console.log(error)
              // some other error happened
            }
          }

        }}
      />
    )
  }