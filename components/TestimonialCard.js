import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../theme/Colors';
import { Star, User } from 'lucide-react-native';

const TestimonialCard = ({ quote, author, belt, rating = 5, image, borderColor, subtitle, authorColor, separator, glow, imageScale }) => {
    return (
        <View style={[
            styles.card,
            borderColor && { borderColor },
            glow && {
                shadowColor: borderColor || Colors.red,
                shadowOffset: { width: 0, height: 0 }, // Center the glow
                shadowOpacity: 0.8, // Slightly reduced to look smoother
                shadowRadius: 15, // Increased radius for better diffusion
                elevation: 10,
            }
        ]}>
            <View style={styles.header}>
                <View style={[styles.avatarContainer, borderColor && { borderColor }]}>
                    {image ? (
                        <Image
                            source={image}
                            style={[
                                styles.avatarImage,
                                imageScale && { transform: [{ scale: imageScale }] }
                            ]}
                        />
                    ) : (
                        <User size={20} color={Colors.white} />
                    )}
                </View>
                <View style={styles.ratingContainer}>
                    {[...Array(rating)].map((_, i) => (
                        <Star key={i} size={12} color={Colors.premium} fill={Colors.premium} style={{ marginRight: 2 }} />
                    ))}
                </View>
            </View>

            <Text style={styles.quoteText}>"{quote}"</Text>

            <View style={styles.authorContainer}>
                <View style={{ alignItems: 'flex-start' }}>
                    <Text style={styles.authorText}>
                        <Text style={authorColor ? { color: authorColor, fontWeight: 'bold' } : {}}>{author}</Text>
                        {separator !== undefined ? separator : ", "}
                        <Text style={styles.beltText}>{belt}</Text>
                    </Text>
                    {subtitle && (
                        <Text style={[styles.authorText, styles.subtitleText]}>{subtitle}</Text>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.medium, // Dark card background
        borderRadius: 12,
        padding: 12, // Reduced from 16
        borderWidth: 1,
        borderColor: Colors.darkGrey,
        width: 280, // Fixed width for carousel consistency
        height: 180, // Fixed height to prevent row expansion
        marginRight: 12,
        // Shadow for iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        // Elevation for Android
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6, // Reduced from 12
        alignItems: 'center',
    },
    avatarContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.darkGrey,
        overflow: 'hidden', // Ensure image stays within circle
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    ratingContainer: {
        flexDirection: 'row',
    },
    quoteText: {
        color: Colors.white,
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 4, // Reduced from 8
        fontStyle: 'italic',
    },
    authorContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'flex-start', // Align back to top to handle multi-line
    },
    authorText: {
        color: Colors.grey,
        fontSize: 12,
    },
    beltText: {
        fontWeight: 'bold',
        fontStyle: 'italic',
    },
    subtitleText: {
        fontWeight: 'bold',
        fontStyle: 'italic',
    },
});

export default TestimonialCard;
