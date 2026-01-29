import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Modal,
    TextInput,
    Dimensions,

    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import {
    Plus,
    Sparkles,
    Clock,
    Activity,
    Award,
    X,
    Mic,
    ChevronRight,
} from 'lucide-react-native';

import { API_BASE_URL } from '../config/env';
import { getAuthHeaders } from '../utils/auth';
import TechniqueStudyView from './TechniqueStudyView';
import TrainingLogService from './TrainingLogService';
import { NotificationService } from './NotificationService';
import { supabase } from '../utils/supabase';

const THEME = {
    background: '#151725',
    cardBackground: '#23263A',
    accent: '#E63946',
    textPrimary: '#FFFFFF',
    textSecondary: '#9CA3AF',
    success: '#4CAF50',
    warning: '#FFC107'
};

const { width } = Dimensions.get('window');

const MatDiary = () => {
    // Get current date info
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const monthName = now.toLocaleString('default', { month: 'long' });

    const [entries, setEntries] = useState([]);
    const [isLoadingEntries, setIsLoadingEntries] = useState(true);
    const [showQuickLog, setShowQuickLog] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [quickNote, setQuickNote] = useState('');
    const [duration, setDuration] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [showAnalysisModal, setShowAnalysisModal] = useState(false);
    const [showStudyPlan, setShowStudyPlan] = useState(false);
    const [studyPlan, setStudyPlan] = useState([]);
    const [isLoadingPlan, setIsLoadingPlan] = useState(false);
    const [userId, setUserId] = useState(null);

    // Get user ID from Supabase session and load training logs
    useEffect(() => {
        const getUserIdAndLoadEntries = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.user) {
                    const currentUserId = session.user.id;
                    setUserId(currentUserId);

                    // Load training logs from database
                    setIsLoadingEntries(true);
                    const result = await TrainingLogService.getTrainingLogs(currentUserId, {
                        orderBy: 'created_at',
                        orderDirection: 'desc'
                    });

                    if (result.success && result.data) {
                        // Transform database entries to match component format
                        const transformedEntries = result.data.map(entry => {
                            // Handle date format - ensure it's YYYY-MM-DD
                            let dateStr = entry.date;
                            if (dateStr && dateStr.includes('T')) {
                                dateStr = dateStr.split('T')[0];
                            }

                            return {
                                id: entry.id,
                                date: dateStr || new Date().toISOString().split('T')[0],
                                type: entry.type || 'Gi',
                                intensity: entry.intensity || 3,
                                score: entry.score || 0,
                                duration: parseFloat(entry.duration) || 0,
                                summary: entry.summary || '',
                                feedback: entry.feedback || '',
                                recommendations: Array.isArray(entry.recommendations)
                                    ? entry.recommendations
                                    : (typeof entry.recommendations === 'string'
                                        ? JSON.parse(entry.recommendations || '[]')
                                        : [])
                            };
                        });
                        setEntries(transformedEntries);
                    } else {
                        console.error('Failed to load training logs:', result.error);
                        setEntries([]);
                    }
                } else {
                    setEntries([]);
                }
            } catch (error) {
                console.error('Error getting user session or loading entries:', error);
                setEntries([]);
            } finally {
                setIsLoadingEntries(false);
            }
        };
        getUserIdAndLoadEntries();
    }, []);

    // Calculate Total Mat Time
    const totalMatTime = entries.reduce((acc, curr) => acc + (curr.duration || 0), 0);

    // Calculate Average Score
    const avgScore = entries.length > 0
        ? Math.round(entries.reduce((acc, curr) => acc + (curr.score || 0), 0) / entries.length)
        : 0;

    // Calculate Streak (consecutive days with entries)
    const calculateStreak = () => {
        if (entries.length === 0) return 0;

        const sortedEntries = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < sortedEntries.length; i++) {
            const entryDate = new Date(sortedEntries[i].date);
            entryDate.setHours(0, 0, 0, 0);
            const daysDiff = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));

            if (daysDiff === streak) {
                streak++;
            } else if (daysDiff > streak) {
                break;
            }
        }

        return streak;
    };
    const streak = calculateStreak();

    // Helper to check if a day has an entry
    const getEntryForDay = (day) => {
        const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        return entries.find(e => e.date === dateStr);
    };

    const handleAnalyzeAndSave = async () => {
        console.log('Analyzing entry...');
        if (!quickNote && !isRecording) return;

        setIsAnalyzing(true);
        try {
            // Get auth headers (includes JWT token if user is authenticated)
            const authHeaders = await getAuthHeaders();
            
            // Call AI Scoring API
            const response = await fetch(`${API_BASE_URL}/score-journal`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    ...authHeaders
                },
                body: JSON.stringify({
                    journalText: quickNote || 'Voice Entry (Transcription not implemented yet)',
                    technique: 'General Training', // Could be a field
                    notes: ''
                })
            });

            if (!response.ok) {
                const text = await response.text();
                console.log('❌ Server Error Response:', text); // Debugging
                throw new Error(`Server error: ${response.status} ${text.slice(0, 50)}`);
            }

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error(`Invalid response format: ${text.slice(0, 50)}`);
            }

            const data = await response.json();
            const aiResult = data.success ? data.data : { score: 85, feedback: 'Good effort!', recommendations: [] };

            const newEntry = {
                id: Date.now(),
                date: new Date().toISOString().split('T')[0],
                type: 'Gi', // Default
                intensity: 3,
                score: aiResult.score,
                duration: parseFloat(duration) || 0,
                summary: quickNote || 'Voice Entry',
                feedback: aiResult.feedback,
                recommendations: aiResult.recommendations
            };

            // Save to Supabase
            if (userId) {
                const saveResult = await TrainingLogService.saveTrainingLog(newEntry, userId);
                if (saveResult.success) {
                    console.log('Training log saved to database:', saveResult.data);
                    // Update entry with database ID if available
                    if (saveResult.data?.id) {
                        newEntry.id = saveResult.data.id;
                    }
                    // Cancel today's diary reminder since user logged an entry
                    NotificationService.cancelTodaysDiaryReminder();
                } else {
                    console.error('Failed to save training log to database:', saveResult.error);
                    // Continue anyway - entry is saved locally
                }
            } else {
                console.warn('No user ID available, training log not saved to database');
            }

            setEntries([newEntry, ...entries]);
            setShowQuickLog(false);
            setQuickNote('');
            setDuration('');

            // Show Analysis Modal with a slight delay to allow Quick Log to close
            setTimeout(() => {
                console.log('Opening Analysis Modal for new entry');
                setAnalysisResult(aiResult);
                setShowAnalysisModal(true);
            }, 500);

        } catch (error) {
            console.log('Analysis failed (handled):', error);
            // Fallback save
            handleQuickSave();
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleQuickSave = async () => {
        const newEntry = {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            type: 'Gi', // Default
            intensity: 3,
            score: Math.floor(Math.random() * 20) + 80, // Mock AI score
            duration: parseFloat(duration) || 0,
            summary: quickNote || 'Voice Entry',
            feedback: 'Entry saved without analysis.',
            recommendations: []
        };

        // Save to Supabase
        if (userId) {
            const saveResult = await TrainingLogService.saveTrainingLog(newEntry, userId);
            if (saveResult.success) {
                console.log('Training log saved to database:', saveResult.data);
                // Update entry with database ID if available
                if (saveResult.data?.id) {
                    newEntry.id = saveResult.data.id;
                }
                // Cancel today's diary reminder since user logged an entry
                NotificationService.cancelTodaysDiaryReminder();
            } else {
                console.error('Failed to save training log to database:', saveResult.error);
                // Continue anyway - entry is saved locally
            }
        } else {
            console.warn('No user ID available, training log not saved to database');
        }

        setEntries([newEntry, ...entries]);
        setShowQuickLog(false);
        setQuickNote('');
        setDuration('');
    };

    const handleDayPress = (day) => {
        const entry = getEntryForDay(day);

        if (entry) {
            handleEntryPress(entry);
        } else {
            console.log('No entry for this date');
        }
    };

    const handleEntryPress = (entry) => {
        console.log('Entry pressed:', entry.id, entry.feedback);
        setAnalysisResult({
            score: entry.score || 0,
            feedback: entry.feedback || 'No feedback available for this entry.',
            recommendations: entry.recommendations || []
        });
        setShowAnalysisModal(true);
    };

    const generateStudyPlanFromFocusAreas = async (focusItems) => {
        // Get auth headers (includes JWT token if user is authenticated)
        const authHeaders = await getAuthHeaders();
        
        const response = await fetch(`${API_BASE_URL}/generate-study-plan`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...authHeaders
            },
            body: JSON.stringify({ focusAreas: focusItems })
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Server error: ${response.status} ${text.slice(0, 50)}`);
        }

        return await response.json();
    };

    const handleViewStudyPlan = async () => {
        if (!analysisResult?.recommendations?.length) {
            alert("No focus areas found to generate a plan.");
            return;
        }

        setIsLoadingPlan(true);
        try {
            const data = await generateStudyPlanFromFocusAreas(analysisResult.recommendations);

            if (data.success) {
                if (data.plan && data.plan.length > 0) {
                    setStudyPlan(data.plan);
                    setShowStudyPlan(true);
                } else {
                    alert("We couldn't find any specific video matches for these focus areas. Try adding more detail to your journal!");
                }
            } else {
                throw new Error(data.error || "Unknown error");
            }
        } catch (error) {
            console.error("Failed to fetch study plan:", error);
            alert(`Could not generate plan: ${error.message}`);
        } finally {
            setIsLoadingPlan(false);
        }
    };

    // Save plan when it's set
    useEffect(() => {
        if (studyPlan && studyPlan.length > 0 && analysisResult?.recommendations) {
            // Use the first recommendation as the "Focus Area" title for now
            const focus = analysisResult.recommendations[0] || "General Improvement";
            import('./StudyPlanService').then(({ StudyPlanService }) => {
                StudyPlanService.saveCurrentPlan(studyPlan, focus);
            });
        }
    }, [studyPlan, analysisResult]);

    const getScoreColor = (score) => {
        if (score >= 80) return THEME.success;
        if (score >= 60) return THEME.warning;
        return THEME.accent; // Red for low scores
    };

    return (
        <View style={styles.container}>
            {/* Header Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Clock size={20} color={THEME.accent} />
                    <Text style={styles.statValue}>{totalMatTime.toFixed(1)}h</Text>
                    <Text style={styles.statLabel}>Mat Time</Text>
                </View>
                <View style={styles.statCard}>
                    <Award size={20} color={THEME.warning} />
                    <Text style={styles.statValue}>{avgScore}</Text>
                    <Text style={styles.statLabel}>Avg Score</Text>
                </View>
                <View style={styles.statCard}>
                    <Activity size={20} color={THEME.success} />
                    <Text style={styles.statValue}>{streak}</Text>
                    <Text style={styles.statLabel}>Streak</Text>
                </View>
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
            >
                {/* Calendar Widget */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Training Calendar ({monthName})</Text>
                    <View style={styles.calendarContainer}>
                        {/* Mock Calendar Grid Visual */}
                        <View style={styles.calendarGrid}>
                            {Array.from({ length: daysInMonth }).map((_, i) => {
                                const day = i + 1;
                                const hasEntry = getEntryForDay(day);
                                return (
                                    <TouchableOpacity
                                        key={i}
                                        style={[
                                            styles.calendarDay,
                                            hasEntry && styles.activeDay
                                        ]}
                                        onPress={() => hasEntry && handleDayPress(day)}
                                        activeOpacity={hasEntry ? 0.7 : 1}
                                    >
                                        <Text style={[
                                            styles.dayText,
                                            hasEntry && styles.activeDayText
                                        ]}>{day}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </View>

                {/* Recent Entries */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Entries</Text>
                        <TouchableOpacity onPress={() => setShowQuickLog(true)}>
                            <Plus size={20} color={THEME.accent} />
                        </TouchableOpacity>
                    </View>

                    {isLoadingEntries ? (
                        <View style={styles.loadingContainer}>
                            <Activity size={24} color={THEME.accent} />
                            <Text style={styles.loadingText}>Loading training logs...</Text>
                        </View>
                    ) : entries.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No training logs yet.</Text>
                            <Text style={styles.emptySubtext}>Tap the + button to create your first entry!</Text>
                        </View>
                    ) : (
                        entries.map((entry) => (
                            <TouchableOpacity
                                key={entry.id}
                                style={styles.entryCard}
                                onPress={() => handleEntryPress(entry)}
                                activeOpacity={0.7}
                            >
                                <View style={styles.entryHeader}>
                                    <View style={styles.entryDate}>
                                        <Text style={styles.dateText}>{entry.date}</Text>
                                        <View style={[styles.typeTag, entry.type === 'No-Gi' && styles.noGiTag]}>
                                            <Text style={styles.typeText}>{entry.type}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.scoreBadge}>
                                        <Text style={[styles.scoreText, { color: getScoreColor(entry.score) }]}>{entry.score}</Text>
                                    </View>
                                </View>
                                <Text style={styles.entrySummary} numberOfLines={2}>{entry.summary}</Text>

                                <View style={styles.entryFooter}>
                                    <View style={styles.intensityIndicator}>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <View key={i} style={[
                                                styles.intensityDot,
                                                i < entry.intensity && styles.activeIntensity
                                            ]} />
                                        ))}
                                    </View>
                                    <View style={styles.viewAnalysisButton}>
                                        <Text style={styles.viewAnalysisText}>View Analysis</Text>
                                        <ChevronRight size={14} color={THEME.accent} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Quick Log FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowQuickLog(true)}
            >
                <Plus size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Quick Log Modal */}
            <Modal
                visible={showQuickLog}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowQuickLog(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View style={StyleSheet.absoluteFill} />
                    </TouchableWithoutFeedback>
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Quick Log</Text>
                                <TouchableOpacity onPress={() => setShowQuickLog(false)}>
                                    <X size={24} color={THEME.textSecondary} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.voiceContainer}>
                                <TouchableOpacity
                                    style={[styles.recordButton, isRecording && styles.recordingActive]}
                                    onPress={() => setIsRecording(!isRecording)}
                                >
                                    <Mic size={32} color="#FFF" />
                                </TouchableOpacity>
                                <Text style={styles.recordText}>
                                    {isRecording ? 'Listening...' : 'Tap to Record Summary'}
                                </Text>
                            </View>

                            <Text style={styles.orText}>- OR -</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Type a quick note..."
                                placeholderTextColor={THEME.textSecondary}
                                multiline
                                value={quickNote}
                                onChangeText={setQuickNote}
                            />

                            <View style={styles.inputRow}>
                                <Clock size={20} color={THEME.textSecondary} style={{ marginRight: 10 }} />
                                <TextInput
                                    style={[styles.input, styles.durationInput]}
                                    placeholder="Duration (Hours)"
                                    placeholderTextColor={THEME.textSecondary}
                                    keyboardType="numeric"
                                    value={duration}
                                    onChangeText={setDuration}
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.saveButton, isAnalyzing && { opacity: 0.7 }]}
                                onPress={handleAnalyzeAndSave}
                                disabled={isAnalyzing}
                            >
                                {isAnalyzing ? (
                                    <Activity size={20} color="#FFF" style={{ marginRight: 8 }} />
                                ) : (
                                    <Award size={20} color="#FFF" style={{ marginRight: 8 }} />
                                )}
                                <Text style={styles.saveButtonText}>
                                    {isAnalyzing ? 'Analyzing...' : 'Analyze & Save Entry'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </Modal>

            {/* Analysis Result Modal */}
            <Modal
                visible={showAnalysisModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowAnalysisModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { height: '80%' }]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Session Analysis</Text>
                            <TouchableOpacity onPress={() => setShowAnalysisModal(false)}>
                                <X size={24} color={THEME.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {analysisResult ? (
                            <ScrollView
                                showsVerticalScrollIndicator={true}
                                contentContainerStyle={{ paddingBottom: 40 }}
                            >
                                {/* Score Circle */}
                                <View style={styles.scoreContainer}>
                                    <View style={[styles.scoreCircle, { borderColor: getScoreColor(analysisResult.score), backgroundColor: `${getScoreColor(analysisResult.score)}20` }]}>
                                        <Text style={styles.bigScore}>{analysisResult.score}</Text>
                                        <Text style={styles.scoreLabel}>Mat Score</Text>
                                    </View>
                                </View>

                                {/* View Study Plan Button - Prominent */}
                                <TouchableOpacity
                                    style={[styles.studyPlanButton, { borderColor: getScoreColor(analysisResult.score) }]}
                                    onPress={handleViewStudyPlan}
                                    disabled={isLoadingPlan}
                                >
                                    {isLoadingPlan ? (
                                        <Activity size={20} color={THEME.textPrimary} />
                                    ) : (
                                        <Sparkles size={20} color={THEME.textPrimary} style={{ marginRight: 8 }} />
                                    )}
                                    <Text style={styles.studyPlanButtonText}>
                                        {isLoadingPlan ? 'Generating Plan...' : 'View Study Plan (Beta)'}
                                    </Text>
                                </TouchableOpacity>

                                {/* Coach Feedback */}
                                <View style={styles.feedbackSection}>
                                    <Text style={styles.feedbackTitle}>Coach's Feedback</Text>
                                    <View style={[styles.feedbackCard, { borderLeftColor: getScoreColor(analysisResult.score) }]}>
                                        <Text style={styles.feedbackText}>
                                            &quot;{analysisResult.feedback || 'Great job on the mats today!'}&quot;
                                        </Text>
                                    </View>
                                </View>

                                {/* Recommendations */}
                                <View style={styles.feedbackSection}>
                                    <Text style={styles.feedbackTitle}>Focus Areas</Text>
                                    {analysisResult.recommendations?.map((rec, index) => (
                                        <View key={index} style={styles.recommendationItem}>
                                        <View style={[styles.bulletPoint, { backgroundColor: getScoreColor(analysisResult.score) }]} />
                                            <Text style={styles.recommendationText}>{rec}</Text>
                                        </View>
                                    ))}
                                </View>

                                <TouchableOpacity
                                    style={[styles.saveButton, { marginTop: 20, backgroundColor: getScoreColor(analysisResult.score) }]}
                                    onPress={() => setShowAnalysisModal(false)}
                                >
                                    <Text style={styles.saveButtonText}>Got it, Coach!</Text>
                                </TouchableOpacity>
                            </ScrollView>
                        ) : (
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                                <Activity size={40} color={THEME.accent} />
                                <Text style={{ color: THEME.textSecondary, marginTop: 20 }}>Loading analysis...</Text>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>


            {/* Study Plan View */}
            <TechniqueStudyView
                isVisible={showStudyPlan}
                onClose={() => setShowStudyPlan(false)}
                plan={studyPlan}
            />
        </View >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.background,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 20,
        paddingBottom: 10,
    },
    statCard: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        width: '30%',
    },
    statValue: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 5,
    },
    statLabel: {
        color: THEME.textSecondary,
        fontSize: 12,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    section: {
        marginTop: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    sectionTitle: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
    },
    calendarContainer: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        padding: 15,
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    calendarDay: {
        width: (width - 70) / 7,
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 5,
        borderRadius: 17.5,
    },
    activeDay: {
        backgroundColor: THEME.accent,
    },
    dayText: {
        color: THEME.textSecondary,
        fontSize: 12,
    },
    activeDayText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    entryCard: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
    },
    entryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    entryDate: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateText: {
        color: THEME.textPrimary,
        fontWeight: '600',
        marginRight: 10,
    },
    typeTag: {
        backgroundColor: 'rgba(76, 175, 80, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    noGiTag: {
        backgroundColor: 'rgba(33, 150, 243, 0.2)',
    },
    typeText: {
        color: THEME.textPrimary,
        fontSize: 10,
        fontWeight: 'bold',
    },
    scoreBadge: {
        backgroundColor: '#333',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    scoreText: {
        color: THEME.success,
        fontSize: 12,
        fontWeight: 'bold',
    },
    entrySummary: {
        color: THEME.textSecondary,
        fontSize: 14,
        marginBottom: 10,
    },
    entryFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    intensityIndicator: {
        flexDirection: 'row',
        gap: 4,
    },
    intensityDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#444',
    },
    activeIntensity: {
        backgroundColor: THEME.accent,
    },
    viewAnalysisButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewAnalysisText: {
        color: THEME.accent,
        fontSize: 12,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: THEME.accent,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: THEME.cardBackground,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 30 : 20,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        color: THEME.textPrimary,
        fontSize: 20,
        fontWeight: 'bold',
    },
    voiceContainer: {
        alignItems: 'center',
        marginVertical: 20,
    },
    recordButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: THEME.accent,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    recordingActive: {
        backgroundColor: THEME.success,
        transform: [{ scale: 1.1 }],
    },
    recordText: {
        color: THEME.textSecondary,
        fontSize: 14,
    },
    orText: {
        color: THEME.textSecondary,
        textAlign: 'center',
        marginVertical: 15,
    },
    input: {
        backgroundColor: '#1F2233',
        borderRadius: 12,
        padding: 15,
        color: THEME.textPrimary,
        height: 100,
        textAlignVertical: 'top',
        marginBottom: 20,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: '#1F2233',
        borderRadius: 12,
        paddingHorizontal: 15,
    },
    durationInput: {
        flex: 1,
        height: 50,
        marginBottom: 0,
        backgroundColor: 'transparent',
    },
    saveButton: {
        backgroundColor: THEME.accent,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // New Styles for Analysis Modal
    scoreContainer: {
        alignItems: 'center',
        marginVertical: 20,
    },
    scoreCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: THEME.success,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
    },
    bigScore: {
        fontSize: 40,
        fontWeight: 'bold',
        color: THEME.textPrimary,
    },
    scoreLabel: {
        fontSize: 12,
        color: THEME.textSecondary,
        marginTop: -5,
    },
    feedbackSection: {
        marginBottom: 20,
    },
    feedbackTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: THEME.textPrimary,
        marginBottom: 10,
    },
    feedbackCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 15,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: THEME.accent,
    },
    feedbackText: {
        color: THEME.textPrimary,
        fontSize: 16,
        lineHeight: 24,
        fontStyle: 'italic',
    },
    recommendationItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    bulletPoint: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: THEME.accent,
        marginTop: 8,
        marginRight: 10,
    },
    recommendationText: {
        color: THEME.textSecondary,
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
    },
    studyPlanButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginTop: 12,
        marginBottom: 20,
        backgroundColor: 'transparent',
    },
    studyPlanButtonText: {
        color: THEME.textPrimary,
        fontSize: 16,
        fontWeight: '600',
    },
    loadingContainer: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    loadingText: {
        color: THEME.textSecondary,
        fontSize: 14,
        marginTop: 10,
    },
    emptyContainer: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    emptyText: {
        color: THEME.textPrimary,
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    emptySubtext: {
        color: THEME.textSecondary,
        fontSize: 14,
        textAlign: 'center',
    },
});

export default MatDiary;
