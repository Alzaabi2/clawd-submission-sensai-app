import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, SafeAreaView, Platform, Dimensions } from 'react-native';
import { Colors } from '../theme/Colors';
import TestimonialCarousel from './TestimonialCarousel';
import { testimonialData } from './testimonialData';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from '../utils/supabase';
import RotatingText from './RotatingText';

const { width, height } = Dimensions.get('window');

const ROTATING_WORDS = ["submissions", "escapes", "takedowns", "positions", "feedback", "sweeps", "logging progress", "passes"];

const WelcomeScreen = ({ onLoginSuccess, onGuestAccess }) => {

    const handleAppleLogin = async () => {
        try {
            const credential = await AppleAuthentication.signInAsync({
                requestedScopes: [
                    AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
                    AppleAuthentication.AppleAuthenticationScope.EMAIL,
                ],
            });

            if (credential.identityToken) {
                const {
                    error,
                    data: { user },
                } = await supabase.auth.signInWithIdToken({
                    provider: 'apple',
                    token: credential.identityToken,
                    nonce: credential.nonce,
                });

                if (!error) {
                    onLoginSuccess && onLoginSuccess();
                } else {
                    console.error('Supabase auth error:', error);
                }
            } else {
                throw new Error('No identityToken.');
            }
        } catch (e) {
            if (e.code === 'ERR_REQUEST_CANCELED') {
                // User canceled
            } else {
                console.error('Apple login error:', e);
            }
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>

                {/* Top Spacer */}
                <View style={{ flex: 2 }} />

                {/* 1. Logo */}
                <Image source={require('../assets/logo_home.png')} style={styles.logo} resizeMode="contain" />

                <View style={{ flex: 1 }} />

                {/* 2. App Name */}
                <Text style={styles.appName}>
                    SubmissionSens<Text style={{ color: Colors.red }}>AI</Text>
                </Text>

                <View style={{ flex: 1 }} />

                {/* 3. Hero Text */}
                <View style={styles.heroContainer}>
                    <Text style={styles.heroTitle}>your home for</Text>
                    <RotatingText words={ROTATING_WORDS} style={styles.heroSubtitle} interval={3000} />
                </View>

                <View style={{ flex: 1 }} />

                {/* 4. Carousels */}
                <View style={styles.carouselContainer}>
                    <TestimonialCarousel testimonials={testimonialData} direction="left" speed={80000} />
                </View>

                <View style={{ flex: 1 }} />

                {/* 5. Divider */}
                <View style={styles.divider} />

                {/* Large Gap */}
                <View style={{ flex: 1 }} />

                {/* 6. Action Buttons */}
                <View style={styles.footerContainer}>
                    <TouchableOpacity style={styles.primaryButton} onPress={handleAppleLogin}>
                        <Text style={styles.primaryButtonText}>Continue sign in</Text>
                    </TouchableOpacity>

                    {/* <Text style={styles.separatorText}>or, get straight to business</Text>

                    <TouchableOpacity style={styles.primaryButton} onPress={onGuestAccess}>
                        <Text style={styles.primaryButtonText}>Ask a question</Text>
                    </TouchableOpacity> */}
                </View>

                {/* Bottom Spacer */}
                <View style={{ flex: 2 }} />

            </View>

            {/* Background elements if needed (gradients etc) - The design has a dark background and red glow */}
            {/* For now, solid dark background as per theme */}
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.darkBlue, // Deep dark background
    },
    content: {
        flex: 1,
        alignItems: 'center',
    },
    logo: {
        width: 200,
        height: undefined,
        aspectRatio: 1024 / 802,
        // Removed marginBottom to let justifyContent handle spacing
    },
    appName: {
        fontSize: 38,
        fontWeight: 'bold',
        color: Colors.white,
        letterSpacing: 0.5,
    },
    heroContainer: {
        alignItems: 'center',
    },
    heroTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.white,
    },
    heroSubtitle: {
        fontSize: 28,
        fontWeight: '800',
        color: Colors.red,
        textShadowColor: 'rgba(230, 57, 70, 0.5)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    carouselContainer: {
        width: '100%',
        justifyContent: 'center',
        // Removed paddingVertical to let TestimonialCarousel handle its own height
    },
    divider: {
        height: 4,
        width: '80%',
        backgroundColor: Colors.red,
        borderRadius: 2,
    },
    footerContainer: {
        width: '100%',
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: Colors.red,
        width: '100%',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.red,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        shadowRadius: 10,
        elevation: 10,
    },
    primaryButtonText: {
        color: Colors.white,
        fontSize: 20,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: Colors.grey,
        width: '100%',
        height: 50,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        opacity: 0.9,
    },
    secondaryButtonText: {
        color: Colors.darkBlue,
        fontSize: 16,
        fontWeight: '600',
    },
    separatorText: {
        color: Colors.white,
        fontSize: 14,
        fontStyle: 'italic',
        marginBottom: 12,
        opacity: 0.8,
    },
});
export default WelcomeScreen;
