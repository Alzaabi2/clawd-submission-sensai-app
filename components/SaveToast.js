import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Dimensions } from 'react-native';
import { Check, ArrowRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const SaveToast = ({ visible, onDismiss, onView, onPress, message = "Saved!" }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        if (visible) {
            // Show
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();

            // Hide after 3 seconds
            const timer = setTimeout(() => {
                hide();
            }, 3000);

            return () => clearTimeout(timer);
        } else {
            hide();
        }
    }, [visible]);

    const hide = () => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: 20,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => {
            if (onDismiss) onDismiss();
        });
    };

    if (!visible) return null;

    return (
        <Animated.View style={[
            styles.container,
            {
                opacity: fadeAnim,
                transform: [{ translateY }]
            }
        ]}>
            <Pressable
                style={styles.content}
                onPress={() => {
                    if (onPress) onPress();
                }}
            >
                <View style={styles.leftSection}>
                    <View style={styles.iconContainer}>
                        <Check size={16} color="#E63946" strokeWidth={3} />
                    </View>
                    <Text style={styles.message}>{message}</Text>
                </View>

                {onView && (
                    <Pressable onPress={onView} style={styles.viewButton}>
                        <Text style={styles.viewText}>Collections</Text>
                        <ArrowRight size={14} color="#FFF" />
                    </Pressable>
                )}
            </Pressable>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 40, // Above tab bar if present
        left: 20,
        right: 20,
        backgroundColor: '#E63946', // Red accent
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
        zIndex: 1000,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    message: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    viewButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 6,
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
    viewText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '500',
    },
});

export default SaveToast;
