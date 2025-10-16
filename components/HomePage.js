import React, { useState, useRef, useEffect } from 'react';
import {
    FlatList,
    Keyboard,
    Platform,
    TouchableOpacity,
    View,
    Text,
    Image,
    KeyboardAvoidingView,
    StyleSheet,
    Modal,
    Dimensions,
    Alert,
    TouchableWithoutFeedback
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Video } from 'expo-av';
import { FontAwesome } from '@expo/vector-icons';
import ErrorToast from './ErrorToast';
import FormattedText from './FormattedText';
import SampleQuestionsInput from './SampleQuestionsInput';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import CounterService from './CounterService';
import ChatHistoryService from './ChatHistoryService';
import { SampleQuestionsService } from './SampleQuestionsService';
import Logo from '../assets/images/logo.png';
import { supabase } from '../utils/supabase';
import LoadingAnimation from './LoadingAnimation';
import RatingModal from './RatingModal';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');



export default function HomePage({ onLogout }) {
    const colors = useThemeColors();
    const [activeTab, setActiveTab] = useState('ask');
    const [savedTechniques, setSavedTechniques] = useState([]);

    const [initialLoading, setInitialLoading] = useState(true);

    // Move chat state to App level so it persists across tab switches
    const [question, setQuestion] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);

    // Add state for rating functionality
    const [responseCounter, setResponseCounter] = useState(0);
    const [showRating, setShowRating] = useState(false);

    const flatListRef = useRef(null);

    // Debug logging
    console.log('🎨 Current theme colors:', colors.background);
    console.log('📝 History length:', history.length);

    useEffect(() => {
        const initializeApp = async () => {
            try {
                // Start with clean slate - clear any existing chat history on app start
                ChatHistoryService.clearAllChatHistory(setHistory, setError);

                // Load saved techniques
                await loadSavedTechniques();

                // Initialize sample questions from Supabase
                SampleQuestionsService.initialize();

                // Set a timeout to simulate loading time (adjust as needed)
                setTimeout(() => {
                    setInitialLoading(false);
                }, 6000);
            } catch (err) {
                console.error('App initialization error:', err);
                setInitialLoading(false);
            }
        };

        initializeApp();
    }, []);

    const loadSavedTechniques = async () => {
        try {
            const saved = await AsyncStorage.getItem('savedTechniques');
            if (saved) {
                setSavedTechniques(JSON.parse(saved));
            }
        } catch (err) {
            console.error('Failed to load saved techniques:', err);
        }
    };

    const handleSave = async (technique) => {
        console.log('Saving technique:', technique);
        const updated = [...savedTechniques, technique];
        setSavedTechniques(updated);
        await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
        console.log('Saved techniques updated:', updated);

        Alert.alert(
            'Technique Saved!',
            `${technique.name} has been saved to your techniques.`,
            [{ text: 'OK' }]
        );
    };

    // Add this new function to clear all saved techniques
    const handleClearAll = async () => {
        Alert.alert(
            'Clear All Techniques',
            'Are you sure you want to delete all saved techniques? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        setSavedTechniques([]);
                        await AsyncStorage.setItem('savedTechniques', JSON.stringify([]));
                        Alert.alert('Success', 'All techniques have been cleared.');
                    },
                },
            ]
        );
    };

    const handleDelete = async (name) => {
        const updated = savedTechniques.filter((t) => t.name !== name);
        setSavedTechniques(updated);
        await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
    };

    const handleLogout = async () => {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) {
                console.error('Error signing out:', error);
                setError('Failed to sign out. Please try again.');
            } else {
                console.log('Successfully signed out');
                onLogout && onLogout();
            }
        } catch (error) {
            console.error('Error signing out:', error);
            setError('Failed to sign out. Please try again.');
        }
    };

    // Updated askAI function to use chat history with rating modal tracking
    const askAI = async () => {
        if (!question.trim()) return;

        // Use ChatHistoryService instead of direct API call
        await ChatHistoryService.handleAskWithHistory(
            question,
            setHistory,
            setLoading,
            setError,
            flatListRef
        );

        // Increment response counter and check if we need to show the rating modal
        const newCount = responseCounter + 1;
        setResponseCounter(newCount);

        if (newCount % 10 === 0) {
            // Show rating modal every 10 responses
            setShowRating(true);
        }

        setQuestion('');
        Keyboard.dismiss();
    };

    // Replace the existing handleCounter function with this new implementation
    const handleCounter = async (item) => {
        // Validate technique before processing
        if (!CounterService.validateTechnique(item)) {
            setError('Invalid technique data. Cannot search for counter.');
            return;
        }

        // Use the CounterService to handle the counter request
        await CounterService.handleCounterRequest(
            item,
            setHistory,
            setLoading,
            setError,
            flatListRef
        );

        // Increment response counter and check if we need to show the rating modal
        const newCount = responseCounter + 1;
        setResponseCounter(newCount);

        if (newCount % 10 === 0) {
            // Show rating modal every 10 responses
            setShowRating(true);
        }
    };

    // Add this function to handle rating submission
    const handleRatingSubmit = (rating) => {
        console.log(`User rated: ${rating} stars`);
        // In the future, add functionality to send rating to your backend
    };

    return (
        <>
            <KeyboardAvoidingView style={styles.container(colors)} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                {/* Render all screens but only show the active one */}
                <View style={[styles.screenContainer, { display: activeTab === 'ask' ? 'flex' : 'none' }]}>
                    <AskScreen
                        onSave={handleSave}
                        question={question}
                        setQuestion={setQuestion}
                        history={history}
                        loading={loading}
                        error={error}
                        setError={setError}
                        enlargedGifUrl={enlargedGifUrl}
                        setEnlargedGifUrl={setEnlargedGifUrl}
                        flatListRef={flatListRef}
                        askAI={askAI}
                        handleCounter={handleCounter}
                        _onLogout={handleLogout}
                    />
                </View>

                <View style={[styles.screenContainer, { display: activeTab === 'saved' ? 'flex' : 'none' }]}>
                    <SavedTechniquesScreen
                        savedTechniques={savedTechniques}
                        onDelete={handleDelete}
                        onClearAll={handleClearAll}
                    />
                </View>

                <View style={[styles.screenContainer, { display: activeTab === 'drills' ? 'flex' : 'none' }]}>
                    <DrillsScreen
                        enlargedGifUrl={enlargedGifUrl}
                        setEnlargedGifUrl={setEnlargedGifUrl}
                    />
                </View>

                <View style={styles.tabBar(colors)}>
                    <TouchableOpacity
                        style={[styles.tabButton(colors), activeTab === 'ask' ? styles.tabButtonActive(colors) : null]}
                        onPress={() => setActiveTab('ask')}
                    >
                        <Text style={[styles.tabText(colors), activeTab === 'ask' ? styles.tabTextActive(colors) : null]}>Ask AI</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tabButton(colors), activeTab === 'saved' ? styles.tabButtonActive(colors) : null]}
                        onPress={() => setActiveTab('saved')}
                    >
                        <Text style={[styles.tabText(colors), activeTab === 'saved' ? styles.tabTextActive(colors) : null]}>Saved Techniques</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tabButton(colors), activeTab === 'drills' ? styles.tabButtonActive(colors) : null]}
                        onPress={() => setActiveTab('drills')}
                    >
                        <Text style={[styles.tabText(colors), activeTab === 'drills' ? styles.tabTextActive(colors) : null]}>Drills</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {/* Rating Modal */}
            <RatingModal
                visible={showRating}
                onClose={() => setShowRating(false)}
                onSubmit={handleRatingSubmit}
            />

            {/* Show initial loading animation */}
            {initialLoading && <LoadingAnimation isInitialLoading={true} />}
        </>
    );
}

