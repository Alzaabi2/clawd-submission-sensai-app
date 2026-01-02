import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    Image,
    Modal,
    SafeAreaView,
    Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Video } from 'expo-av';
import { X, Share2, Bookmark } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const THEME = {
    background: '#F5F5F7', // Editorial light gray/white feel
    textPrimary: '#1A1A1A',
    textSecondary: '#666666',
    accent: '#E63946',
    card: '#FFFFFF',
};

const TechniqueStudyView = ({ isVisible, onClose, plan = [] }) => {
<<<<<<< HEAD
=======
    const [activeVideoIndex, setActiveVideoIndex] = useState(0);
    const [savedTechniques, setSavedTechniques] = useState([]);

>>>>>>> 3c04f008c4edbfb96180c163a9f9ed05dfe8fb86
    // If no plan or empty, show loading or empty state
    if (!plan || plan.length === 0) {
        return null; // Or a loading spinner
    }

    const handleSaveGif = async (gifUrl, name) => {
        try {
            // Load current saved techniques
            const saved = await AsyncStorage.getItem('savedTechniques');
            const currentSaved = saved ? JSON.parse(saved) : [];
            
            // Check if already saved
            const alreadySaved = currentSaved.some(t => t.gifUrl === gifUrl);
            if (alreadySaved) {
                Alert.alert('Already Saved', 'This technique is already in your collection.');
                return;
            }
            
            const newTechnique = { 
                name: name || 'Saved Technique', 
                gifUrl, 
                date: new Date().toISOString() 
            };
            const updated = [...currentSaved, newTechnique];
            setSavedTechniques(updated);
            await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
            Alert.alert('Saved!', 'Technique saved to your collection.');
        } catch (error) {
            console.error('Error saving technique:', error);
            Alert.alert('Error', 'Failed to save technique. Please try again.');
        }
    };

    return (
        <Modal
            visible={isVisible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <X size={24} color={THEME.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Your Study Plan</Text>
                    <View style={{ width: 24 }} />
                </View>

                <ScrollView
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.introSection}>
                        <Text style={styles.introTitle}>Focus Session</Text>
                        <Text style={styles.introSubtitle}>
                            Based on your recent journal entries, here are the techniques you should drill next.
                        </Text>
                    </View>

                    {plan.map((item, index) => (
                        <View key={index} style={styles.card}>
                            {/* Context Tag */}
                            <View style={styles.contextTagContainer}>
                                <Text style={styles.contextLabel}>RECOMMENDED FOR</Text>
                                <Text style={styles.contextValue}>{item.focusArea}</Text>
                            </View>

                            {/* Full Width Media */}
                            <View style={styles.mediaContainer}>
                                {item.gifUrl && (item.gifUrl.endsWith('.mp4') || item.gifUrl.endsWith('.mov')) ? (
                                    <Video
                                        source={{ uri: item.gifUrl }}
                                        style={styles.media}
                                        resizeMode="cover"
                                        shouldPlay={true}
                                        isLooping
                                        isMuted={true}
                                        useNativeControls={false}
                                    />
                                ) : (
                                    <Image
                                        source={{ uri: item.gifUrl }}
                                        style={styles.media}
                                        resizeMode="cover"
                                    />
                                )}
                            </View>

                            {/* Technique Info */}
                            <View style={styles.cardBody}>
                                <Text style={styles.techniqueTitle}>{item.technique}</Text>
                                {item.description && (
                                    <Text style={styles.techniqueDescription} numberOfLines={3}>
                                        {item.description}
                                    </Text>
                                )}

                                <View style={styles.cardActions}>
                                    <TouchableOpacity 
                                        style={styles.actionButton}
                                        onPress={() => handleSaveGif(item.gifUrl, item.technique)}
                                    >
                                        <Bookmark size={20} color={THEME.textSecondary} />
                                        <Text style={styles.actionText}>Save</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.actionButton}>
                                        <Share2 size={20} color={THEME.textSecondary} />
                                        <Text style={styles.actionText}>Share</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    ))}

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>End of Plan</Text>
                        <TouchableOpacity style={styles.finishButton} onPress={onClose}>
                            <Text style={styles.finishButtonText}>Mark as Reviewed</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        backgroundColor: THEME.background,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: THEME.textPrimary,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    closeButton: {
        padding: 4,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 50,
    },
    introSection: {
        padding: 24,
        paddingBottom: 10,
    },
    introTitle: {
        fontSize: 32,
        fontWeight: 'bold', // Serif font would be ideal here if available
        color: THEME.textPrimary,
        marginBottom: 8,
    },
    introSubtitle: {
        fontSize: 16,
        color: THEME.textSecondary,
        lineHeight: 24,
    },
    card: {
        marginBottom: 40,
        backgroundColor: THEME.card,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    contextTagContainer: {
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    contextLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: THEME.accent,
        letterSpacing: 1.5,
        marginBottom: 4,
    },
    contextValue: {
        fontSize: 14,
        fontWeight: '600',
        color: THEME.textPrimary,
    },
    mediaContainer: {
        width: width,
        height: width * 0.75, // 4:3 Aspect Ratio for editorial feel
        backgroundColor: '#000',
    },
    media: {
        width: '100%',
        height: '100%',
    },
    cardBody: {
        padding: 24,
    },
    techniqueTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: THEME.textPrimary,
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    techniqueDescription: {
        fontSize: 16,
        color: THEME.textSecondary,
        lineHeight: 24,
        marginBottom: 20,
    },
    cardActions: {
        flexDirection: 'row',
        gap: 24,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '500',
        color: THEME.textSecondary,
    },
    footer: {
        padding: 24,
        alignItems: 'center',
    },
    footerText: {
        color: THEME.textSecondary,
        marginBottom: 20,
    },
    finishButton: {
        backgroundColor: THEME.textPrimary,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 30,
    },
    finishButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default TechniqueStudyView;
