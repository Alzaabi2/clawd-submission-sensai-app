import React, { memo, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useThemeColors } from '../theme/Colors';

const DrillsScreen = memo(({ _enlargedGifUrl, _setEnlargedGifUrl }) => {
    const colors = useThemeColors();
    
    // Drill data with GIFs
    const drills = [
        {
            id: 1,
            name: 'Collar Tie Grip Breaking Drill',
            description: 'Basic drill for breaking collar tie grips',
            duration: '5 minutes',
            difficulty: 'Beginner',
            gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222457/submission_sensai/3.Grips%20And%20Grip%20Breaking_204_213.gif'
        },
        {
            id: 2,
            name: 'Arm Drag Takedown Drill',
            description: 'High percentage takedown from double wrist grip',
            duration: '10 minutes',
            difficulty: 'Beginner',
            gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222553/submission_sensai/6.D-1%20Killer%20Takedown_519_544.gif'
        },
        {
            id: 3,
            name: 'Knee on Belly Side-to Side Drills',
            description: 'Drills to practice moving dynamically from knee on belly position',
            duration: '8 minutes',
            difficulty: 'Intermediate',
            gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277610/submission_sensai/108.Arm%20Bar%20From%20Knee%20On%20Belly%20Position_13_21.gif'
        },
        {
            id: 4,
            name: 'Triangle, Armbar, Omoplata Drills From Closed Guard',
            description: 'Chaining attacks from closed guard',
            duration: '12 minutes',
            difficulty: 'Advanced',
            gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757720574/submission_sensai/40.Arm%20Bar%2C%20Triangle%2C%20Omaplata%20Review%20into%203%20Brothers%20Drill_86_95.gif'
        },
        {
            id: 5,
            name: 'Granby Roll from Turtle',
            description: 'Intermediate escape and movement technique (can be practiced solo)',
            duration: '15 minutes',
            difficulty: 'Intermediate',
            gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277894/submission_sensai/98.Turtle%20Bottom%20Basics%20Roll%20Out_92_99.gif'
        }
    ];
    
    // Preload images for faster loading
    useEffect(() => {
        drills.forEach(drill => {
            if (drill.gifUrl) {
                Image.prefetch(drill.gifUrl).catch(err => 
                    console.error('Failed to preload image:', drill.gifUrl, err)
                );
            }
        });
    }, []);
    
    const handleDrillPress = (drill) => {
        Alert.alert(
            drill.name,
            `Start ${drill.name} drill?\n\nDuration: ${drill.duration}\nDifficulty: ${drill.difficulty}\n\n${drill.description}`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Start Drill', onPress: () => console.log(`Starting ${drill.name} drill`) }
            ]
        );
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'Beginner': return '#4CAF50';
            case 'Intermediate': return '#FF9800';
            case 'Advanced': return '#F44336';
            default: return colors.primary;
        }
    };

    const EXTRA_BOTTOM_SPACE = 60;

    const renderDrillItem = ({ item, index }) => {
        const isLast = index === drills.length - 1;
        return (
        <View style={[styles.drillCard(colors), isLast && { marginBottom: EXTRA_BOTTOM_SPACE }]}>
            <View style={styles.gifContainer}>
                <Image
                    source={
                        item.gifUrl
                            ? { uri: item.gifUrl }
                            : require('../assets/images/loading-animation.aep_AME/logo_2.gif')
                    }
                    style={styles.drillGif}
                    resizeMode="contain"
                />
            </View>
            
            <View style={styles.headerRow}>
                <Text style={styles.drillName(colors)}>
                    {item.name}
                </Text>
                {item.difficulty && (
                    <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) }]}>
                        <Text style={styles.difficultyText}>
                            {item.difficulty}
                        </Text>
                    </View>
                )}
            </View>
            
            <Text style={styles.description(colors)}>
                {item.description}
            </Text>
            
            <View style={styles.footerRow}>
                {item.duration && (
                    <Text style={styles.duration(colors)}>
                        Duration: {item.duration}
                    </Text>
                )}
                <TouchableOpacity
                    style={styles.startButton(colors)}
                    onPress={() => handleDrillPress(item)}
                >
                    <Text style={styles.startButtonText(colors)}>
                        Start Drill
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

    return (
        <View style={styles.container(colors)}>
            <View style={styles.header}>
                <Text style={styles.title(colors)}>
                    BJJ Drills
                </Text>
                <Text style={styles.subtitle(colors)}>
                    Practice these fundamental drills to improve your technique
                </Text>
            </View>
            
            <FlatList
                data={drills}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                removeClippedSubviews={true}
                maxToRenderPerBatch={3}
                windowSize={8}
                initialNumToRender={3}
                updateCellsBatchingPeriod={100}
                renderItem={renderDrillItem}
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: (colors) => ({
        flex: 1,
        backgroundColor: colors.background,
    }),
    header: {
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    title: (colors) => ({
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
    }),
    subtitle: (colors) => ({
        fontSize: 14,
        color: colors.secondaryText,
        textAlign: 'center',
        marginTop: 8,
    }),
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    drillCard: (colors) => ({
        backgroundColor: colors.card,
        marginBottom: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    }),
    gifContainer: {
        marginBottom: 12,
    },
    drillGif: {
        width: '100%',
        height: 200,
        borderRadius: 10,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    drillName: (colors) => ({
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
        flex: 1,
    }),
    difficultyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    difficultyText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    description: (colors) => ({
        fontSize: 14,
        color: colors.secondaryText,
        marginBottom: 8,
        lineHeight: 20,
    }),
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    duration: (colors) => ({
        fontSize: 12,
        color: colors.secondaryText,
        fontWeight: '500',
    }),
    startButton: (colors) => ({
        backgroundColor: colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    }),
    startButtonText: (colors) => ({
        color: colors.background,
        fontWeight: 'bold',
        fontSize: 14,
    }),
});

DrillsScreen.displayName = 'DrillsScreen';

export default DrillsScreen;
