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
    SafeAreaView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import Markdown from 'react-native-markdown-display';
import { Upload, Play, CheckCircle, Smartphone, Film, X } from 'lucide-react-native';
import { API_BASE_URL } from './ChatHistoryService';
import { THEME } from '../theme/Theme';

const SPORTS = [
    { id: 'bjj', label: 'BJJ', icon: '🥋' },
    { id: 'tennis', label: 'Tennis', icon: '🎾' },
    { id: 'golf', label: 'Golf', icon: '⛳' },
    { id: 'dance', label: 'Dance', icon: '💃' },
];

const VideoCoachScreen = () => {
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [selectedSport, setSelectedSport] = useState('bjj');
    const [uploadProgress, setUploadProgress] = useState(0); // Mock progress

    // Animations
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Pulsating animation for upload button
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const pickVideo = async () => {
        // Request permissions
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'We need access to your library to select a video.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Videos,
            allowsEditing: true, // Allow trimming?
            quality: 1,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            setVideo(result.assets[0]);
            setResult(null); // Clear previous results
        }
    };

    const handleAnalyze = async () => {
        if (!video) return;

        setLoading(true);
        setUploadProgress(0);

        // Simulate upload progress
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 0.9) return prev;
                return prev + 0.1;
            });
        }, 500);

        try {
            const formData = new FormData();
            formData.append('video', {
                uri: Platform.OS === 'ios' ? video.uri.replace('file://', '') : video.uri,
                type: 'video/mp4', // Adjust based on file extension if needed
                name: 'upload.mp4',
            });
            formData.append('sport', selectedSport);
            formData.append('visualDescription', `User is practicing ${selectedSport}`);

            const response = await fetch(`${API_BASE_URL}/api/video/analyze`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            clearInterval(progressInterval);
            setUploadProgress(1);

            const data = await response.json();

            if (data.success) {
                setResult(data.data.coachReport);
            } else {
                throw new Error(data.error || 'Analysis failed');
            }
        } catch (error) {
            console.error('Video Analysis Error:', error);
            Alert.alert('Analysis Failed', 'Could not process the video. Please try again.');
        } finally {
            setLoading(false);
            clearInterval(progressInterval);
        }
    };

    const resetAnalysis = () => {
        setVideo(null);
        setResult(null);
        setLoading(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>AI Video Coach</Text>
                <Text style={styles.headerSubtitle}>Pro-Level Analysis instantly</Text>
            </View>

            <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContentContainer}>

                {/* Sport Selector */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sportSelector}>
                    {SPORTS.map((sport) => (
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

                {/* Main Content Area */}
                {!video ? (
                    <View style={styles.emptyState}>
                        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                            <TouchableOpacity style={styles.uploadButtonBig} onPress={pickVideo}>
                                <Upload color="#FFF" size={48} />
                                <Text style={styles.uploadButtonText}>Select Video</Text>
                            </TouchableOpacity>
                        </Animated.View>
                        <Text style={styles.emptyStateHint}>Max 2 minutes • MP4/MOV</Text>
                    </View>
                ) : (
                    <View style={styles.previewContainer}>
                        {/* Video Thumbnail/Icon Placeholder since we aren't using a heavy Video component for preview yet unless requested */}
                        <View style={styles.videoPlaceholder}>
                            <Film color={THEME.textSecondary} size={48} />
                            <Text style={styles.videoFilename}>Video Selected</Text>
                            <TouchableOpacity style={styles.removeButton} onPress={resetAnalysis} disabled={loading}>
                                <X color="#FFF" size={20} />
                            </TouchableOpacity>
                        </View>

                        {/* Action Buttons */}
                        {!loading && !result && (
                            <TouchableOpacity style={styles.analyzeButton} onPress={handleAnalyze}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Smartphone color="#FFF" size={24} style={{ marginRight: 8 }} />
                                    <Text style={styles.analyzeButtonText}>ANALYZE {selectedSport.toUpperCase()}</Text>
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
        padding: 20,
        paddingTop: Platform.OS === 'android' ? 40 : 20,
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
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingBottom: 40,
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
        marginTop: 10,
    },
    analyzeButton: {
        backgroundColor: THEME.accent,
        paddingVertical: 16,
        borderRadius: 12,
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
