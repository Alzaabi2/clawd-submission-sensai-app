import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const RotatingText = ({ words, interval = 2000, style }) => {
    const [index, setIndex] = useState(0);
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const timer = setInterval(() => {
            // Animate out
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: 20, // Move down
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start(() => {
                // Change word
                setIndex((prevIndex) => (prevIndex + 1) % words.length);

                // Reset position to top (for next slide down effect)
                translateY.setValue(-20);

                // Animate in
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
            });
        }, interval);

        return () => clearInterval(timer);
    }, [words, interval, fadeAnim, translateY]);

    return (
        <View style={styles.container}>
            <Animated.Text
                style={[
                    style,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY }],
                    },
                ]}
            >
                {words[index]}
            </Animated.Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 50, // Fixed height to prevent layout shifts
    },
});

export default RotatingText;
