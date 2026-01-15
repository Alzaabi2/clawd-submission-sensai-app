import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    Alert,
    Platform,
    Animated,
    Image,
    SafeAreaView,
    TextInput
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Markdown from 'react-native-markdown-display';
import { Upload, Play, CheckCircle, Smartphone, Film, X, AlertTriangle } from 'lucide-react-native';
import { API_BASE_URL } from '../config/env';
import { getAuthHeaders } from '../utils/auth';
import { THEME } from '../theme/Theme';

const VideoCoachScreen = () => {
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // Sport Selection State
    const [selectedSport, setSelectedSport] = useState('bjj'); // Default to BJJ
    
    // Additional context fields
    const [playerDescription, setPlayerDescription] = useState('');
    const [specificQuestions, setSpecificQuestions] = useState('');
    const sports = [
        // placeholder for more sports, use this format:
        // { id: 'bjj', label: 'BJJ', icon: '🥋' }
    ];

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
        }).start();
    }, []);

    const pickVideo = async () => {
        console.log("pickVideo called"); // Debug log
        try {
            // Request permissions first
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            console.log("Permission status:", status); // Debug log
            
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Please grant access to your photo library to select a video.');
                return;
            }

            let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['videos'],
                allowsEditing: true,
                quality: 1,
                videoMaxDuration: 120, // 2 minutes max
            });
            console.log("ImagePicker result:", result); // Debug log

            if (!result.canceled) {
                console.log("Video Selected:", result.assets[0]);
                setSelectedVideo(result.assets[0]);
                setResult(null);
            }
        } catch (error) {
            console.error("pickVideo error:", error);
            Alert.alert('Error', 'Failed to open video picker. Please try again.');
        }
    };

    const handleAnalyze = async () => {
        if (!selectedVideo) return;

        setLoading(true);
        setUploadProgress(0);

        try {
            console.log("Analyzing video for sport:", selectedSport);

            // Get auth headers (includes JWT token if user is authenticated)
            const authHeaders = await getAuthHeaders();

            const formData = new FormData();
            formData.append('video', {
                uri: selectedVideo.uri,
                type: 'video/mp4', // Adjust if needed, maybe sniff from asset
                name: 'upload.mp4',
            });
            formData.append('sport', selectedSport); // Send selected sport
            formData.append('playerDescription', playerDescription); // Player context
            formData.append('specificQuestions', specificQuestions); // User questions

            // Use XMLHttpRequest to track upload progress (optional, but good UX)
            // For simplicity in MVP, we'll use fetch but simulate progress or just wait

            // Simulation of progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => Math.min(prev + 0.1, 0.9));
            }, 500);

            const response = await fetch(`${API_BASE_URL}/api/video/analyze`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...authHeaders
                },
            });
            console.log("Response:", response);

            clearInterval(progressInterval);
            setUploadProgress(1);

            // Check response status before parsing JSON
            if (!response.ok) {
                console.error("API Error:", response.status, response.statusText);
                Alert.alert("Error", `Server error (${response.status}). The video analysis endpoint may not be available.`);
                return;
            }

            const data = await response.json();
            console.log("Analysis Result:", data);

            if (data?.analysis) {
                console.log("Analysis Result set");
                setResult(data.analysis);
            } else {
                Alert.alert("Error", "Could not analyze video. Please try again.");
            }

        } catch (error) {
            console.error("Analysis failed:", error);
            Alert.alert("Error", "Network request failed. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const resetAnalysis = () => {
        setSelectedVideo(null);
        setResult(null);
        setUploadProgress(0);
        setPlayerDescription('');
        setSpecificQuestions('');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContentContainer}>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>AI Video Coach</Text>
                    <Text style={styles.headerSubtitle}>Upload sparring footage for instant breakdown.</Text>
                </View>

                {/* Beta Warning */}
                <View style={styles.betaWarning}>
                    <AlertTriangle color="#92400E" size={18} style={{ marginRight: 8 }} />
                    <Text style={styles.betaWarningText}>
                        This is still a beta feature. Results may not be accurate. We are working on a much more accurate Analyzer.
                    </Text>
                </View>

                {/* Sport Selector */}
                <View style={styles.sportSelector}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {sports.map((sport) => (
                            <TouchableOpacity
                                key={sport.id}
                                style={[
                                    styles.sportPill,
                                    selectedSport === sport.id && styles.sportPillActive
                                ]}
                                onPress={() => setSelectedSport(sport.id)}
                            >
                                <Text style={styles.sportIcon}>{sport.icon}</Text>
                                <Text style={[
                                    styles.sportLabel,
                                    selectedSport === sport.id && styles.sportLabelActive
                                ]}>{sport.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Main Action Area */}
                {!selectedVideo ? (
                    <View style={styles.emptyState}>
                        <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: fadeAnim }] }}>
                            <TouchableOpacity style={styles.uploadButtonBig} onPress={pickVideo}>
                                <Upload color="#FFF" size={48} />
                                <Text style={styles.uploadButtonText}>Select Video</Text>
                            </TouchableOpacity>
                        </Animated.View>
                        <Text style={styles.emptyStateHint}>Max 2 minutes • MP4/MOV</Text>
                    </View>
                ) : (
                    <View style={styles.previewContainer}>
                        {/* Video Thumbnail/Icon Placeholder */}
                        <View style={styles.videoPlaceholder}>
                            <Film color={THEME.textSecondary} size={32} />
                            <Text style={styles.videoFilename}>Video Selected</Text>
                            <TouchableOpacity style={styles.removeButton} onPress={resetAnalysis} disabled={loading}>
                                <X color="#FFF" size={18} />
                            </TouchableOpacity>
                        </View>

                        {/* Player Description Input */}
                        {!loading && !result && (
                            <View style={styles.inputSection}>
                                <Text style={styles.inputLabel}>Player Description</Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="e.g, Blue Rashguard ..."
                                    placeholderTextColor={THEME.textSecondary}
                                    value={playerDescription}
                                    onChangeText={setPlayerDescription}
                                    multiline
                                    numberOfLines={3}
                                    textAlignVertical="top"
                                />
                            </View>
                        )}

                        {/* Specific Questions Input */}
                        {!loading && !result && (
                            <View style={styles.inputSection}>
                                <Text style={styles.inputLabel}>Specific Questions</Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Default is 'General Analysis'"
                                    placeholderTextColor={THEME.textSecondary}
                                    value={specificQuestions}
                                    onChangeText={setSpecificQuestions}
                                    multiline
                                    numberOfLines={3}
                                    textAlignVertical="top"
                                />
                            </View>
                        )}

                        {/* Action Buttons */}
                        {!loading && !result && (
                            <TouchableOpacity style={styles.analyzeButton} onPress={handleAnalyze}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Smartphone color="#FFF" size={24} style={{ marginRight: 8 }} />
                                    <Text style={styles.analyzeButtonText}>ANALYZE VIDEO</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Loading State */}
                {loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={THEME.accent} />
                        <Text style={styles.loadingText}>
                            Analyzing Movement... {Math.round(uploadProgress * 100)}%
                        </Text>
                        <Text style={styles.loadingSubtext}>Scouting technical errors & strategy</Text>
                    </View>
                )}

                {/* Result Display */}
                {result && (
                    <View style={styles.resultContainer}>
                        <View style={styles.resultHeader}>
                            <CheckCircle color="#4ADE80" size={24} style={{ marginRight: 8 }} />
                            <Text style={styles.resultTitle}>Coach Report Ready</Text>
                        </View>

                        <View style={styles.markdownWrapper}>
                            <Markdown style={markdownStyles}>
                                {result}
                            </Markdown>
                        </View>

                        <TouchableOpacity style={styles.newAnalysisButton} onPress={resetAnalysis}>
                            <Text style={styles.newAnalysisButtonText}>Analyze Another Video</Text>
                        </TouchableOpacity>
                    </View>
                )}

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.background,
    },
    header: {
        padding: 16,
        paddingTop: Platform.OS === 'android' ? 40 : 16,
        paddingBottom: 8,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: THEME.textPrimary,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    headerSubtitle: {
        fontSize: 16,
        color: THEME.textSecondary,
        marginTop: 4,
    },
    betaWarning: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF3C7',
        borderWidth: 1,
        borderColor: '#F59E0B',
        borderRadius: 10,
        padding: 12,
        marginHorizontal: 16,
        marginBottom: 12,
    },
    betaWarningText: {
        flex: 1,
        color: '#92400E',
        fontSize: 13,
        lineHeight: 18,
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        flexGrow: 1,
    },
    sportSelector: {
        maxHeight: 60,
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    sportPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.cardBackground,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 24,
        marginRight: 10,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    sportPillActive: {
        backgroundColor: THEME.accent, // Use accent color when active
        borderColor: THEME.accent,
    },
    sportIcon: {
        fontSize: 18,
        marginRight: 8,
    },
    sportLabel: {
        color: THEME.textSecondary,
        fontWeight: '600',
    },
    sportLabelActive: {
        color: '#FFF',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
        padding: 20,
    },
    uploadButtonBig: {
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: THEME.cardBackground,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: THEME.accent,
        shadowColor: THEME.accent,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
    },
    uploadButtonText: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptyStateHint: {
        color: THEME.textSecondary,
        marginTop: 20,
    },
    previewContainer: {
        padding: 20,
    },
    videoPlaceholder: {
        backgroundColor: '#000',
        height: 200,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        position: 'relative',
    },
    removeButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 8,
        borderRadius: 20,
    },
    videoFilename: {
        color: THEME.textSecondary,
        marginLeft: 12,
        fontSize: 15,
        fontWeight: '500',
    },
    inputSection: {
        marginBottom: 16,
    },
    inputLabel: {
        color: THEME.textPrimary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: THEME.inputBackground,
        borderRadius: 12,
        padding: 14,
        color: THEME.textPrimary,
        fontSize: 15,
        minHeight: 80,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    analyzeButton: {
        backgroundColor: THEME.accent,
        paddingVertical: 14,
        borderRadius: 12,
        marginTop: 4,
        alignItems: 'center',
        shadowColor: THEME.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    analyzeButtonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    loadingContainer: {
        padding: 40,
        alignItems: 'center',
    },
    loadingText: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 20,
    },
    loadingSubtext: {
        color: THEME.textSecondary,
        marginTop: 8,
    },
    resultContainer: {
        backgroundColor: THEME.cardBackground,
        margin: 20,
        borderRadius: 16,
        overflow: 'hidden',
    },
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        backgroundColor: 'rgba(74, 222, 128, 0.1)', // Light green tint
    },
    resultTitle: {
        color: '#4ADE80',
        fontSize: 18,
        fontWeight: 'bold',
    },
    markdownWrapper: {
        padding: 20,
    },
    newAnalysisButton: {
        backgroundColor: THEME.inputBackground,
        padding: 16,
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    newAnalysisButtonText: {
        color: THEME.textSecondary,
        fontWeight: '600',
    },
});

const markdownStyles = {
    body: {
        color: THEME.textPrimary,
        fontSize: 16,
        lineHeight: 24,
    },
    heading1: {
        color: THEME.accent,
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
    },
    heading2: {
        color: THEME.textPrimary,
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
    },
    strong: {
        fontWeight: 'bold',
        color: '#FFF',
    },
};

export default VideoCoachScreen;
