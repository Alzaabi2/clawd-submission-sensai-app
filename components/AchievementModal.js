
import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Modal, TouchableOpacity, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { THEME } from '../theme/Theme';

const { width, height } = Dimensions.get('window');

// Import the badge asset
const BADGE_SOURCE = require('../assets/badges/white_belt_first_roll.png');

export const AchievementModal = ({ visible, onClose }) => {
    const scaleAnim = useRef(new Animated.Value(0)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const glowAnim = useRef(new Animated.Value(0.5)).current;

    useEffect(() => {
        if (visible) {
            // Entrance Animation
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 5,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();

            // Continuous Glow Animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowAnim, {
                        toValue: 1,
                        duration: 1500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowAnim, {
                        toValue: 0.5,
                        duration: 1500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    })
                ])
            ).start();
        } else {
            // Reset animations when closed
            scaleAnim.setValue(0);
            opacityAnim.setValue(0);
        }
    }, [visible]);

    const handleDismiss = () => {
        Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
        }).start(() => onClose());
    };

    if (!visible) return null;

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={handleDismiss}
        >
            <View style={styles.overlay}>
                {/* Background Dimmer */}
                <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]} />

                {/* Main Card */}
                <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>

                    {/* Header */}
                    <Text style={styles.headerText}>ACHIEVEMENT UNLOCKED</Text>

                    {/* Badge with Glow */}
                    <View style={styles.badgeContainer}>
                        <Animated.View style={[styles.glow, { opacity: glowAnim }]} />
                        <Image source={BADGE_SOURCE} style={styles.badgeImage} resizeMode="contain" />
                    </View>

                    {/* Title & Description */}
                    <Text style={styles.titleText}>First Roll</Text>
                    <Text style={styles.descriptionText}>
                        You stepped on the virtual mats. The journey of a thousand submissions begins with a single question.
                    </Text>

                    {/* Action Button */}
                    <TouchableOpacity style={styles.button} onPress={handleDismiss}>
                        <Text style={styles.buttonText}>Oss!</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
    },
    container: {
        width: width * 0.85,
        backgroundColor: '#1E2130', // Slightly lighter than pure black for depth
        borderRadius: 24,
        padding: 30,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        shadowColor: '#FFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    headerText: {
        color: '#FFD700', // Gold
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 2,
        marginBottom: 24,
        textTransform: 'uppercase',
    },
    badgeContainer: {
        width: 180,
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    badgeImage: {
        width: '100%',
        height: '100%',
    },
    glow: {
        position: 'absolute',
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        filter: 'blur(20px)', // Note: blur might need special handling on Android, transparency usually enough
    },
    titleText: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    descriptionText: {
        color: '#A0A3BD', // Muted text
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 30,
    },
    button: {
        backgroundColor: THEME.accent,
        paddingVertical: 14,
        paddingHorizontal: 40,
        borderRadius: 30,
        width: '100%',
        alignItems: 'center',
        shadowColor: THEME.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
    }
});
