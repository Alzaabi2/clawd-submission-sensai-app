import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions, FlatList } from 'react-native';
import TestimonialCard from './TestimonialCard';

const { width } = Dimensions.get('window');
const CARD_WIDTH = 280;
const CARD_MARGIN = 12;
const TOTAL_CARD_WIDTH = CARD_WIDTH + CARD_MARGIN;

const TestimonialCarousel = ({ testimonials, direction = 'left', speed = 30000, style }) => {
    const scrollX = useRef(new Animated.Value(0)).current;

    // Duplicate data to create seamless loop illusion
    // We need enough items to fill the screen width plus a bit more to ensure smooth looping
    const data = [...testimonials, ...testimonials, ...testimonials];
    const contentWidth = testimonials.length * TOTAL_CARD_WIDTH;

    useEffect(() => {
        const startAnimation = () => {
            // Reset value 
            scrollX.setValue(0);

            Animated.loop(
                Animated.timing(scrollX, {
                    toValue: 1,
                    duration: speed,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        };

        startAnimation();
    }, [scrollX, speed, contentWidth]);

    const translateX = scrollX.interpolate({
        inputRange: [0, 1],
        outputRange: direction === 'left' ? [0, -contentWidth] : [-contentWidth, 0],
    });

    return (
        <View style={[styles.container, style]}>
            <Animated.View
                style={[
                    styles.track,
                    {
                        transform: [{ translateX }],
                        width: data.length * TOTAL_CARD_WIDTH,
                    },
                ]}
            >
                {data.map((item, index) => (
                    <TestimonialCard
                        key={`${item.id}-${index}`}
                        {...item}
                    />
                ))}
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        width: '100%',
        paddingVertical: 40, // Increased to Prevent Glow Cutoff
        marginVertical: -20, // Compensate for padding to maintain visual spacing
    },
    track: {
        flexDirection: 'row',
    },
});

export default TestimonialCarousel;
