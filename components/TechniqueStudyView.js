import React, { useState, useEffect } from 'react';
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
    Alert,
    Pressable // Added Pressable
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { X, Share2, Bookmark, Trash2, Import } from 'lucide-react-native';
import VideoPlayer from './VideoPlayer';
import SaveToast from './SaveToast';
import { useRevenueCat } from './hooks/useRevenueCat';
import { useUsageLimit } from './hooks/useUsageLimit';
import StudyPlanService from './StudyPlanService';

const { width } = Dimensions.get('window');

const THEME = {
    background: '#F5F5F7', // Editorial light gray/white feel
    textPrimary: '#1A1A1A',
    textSecondary: '#666666',
    accent: '#E63946',
    card: '#FFFFFF',
};

const TechniqueStudyView = ({ isVisible, onClose, plan = [], onDelete }) => {
    const [activeVideoIndex, setActiveVideoIndex] = useState(0);
    const [savedTechniques, setSavedTechniques] = useState([]);

    useEffect(() => {
        const loadSaved = async () => {
            const saved = await AsyncStorage.getItem('savedTechniques');
            if (saved) {
                setSavedTechniques(JSON.parse(saved));
            }
        };
        loadSaved();
    }, []);

    const { checkAndIncrementSaveUsage } = useUsageLimit();
    const { presentPaywall } = useRevenueCat(); // Add paywall context

    const [showToast, setShowToast] = useState(false);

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
            const isAlreadySaved = currentSaved.some(t => t.gifUrl === gifUrl);

            if (isAlreadySaved) {
                // Toggle: Remove from saved
                const updated = currentSaved.filter(t => t.gifUrl !== gifUrl);
                setSavedTechniques(updated);
                await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
                return;
            }

            // CHECK SAVE LIMIT FOR NEW SAVES
            const canSave = await checkAndIncrementSaveUsage();
            if (!canSave) {
                 Alert.alert(
                     "Daily Save Limit Reached",
                     "Free users can only save 4 techniques per day. Upgrade to Pro for unlimited saves!",
                     [
                         { text: "Cancel", style: "cancel" },
                         { text: "Upgrade", onPress: async () => {
                             await presentPaywall(); 
                         }}
                     ]
                 );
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
            setShowToast(true);
        } catch (error) {
            console.error('Error saving technique:', error);
            Alert.alert('Error', 'Failed to save technique. Please try again.');
        }
    };

    const handleSavePlan = async () => {
        if (!plan || plan.length === 0) return;

        try {
            const saved = await AsyncStorage.getItem('savedTechniques');
            const currentSaved = saved ? JSON.parse(saved) : [];

            // Use the first technique's gif as the thumbnail
            const firstGif = plan[0].gifUrl;
            const dateStr = new Date().toLocaleDateString();
            const focus = plan[0].focusArea || 'General Focus';
            let planName = `${dateStr} Study Plan`;

            // 1. Save as Active Plan for Home Screen
            await StudyPlanService.saveCurrentPlan(plan, focus);

            // 2. Save to Saved Library
            const existingSamePlan = currentSaved.find(t => 
                t.isPlan && 
                t.date.split('T')[0] === new Date().toISOString().split('T')[0] &&
                JSON.stringify(t.planData) === JSON.stringify(plan)
            );

            if (existingSamePlan) {
                Alert.alert("Already Saved", "This exact study plan is already in your library (and now set as Active).");
                return;
            }

            let counter = 1;
            while (currentSaved.some(t => t.name === planName)) {
                counter++;
                planName = `${dateStr} Study Plan (${counter})`;
            }

            const planItem = {
                name: planName,
                gifUrl: firstGif,
                date: new Date().toISOString(),
                isPlan: true,
                planData: plan,
                technique: planName,
            };

            const updated = [planItem, ...currentSaved];
            await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
            
            Alert.alert("Saved", "Study plan saved to your library and set as your Active Plan!");
        } catch (error) {
            console.error("Error saving plan:", error);
            Alert.alert("Error", "Could not save study plan.");
        }
    };

    const handleDeletePress = () => {
        Alert.alert(
            "Delete Study Plan",
            "Are you sure you want to remove this plan from your Mat Notes?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Delete", 
                    style: "destructive", 
                    onPress: () => {
                        onDelete && onDelete();
                        onClose(); // Close modal after delete
                    }
                }
            ]
        );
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
                                    <VideoPlayer
                                        source={{ uri: item.gifUrl }}
                                        style={styles.media}
                                        resizeMode="cover"
                                        shouldPlay={false} // Don't auto play all
                                        isLooping={true}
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

                                {/* Buttons removed per user request */}
                            </View>
                        </View>
                    ))}

                    <View style={styles.footer}>
                        <TouchableOpacity 
                            style={[styles.finishButton, { backgroundColor: '#818181ff', marginBottom: 12, flexDirection: 'row', justifyContent: 'center', gap: 8 }]} 
                            onPress={handleSavePlan}
                        >
                            <Import size={20} color="#FFF" />
                            <Text style={styles.finishButtonText}>Save Study Plan</Text>
                        </TouchableOpacity>

                        {onDelete && (
                            <TouchableOpacity 
                                style={[styles.finishButton, { backgroundColor: '#FF3B30', marginBottom: 12, flexDirection: 'row', justifyContent: 'center', gap: 8 }]} 
                                onPress={handleDeletePress}
                            >
                                <Trash2 size={20} color="#FFF" />
                                <Text style={styles.finishButtonText}>Delete Study Plan</Text>
                            </TouchableOpacity>
                        )}


                    </View>
                </ScrollView>
            </SafeAreaView>
            <SaveToast
                visible={showToast}
                onDismiss={() => setShowToast(false)}
                onView={() => {
                    setShowToast(false);
                    // Close modal and ideally navigate to saved.
                    // For now, just closing modal or doing nothing as navigation props might not be available here directly without callback.
                    onClose();
                }}
            />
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
        width: '100%',
    },
    footerText: {
        color: THEME.textSecondary,
        marginBottom: 20,
    },
    finishButton: {
        backgroundColor: THEME.accent,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 30,
        width: '100%',
        alignItems: 'center',
    },
    finishButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    saveButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        gap: 6,
    },
    saveButtonDefault: {
        backgroundColor: THEME.accent, // Red
        borderWidth: 1,
        borderColor: THEME.accent,
    },
    saveButtonPressed: {
        backgroundColor: '#B71C1C', // Darker Red
        borderWidth: 1,
        borderColor: '#B71C1C',
    },
    saveButtonSaved: {
        backgroundColor: '#E5E5E5', // Grey
        borderWidth: 1,
        borderColor: '#E5E5E5',
    },
    saveButtonSavedPressed: {
        backgroundColor: '#CCCCCC', // Darker Grey
        borderWidth: 1,
        borderColor: '#CCCCCC',
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    saveButtonTextSaved: {
        color: '#1A1A1A', // Black
    },
    shareButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        // Match height/alignment if needed, but keeping it simple as per request
    },
});

export default TechniqueStudyView;