function AskScreen({
    onSave,
    question,
    setQuestion,
    history,
    loading,
    error,
    setError,
    enlargedGifUrl,
    setEnlargedGifUrl,
    flatListRef,
    askAI,
    handleCounter,
    _onLogout
}) {
    const colors = useThemeColors();
    const spacing = useThemeSpacing();

    const hasAsked = history.length > 0;

    const renderMessage = ({ item, index: _index }) => (
        <View style={[styles.messageBubble(spacing), item.type === 'user' ? styles.messageBubbleUser(colors) : styles.messageBubbleAI(colors)]}>
            {item.type === 'user' ? (
                <Text style={[styles.messageText, { color: colors.background }]}>
                    {item.text}
                </Text>
            ) : (
                <>
                    <FormattedText
                        text={item.text}
                        style={styles.messageText}
                        colors={colors}
                    />
                    {getMediaUrl(item) && (
                        <>
                            <TouchableOpacity
                                onPress={() => setEnlargedGifUrl(getMediaUrl(item))}
                            >
                                {getMediaType(item) === 'video' ? (
                                    <Video
                                        source={{ uri: getMediaUrl(item) }}
                                        style={styles.gif(spacing)}
                                        resizeMode="contain"
                                        shouldPlay={true}
                                        isLooping={true}
                                        isMuted={true}
                                        onError={(error) => console.log('Video error:', error)}
                                    />
                                ) : (
                                    <Image
                                        source={{ uri: getMediaUrl(item) }}
                                        style={styles.gif(spacing)}
                                        resizeMode="contain"
                                        onError={(error) => console.log('Image error:', error)}
                                    />
                                )}
                            </TouchableOpacity>
                            <View style={styles.actionRow}>
                                <TouchableOpacity
                                    style={styles.smallButton(colors, spacing)}
                                    onPress={() =>
                                        onSave({
                                            name: item.technique || item.metadata?.Technique || 'Unknown Technique',
                                            gifUrl: getMediaUrl(item)
                                        })
                                    }
                                >
                                    <Text style={styles.smallButtonText(colors)}>Save</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.smallButton(colors, spacing)} onPress={() => handleCounter(item)}>
                                    <Text style={styles.smallButtonText(colors)}>Counter</Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </>
            )}
        </View>
    );

    return (
        <View style={styles.screenWrapper(colors)} testID="ask-screen">
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.topHeader}>
                    <View style={styles.headerRow}>
                        <View style={styles.headerContent}>
                            {!hasAsked ? (
                                <>
                                    <Image source={Logo} style={styles.logoImage} resizeMode="contain" />
                                    <Text style={styles.subtitle(colors)}>
                                        Ask a BJJ technique question. Get an answer — With a GIF.
                                    </Text>
                                </>
                            ) : (
                                <Text style={styles.title(colors)}>
                                    SubmissionSens<Text style={styles.aiText(colors)}>AI</Text>
                                </Text>
                            )}
                        </View>
                        <TouchableOpacity
                            style={styles.logoutButton(colors)}
                            onPress={_onLogout}
                        >
                            <FontAwesome name="sign-out" size={20} color={colors.text} />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableWithoutFeedback>

            <View style={styles.chatContainer}>
                <FlatList
                    ref={flatListRef}
                    data={history}
                    renderItem={renderMessage}
                    keyExtractor={(_, index) => index.toString()}
                    style={styles.chatList}
                    contentContainerStyle={styles.chatListContent}
                />
            </View>

            <SampleQuestionsInput
                question={question}
                setQuestion={setQuestion}
                onAskAI={askAI}
                loading={loading}
                disabled={loading}
            />

            {/* GIF Modal */}
            <Modal
                visible={!!enlargedGifUrl}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setEnlargedGifUrl(null)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay(colors)}
                    activeOpacity={1}
                    onPress={() => setEnlargedGifUrl(null)}
                >
                    <View style={styles.modalBackground}>
                        <View style={styles.gifContainer}>
                            {enlargedGifUrl && (
                                <>
                                    {isVideoUrl(enlargedGifUrl) ? (
                                        <Video
                                            source={{ uri: enlargedGifUrl }}
                                            style={styles.modalGif}
                                            resizeMode="contain"
                                            shouldPlay={true}
                                            isLooping={true}
                                            isMuted={true}
                                            onError={(error) => console.log('Video error:', error)}
                                        />
                                    ) : (
                                        <Image
                                            source={{ uri: enlargedGifUrl }}
                                            style={styles.modalGif}
                                            resizeMode="contain"
                                        />
                                    )}
                                    <TouchableOpacity
                                        style={styles.closeButton(colors)}
                                        onPress={() => setEnlargedGifUrl(null)}
                                    >
                                        <FontAwesome name="close" color="#000" size={24} />
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>

            {loading && <LoadingAnimation />}
            {error && <ErrorToast message={error} onClose={() => setError(null)} />}
        </View>
    );
}

function SavedTechniquesScreen({ savedTechniques = [], onClearAll }) {
    const colors = useThemeColors();
    const spacing = useThemeSpacing();

    return (
        <View style={styles.screenWrapper(colors)}>
            <View style={styles.topHeader}>
                <Text style={styles.title(colors)}>My Saved Techniques</Text>
                {savedTechniques && savedTechniques.length > 0 && (
                    <TouchableOpacity
                        style={styles.clearButton(colors, spacing)}
                        onPress={onClearAll}
                    >
                        <Text style={styles.clearButtonText(colors)}>Clear All</Text>
                    </TouchableOpacity>
                )}
            </View>
            {savedTechniques && savedTechniques.length === 0 ? (
                <Text style={styles.emptyText(colors, spacing)}>No techniques saved yet.</Text>
            ) : (
                <FlatList
                    data={savedTechniques || []}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={({ item }) => {
                        console.log('Rendering saved item:', item);
                        return (
                            <View style={[styles.savedTechniqueBubble(spacing), styles.messageBubbleAI(colors)]}>
                                <Text style={styles.messageTextAI(colors)}>{item.name}</Text>
                                <TouchableOpacity>
                                    {isVideoUrl(item.gifUrl) ? (
                                        <Video
                                            source={{ uri: item.gifUrl }}
                                            style={[styles.gif(spacing), { marginTop: spacing.md }]}
                                            resizeMode="contain"
                                            shouldPlay={true}
                                            isLooping={true}
                                            isMuted={true}
                                            useNativeControls={false}
                                            onError={(error) => console.log('Video load error:', error, 'URL:', item.gifUrl)}
                                        />
                                    ) : (
                                        <Image
                                            source={{ uri: item.gifUrl }}
                                            style={[styles.gif(spacing), { marginTop: spacing.md }]}
                                            resizeMode="contain"
                                            onError={(error) => console.log('GIF load error:', error, 'URL:', item.gifUrl)}
                                        />
                                    )}
                                </TouchableOpacity>
                            </View>
                        );
                    }}
                    contentContainerStyle={styles.chatListContent}
                />
            )}
        </View>
    );
}

function DrillsScreen({ enlargedGifUrl, setEnlargedGifUrl }) {
    const colors = useThemeColors();
    const spacing = useThemeSpacing();

    const renderDrillItem = ({ item }) => (
        <View style={styles.drillCard(colors, spacing)}>
            <Text style={styles.drillTitle(colors)}>{item.title}</Text>
            <Text style={styles.drillDescription(colors)}>{item.description}</Text>
            <View style={styles.drillTypeContainer}>
                <Text style={styles.drillType(colors)}>{item.type.toUpperCase()}</Text>
            </View>
            <TouchableOpacity
                onPress={() => setEnlargedGifUrl(item.gifUrl)}
                style={styles.drillGifContainer}
            >
                {isVideoUrl(item.gifUrl) ? (
                    <Video
                        source={{ uri: item.gifUrl }}
                        style={styles.drillGif}
                        resizeMode="cover"
                        shouldPlay={true}
                        isLooping={true}
                        isMuted={true}
                        onError={(error) => console.log('Video error:', error)}
                    />
                ) : (
                    <Image
                        source={{ uri: item.gifUrl }}
                        style={styles.drillGif}
                        resizeMode="cover"
                        onError={(error) => console.log('GIF load error:', error)}
                    />
                )}
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.screenWrapper(colors)} testID="drills-screen">
            <View style={styles.topHeader}>
                <Text style={styles.title(colors)}>BJJ Drills</Text>
                <Text style={styles.subtitle(colors)}>
                    Practice these fundamental movements to improve your game
                </Text>
            </View>

            <FlatList
                data={DRILLS_DATA}
                renderItem={renderDrillItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.drillsListContent}
                showsVerticalScrollIndicator={false}
            />

            {/* GIF Modal - same as in AskScreen */}
            <Modal
                visible={!!enlargedGifUrl}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setEnlargedGifUrl(null)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay(colors)}
                    activeOpacity={1}
                    onPress={() => setEnlargedGifUrl(null)}
                >
                    <View style={styles.modalBackground}>
                        <View style={styles.gifContainer}>
                            {enlargedGifUrl && (
                                <>
                                    {isVideoUrl(enlargedGifUrl) ? (
                                        <Video
                                            source={{ uri: enlargedGifUrl }}
                                            style={styles.modalGif}
                                            resizeMode="contain"
                                            shouldPlay={true}
                                            isLooping={true}
                                            isMuted={true}
                                            onError={(error) => console.log('Video error:', error)}
                                        />
                                    ) : (
                                        <Image
                                            source={{ uri: enlargedGifUrl }}
                                            style={styles.modalGif}
                                            resizeMode="contain"
                                        />
                                    )}
                                    <TouchableOpacity
                                        style={styles.closeButton(colors)}
                                        onPress={() => setEnlargedGifUrl(null)}
                                    >
                                        <FontAwesome name="close" color="#000" size={24} />
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const isVideoUrl = (url) => {
    if (!url) return false;
    return url.toLowerCase().includes('.mp4') ||
        url.toLowerCase().includes('.mov') ||
        url.toLowerCase().includes('.avi');
};

const getMediaUrl = (item) => {
    return item.gifUrl || item.metadata?.cloudinary_link;
};

const getMediaType = (item) => {
    const url = getMediaUrl(item);
    if (!url) return null;

    // Check if it's a video based on URL or metadata
    if (isVideoUrl(url) || item.metadata?.media_type === 'video') {
        return 'video';
    }
    return 'image';
};

const DRILLS_DATA = [
    {
        id: '1',
        title: 'Collar Tie Grip Breaking Drill',
        description: 'Basic drill for breaking collar tie grips',
        gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222457/submission_sensai/3.Grips%20And%20Grip%20Breaking_204_213.gif', // Replace with your GIF URL
        type: 'standup'
    },
    {
        id: '2',
        title: 'Arm Drag Takedown Drill',
        description: 'High percentage takedown from double wrist grip',
        gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222553/submission_sensai/6.D-1%20Killer%20Takedown_519_544.gif', // Replace with your GIF URL
        type: 'standup'
    },
    {
        id: '3',
        title: 'Knee on Belly Side-to Side Drills',
        description: 'Drills to practice moving dynamically from knee on belly position',
        gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277610/submission_sensai/108.Arm%20Bar%20From%20Knee%20On%20Belly%20Position_13_21.gif', // Replace with your GIF URL
        type: 'Movement'
    },
    {
        id: '4',
        title: 'Triangle, Armbar, Omoplata Drills From Closed Guard',
        description: 'Chaining attacks from closed guard',
        gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757720574/submission_sensai/40.Arm%20Bar%2C%20Triangle%2C%20Omaplata%20Review%20into%203%20Brothers%20Drill_86_95.gif', // Replace with your GIF URL
        type: 'closed guard'
    },
    {
        id: '5',
        title: 'Granby Roll from Turtle',
        description: 'Intermediate escape and movement technique (can be practiced solo)',
        gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277894/submission_sensai/98.Turtle%20Bottom%20Basics%20Roll%20Out_92_99.gif', // Replace with your GIF URL
        type: 'escape'
    },
    {
        id: '6',
        title: 'North South Kimura Defense',
        description: 'Drill to counter the most common north south attack: the kimura',
        gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757223094/submission_sensai/17.North%20South%20Kimura%20Defense%20Stage%201_243_254.gif', // Replace with your GIF URL
        type: 'submission defense'
    }
];

const styles = StyleSheet.create({
    container: (colors) => ({
        flex: 1,
        backgroundColor: colors.background,
    }),
    screenWrapper: (colors) => ({
        flex: 1,
        backgroundColor: colors.background,
    }),
    topHeader: {
        paddingTop: 60,
        paddingHorizontal: 16,
        paddingBottom: 16,
        alignItems: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    headerContent: {
        flex: 1,
        alignItems: 'center',
    },
    logoutButton: (colors) => ({
        padding: 8,
        borderRadius: 20,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border || '#ccc',
    }),
    logoImage: {
        width: 80,
        height: 80,
        marginBottom: 16,
    },
    title: (colors) => ({
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 8,
    }),
    subtitle: (colors) => ({
        fontSize: 16,
        color: colors.secondaryText,
        textAlign: 'center',
        lineHeight: 24,
    }),
    aiText: (colors) => ({
        color: colors.primary,
    }),
    chatContainer: {
        flex: 1,
    },
    chatList: {
        flex: 1,
    },
    chatListContent: {
        padding: 16,
        paddingBottom: 20,
    },
    messageBubble: (spacing) => ({
        padding: spacing.md,
        marginVertical: spacing.sm,
        borderRadius: 10,
        maxWidth: '85%',
    }),
    messageBubbleUser: (colors) => ({
        backgroundColor: colors.primary,
        alignSelf: 'flex-end',
    }),
    messageBubbleAI: (colors) => ({
        backgroundColor: colors.card,
        alignSelf: 'flex-start',
    }),
    messageText: {
        fontSize: 16,
    },
    messageTextAI: (colors) => ({
        color: colors.text,
    }),
    gif: (spacing) => ({
        width: '100%',
        height: 200,
        marginTop: spacing.sm,
        borderRadius: 10,
        alignSelf: 'center',
    }),

    // Modal styles
    modalOverlay: (_colors) => ({  // Changed colors to _colors
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    }),

    modalBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },

    gifContainer: {
        position: 'relative',
        maxWidth: screenWidth * 0.9,
        maxHeight: screenHeight * 0.8,
        justifyContent: 'center',
        alignItems: 'center',
    },

    modalGif: {
        width: screenWidth * 0.9,
        height: screenHeight * 0.8,
        borderRadius: 10,
    },

    closeButton: (colors) => ({
        position: 'absolute',
        top: 200,
        right: 0,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        borderWidth: 1,
        borderColor: colors.border || '#ccc',
    }),

    actionRow: {
        flexDirection: 'row',
        marginTop: 4,
    },
    smallButton: (colors, spacing) => ({
        backgroundColor: colors.primary,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        borderRadius: 8,
        marginRight: spacing.sm,
    }),
    smallButtonText: (colors) => ({
        color: colors.background,
        fontSize: 14,
        fontWeight: 'bold',
    }),
    tabBar: (colors) => ({
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: TAB_HEIGHT,
        flexDirection: 'row',
        borderTopWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.background,
    }),
    tabButton: (colors) => ({
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
    }),
    tabButtonActive: (colors) => ({
        backgroundColor: colors.card,
    }),
    tabText: (colors) => ({
        color: colors.text,
        fontWeight: 'bold',
        fontSize: 12,
    }),
    tabTextActive: (colors) => ({
        color: colors.primary,
    }),
    emptyText: (colors, spacing) => ({
        textAlign: 'center',
        marginTop: spacing.lg,
        color: colors.secondaryText,
    }),
    screenContainer: {
        flex: 1,
    },
    clearButton: (colors, spacing) => ({
        backgroundColor: '#d32f2f',
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: 8,
        marginTop: 8,
    }),

    clearButtonText: (_colors) => ({  // Changed colors to _colors
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
    }),

    // Add this NEW style for full-width saved techniques
    savedTechniqueBubble: (spacing) => ({
        padding: spacing.md,
        marginVertical: spacing.sm,
        borderRadius: 10,
        width: '100%', // Full width instead of maxWidth: '85%'
    }),

    // Drills screen styles
    drillsListContent: {
        padding: 16,
        paddingBottom: TAB_HEIGHT + 20,
    },
    drillCard: (colors, spacing) => ({
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: spacing.md,
        marginBottom: spacing.md,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    }),
    drillTitle: (colors) => ({
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 4,
    }),
    drillDescription: (colors) => ({
        fontSize: 14,
        color: colors.secondaryText,
        marginBottom: 8,
        lineHeight: 20,
    }),
    drillTypeContainer: {
        alignSelf: 'flex-start',
        marginBottom: 12,
    },
    drillType: (colors) => ({
        fontSize: 12,
        fontWeight: 'bold',
        color: colors.primary,
        backgroundColor: colors.primary + '20',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        overflow: 'hidden',
    }),
    drillGifContainer: {
        borderRadius: 8,
        overflow: 'hidden',
    },
    drillGif: {
        width: '100%',
        height: 200,
        borderRadius: 8,
    },
});