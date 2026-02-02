import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StatusBar,
    ActivityIndicator,
    FlatList,
    Dimensions,
    Alert,
    Modal,
    Animated,
    Keyboard,
    Pressable, // Added Pressable
    TouchableWithoutFeedback
} from 'react-native';
import { Menu, Mic, Send, Shield, Zap, Move, Lock, MessageSquare, ChevronLeft, ChevronDown, ChevronUp, Bookmark, Grid, Search, Trash2, ToggleLeft, ToggleRight, X, ArrowUp, ArrowDown, Anchor, Activity, Skull, Target, UserCheck, RefreshCcw, Circle, Layout, LogOut, Layers, Box, Book, FlaskConical, Sparkles, Smartphone, Video as VideoIcon, BrainCircuit, Plus, Check, HelpCircle } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VideoPlayer from './VideoPlayer';
import { SampleQuestionsService } from './SampleQuestionsService';
import StudyPlanService from './StudyPlanService';
import ChatHistoryService from './ChatHistoryService';
import { API_BASE_URL } from '../config/env';
import { getAuthHeaders } from '../utils/auth';
import Logo from '../assets/images/logo_full.jpg';
import InstaIcon from '../assets/images/insta (2).png';
import StaticGifDisplay from './StaticGifDisplay';
import HamburgerMenu from './HamburgerMenu';
import { useRevenueCat } from './hooks/useRevenueCat';
import { useUsageLimit } from './hooks/useUsageLimit';
import MatDiary from './MatDiary';
import { BlueBeltBlueprint, FightIQTrainer } from './FeatureProposals';
import { supabase } from '../utils/supabase';
import TechniqueStudyView from './TechniqueStudyView';
import VideoCoachScreen from './VideoCoachScreen';
import { BottomNavigationBar } from './BottomNavigationBar';
import SavedTechniquesScreen from './SavedTechniquesScreen';
import { THEME } from '../theme/Theme';
import StudyPlanListScreen from './StudyPlanListScreen';
import SaveToast from './SaveToast';
import DebugDataViewer from './DebugDataViewer';


const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Helper to reliably get technique title from various possible properties
const getTechniqueTitle = (item) => {
    if (!item) return 'Unknown Technique';
    return item.technique || 
           item.metadata?.Technique || 
           item.metadata?.technique || 
           item.name || 
           item.metadata?.name || 
           item.title || 
           item.metadata?.title || 
           'Unknown Technique';
};

const QuickActionCategoryRow = ({ category, onOpenTechnique }) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                // Get auth headers (includes JWT token if user is authenticated)
                const authHeaders = await getAuthHeaders();

                const response = await fetch(`${API_BASE_URL}/category`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...authHeaders
                    },
                    body: JSON.stringify({ category })
                });
                const data = await response.json();
                if (data.success && data.matches) {
                    setItems(data.matches);
                }
            } catch (err) {
                console.log(`Failed to load ${category}`, err);
            } finally {
                setLoading(false);
            }
        };
        fetchItems();
    }, [category]);

    if (loading) return (
        <View style={{ marginBottom: 20, minHeight: 150, justifyContent: 'center' }}>
            <ActivityIndicator color={THEME.accent} />
        </View>
    );

    if (items.length === 0) return null;

    return (
        <View style={{ marginBottom: 25 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 }}>
                <Text style={{ color: THEME.textPrimary, fontSize: 18, fontWeight: 'bold' }}>{category}</Text>
                <ChevronLeft size={16} color={THEME.textSecondary} style={{ transform: [{ rotate: '180deg' }], marginLeft: 4, opacity: 0.5 }} />
            </View>
            <FlatList
                horizontal
                data={items}
                keyExtractor={(item) => item.gifUrl || Math.random().toString()}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20 }}
                renderItem={({ item }) => {
                    const mediaUrl = item.gifUrl || item.metadata?.cloudinary_link;
                    const isVideo = mediaUrl && (mediaUrl.endsWith('.mp4') || mediaUrl.endsWith('.mov'));

                    return (
                        <TouchableOpacity
                            style={{ marginRight: 15, width: 220 }}
                            onPress={() => onOpenTechnique(mediaUrl, item.technique || item.metadata?.Technique)}
                        >
                            <View style={{ height: 140, backgroundColor: '#333', borderRadius: 12, overflow: 'hidden', marginBottom: 8 }}>
                                {isVideo ? (
                                    <VideoPlayer
                                        source={{ uri: mediaUrl }}
                                        style={{ width: '100%', height: '100%' }}
                                        resizeMode="cover"
                                        shouldPlay={true}
                                        isLooping={true}
                                        isMuted={true}
                                        useNativeControls={false}
                                    />
                                ) : (
                                    <Image
                                        source={{ uri: mediaUrl }}
                                        style={{ width: '100%', height: '100%' }}
                                        resizeMode="cover"
                                    />
                                )}
                                <View style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', padding: 4, borderRadius: 4 }}>
                                    <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>{isVideo ? 'VIDEO' : 'GIF'}</Text>
                                </View>
                            </View>
                            <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '600' }} numberOfLines={2}>
                                {getTechniqueTitle(item)}
                            </Text>
                        </TouchableOpacity>
                    );
                }}
            />
        </View>
    );
};

const ChatHomeScreen = ({ onMenuPress, onBackPress }) => {
    const [inputText, setInputText] = useState('');
    const [suggestedQuestions, setSuggestedQuestions] = useState([]);
    const [isGifVisible, setIsGifVisible] = useState(true); // Default to true for Standard Mode

    // Update isGifVisible when mode changes
    useEffect(() => {
        if (isInteractiveMode) {
            setIsGifVisible(false);
        } else {
            setIsGifVisible(true);
        }
    }, [isInteractiveMode]);
    const [fundamentalQuestions, setFundamentalQuestions] = useState([]);
    const [randomGif, setRandomGif] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isDebugVisible, setIsDebugVisible] = useState(false);
    
    const { presentPaywall, isPremiumUser } = useRevenueCat();
    // No longer passing isPremiumUser, it consumes it internally
    const { checkAndIncrementUsage, usageCount, limit } = useUsageLimit();

    // GIF Viewer State
    const [currentGifUrl, setCurrentGifUrl] = useState(null);
    const [topMatches, setTopMatches] = useState([]);
    const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);
    const [isInteractiveMode, setIsInteractiveMode] = useState(false);
    const [visibleMessageIndex, setVisibleMessageIndex] = useState(null); // Track which message is in view
    const [userId, setUserId] = useState(null); // User ID from Supabase auth
    const [user, setUser] = useState(null); // Full user object from Supabase auth

    // Animation for Interactive Mode Toggle
    const [interactiveModeScale] = useState(new Animated.Value(1));
    const [interactiveModeOpacity] = useState(new Animated.Value(1));

    const [showInteractiveModeInfo, setShowInteractiveModeInfo] = useState(false);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false); // Track keyboard visibility

    // Keyboard Listeners for Dynamic Input Positioning
    useEffect(() => {
        const showListener = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setIsKeyboardVisible(true));
        const hideListener = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setIsKeyboardVisible(false));
        return () => {
            showListener.remove();
            hideListener.remove();
        };
    }, []);


    const [currentStudyPlan, setCurrentStudyPlan] = useState(null);
    const [studyPlanFocus, setStudyPlanFocus] = useState('');
    const [showStudyPlanModal, setShowStudyPlanModal] = useState(false);
    const [isViewingCollection, setIsViewingCollection] = useState(false); // Track if inside a collection view

    // Collections Save Workflow State
    const [techniqueToAddToCollection, setTechniqueToAddToCollection] = useState(null);
    const [showCollectionModal, setShowCollectionModal] = useState(false);
    const [userCollections, setUserCollections] = useState([]);
    const [showCollectionSuccessToast, setShowCollectionSuccessToast] = useState(false);
    const [targetCollectionName, setTargetCollectionName] = useState('');
    const [showCreateCollectionInput, setShowCreateCollectionInput] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');

    // Fetch study plan when accessing home
    useEffect(() => {
        if (activeTab === 'home') {
            loadStudyPlan();
        }
    }, [activeTab]);

    const loadStudyPlan = async () => {
        const data = await StudyPlanService.getCurrentPlan();
        if (data && data.plan) {
            setCurrentStudyPlan(data.plan);
            setStudyPlanFocus(data.focusArea || 'General Improvement');
        }
    };

    // Load Technique of the Day
    useEffect(() => {
        const loadTechniqueOfDay = async () => {
            // Hardcoded fallback data to ensure it's never blank initially if possible, 
            // or we set it immediately if fetch fails.
            const fallbackTechnique = {
                uri: "https://thumbs.gfycat.com/DangerousNarrowHylaeosaurus-size_restricted.gif", // Example or placeholder
                title: "Armbar from Guard",
                match: { technique: "Armbar from Guard" }
            };

            if (activeTab === 'home') {
                try {
                    // Pick a random technique from sample questions to keep it fresh
                    const randomQuestion = SampleQuestionsService.getRandomSampleQuestions(1)[0] || "Armbar";
                    console.log("Fetching Technique of the Day for:", randomQuestion);

                    const result = await ChatHistoryService.askQuestionWithHistory(`Show me a GIF for ${randomQuestion}`, "tech_of_day_session", false);

                    if (result.success && result.data && (result.data.gifUrl || result.data.topMatches?.length > 0)) {
                        const gif = result.data.gifUrl || result.data.topMatches[0].gifUrl || result.data.topMatches[0].metadata?.cloudinary_link;
                        const techniqueName = result.data.metadata?.Technique || result.data.topMatches?.[0]?.technique || randomQuestion;

                        if (gif) {
                            setRandomGif({
                                uri: gif,
                                title: techniqueName,
                                match: result.data.topMatches?.[0] || { technique: techniqueName, gifUrl: gif }
                            });
                            return;
                        }
                    }
                    // If we fall through here, API failed to give a GIF, use fallback
                    console.log("API returned no GIF, using fallback");
                    setRandomGif(fallbackTechnique);

                } catch (e) {
                    console.log("Failed to load technique of the day", e);
                    setRandomGif(fallbackTechnique);
                }
            }
        };

        loadTechniqueOfDay();
    }, []); // Run once on mount

    // Animation for Interactive Mode Toggle
    useEffect(() => {
        if (isInteractiveMode) {
            // Scale animation for button
            Animated.sequence([
                Animated.timing(interactiveModeScale, {
                    toValue: 1.2,
                    duration: 150,
                    useNativeDriver: true,
                }),
                Animated.timing(interactiveModeScale, {
                    toValue: 1,
                    duration: 150,
                    useNativeDriver: true,
                }),
            ]).start();

            // Flicker animation for text
            Animated.sequence([
                Animated.timing(interactiveModeOpacity, { toValue: 0.2, duration: 100, useNativeDriver: true }),
                Animated.timing(interactiveModeOpacity, { toValue: 1, duration: 100, useNativeDriver: true }),
                Animated.timing(interactiveModeOpacity, { toValue: 0.2, duration: 100, useNativeDriver: true }),
                Animated.timing(interactiveModeOpacity, { toValue: 1, duration: 100, useNativeDriver: true }),
            ]).start();
        } else {
            interactiveModeOpacity.setValue(1);
        }
    }, [isInteractiveMode]);

    // Saved GIFs State
    const [savedTechniques, setSavedTechniques] = useState([]);
    const [activeTab, setActiveTab] = useState('home'); // 'home', 'chat', 'saved', 'diary', 'labs'

    // Search & Menu State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isMenuVisible, setIsMenuVisible] = useState(false);

    // Quick Action Carousel State
    const [quickActionModalVisible, setQuickActionModalVisible] = useState(false);
    const [quickActionItems, setQuickActionItems] = useState([]);
    const [quickActionTitle, setQuickActionTitle] = useState('');
    const [isQuickActionsExpanded, setIsQuickActionsExpanded] = useState(false);

    const flatListRef = useRef(null);

    // Hardcoded GIFs from DrillsScreen.js for random selection
    const availableGifs = [
        {
            name: 'Collar Tie Grip Breaking',
            url: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222457/submission_sensai/3.Grips%20And%20Grip%20Breaking_204_213.gif'
        },
        {
            name: 'Arm Drag Takedown',
            url: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222553/submission_sensai/6.D-1%20Killer%20Takedown_519_544.gif'
        },
        {
            name: 'Knee on Belly Drills',
            url: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277610/submission_sensai/108.Arm%20Bar%20From%20Knee%20On%20Belly%20Position_13_21.gif'
        },
        {
            name: 'Closed Guard Attacks',
            url: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757720574/submission_sensai/40.Arm%20Bar%2C%20Triangle%2C%20Omaplata%20Review%20into%203%20Brothers%20Drill_86_95.gif'
        },
        {
            name: 'Granby Roll',
            url: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277894/submission_sensai/98.Turtle%20Bottom%20Basics%20Roll%20Out_92_99.gif'
        }
    ];

    useEffect(() => {
        // Get current user from Supabase
        const getUser = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.user) {
                    setUserId(session.user.id);
                    setUser(session.user);
                }
            } catch (error) {
                console.error('Error getting user session:', error);
            }
        };

        getUser();

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (session?.user) {
                setUserId(session.user.id);
                setUser(session.user);
            } else {
                setUserId(null);
                setUser(null);
            }
        });

        // Initialize services
        const init = async () => {
            await SampleQuestionsService.initialize();
            await SampleQuestionsService.initialize();
            const questions = SampleQuestionsService.getRandomSampleQuestions(3);
            setSuggestedQuestions(questions);
            setFundamentalQuestions(SampleQuestionsService.getFundamentalQuestions());

            // Load chat history
            await ChatHistoryService.initializeChatHistory(setChatHistory, setLoading);

            // Pick a random GIF
            const random = availableGifs[Math.floor(Math.random() * availableGifs.length)];
            setRandomGif(random);

            // Load saved techniques
            loadSavedTechniques();
        };

        init();

        return () => {
            subscription.unsubscribe();
        };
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

    // Reload saved techniques when tab changes
    useEffect(() => {
        if (activeTab === 'saved') {
            loadSavedTechniques();
        }
    }, [activeTab]);

    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('Saved!');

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

            const newTechnique = {
                name: name || 'Saved Technique',
                gifUrl,
                gifUrl,
                date: new Date().toISOString()
            };
            setTechniqueToAddToCollection(newTechnique);
            const updated = [...currentSaved, newTechnique];
            setSavedTechniques(updated);
            await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
            // Show toast
            setToastMessage('Saved!');
            setShowToast(true);
        } catch (error) {
            console.error('Error saving technique:', error);
            Alert.alert('Error', 'Failed to save technique. Please try again.');
        }
    };

    const handleDeleteSavedGif = async (gifUrl) => {
        const updated = savedTechniques.filter(t => t.gifUrl !== gifUrl);
        setSavedTechniques(updated);
        await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
    };

    // Update GIF viewer when chat history changes (e.g. new AI response)
    useEffect(() => {
        if (chatHistory.length > 0) {
            const lastMessage = chatHistory[chatHistory.length - 1];
            if (lastMessage.type === 'ai') {
                // Always update, even if null (to clear the viewer)
                setCurrentGifUrl(lastMessage.gifUrl || null);

                if (lastMessage.topMatches) {
                    setTopMatches(lastMessage.topMatches);
                } else {
                    setTopMatches([]);
                }
            }
        } else {
            // Reset when chat history is empty
            setVisibleMessageIndex(null);
        }
    }, [chatHistory]);

    // Update GIF display based on visible message when scrolling
    useEffect(() => {
        if (visibleMessageIndex !== null && chatHistory[visibleMessageIndex]) {
            const visibleMessage = chatHistory[visibleMessageIndex];
            if (visibleMessage.type === 'ai') {
                // Always update GIF when scrolling to an AI message
                // If it has a GIF, show it; if not, clear it (or keep last one - your choice)
                if (visibleMessage.gifUrl) {
                    setCurrentGifUrl(visibleMessage.gifUrl);
                    if (visibleMessage.topMatches) {
                        setTopMatches(visibleMessage.topMatches);
                    } else {
                        setTopMatches([]);
                    }
                } else {
                    // If AI message has no GIF, clear the display
                    setCurrentGifUrl(null);
                    setTopMatches([]);
                }
            } else {
                // If visible message is a user message, don't change the GIF
                // Keep showing the last AI message's GIF
            }
        }
    }, [visibleMessageIndex, chatHistory]);

    const handleClearChat = () => {
        Alert.alert(
            "Clear Chat",
            "Are you sure you want to clear the conversation?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Clear",
                    style: "destructive",
                    onPress: () => {
                        setChatHistory([]);
                        setCurrentGifUrl(null);
                        setTopMatches([]);
                        setActiveTab('home'); // Optional: return to home view
                    }
                }
            ]
        );
    };

    const handleSend = async (textOverride = null) => {
        // If textOverride is an event (object), ignore it and use inputText
        const question = (typeof textOverride === 'string' && textOverride) ? textOverride : inputText;
        if (!question || !question.trim()) return;

        // Check usage request limit
        const canProceed = await checkAndIncrementUsage();
        if (!canProceed) {
            console.log("Usage limit reached. Presenting paywall.");
            const purchased = await presentPaywall();

            if (purchased) {
                console.log("User purchased premium. Proceeding with message.");
                // Proceed with sending the message
            } else {
                // User cancelled or error
                return;
            }
        }

        setInputText(''); // Clear input immediately
        Keyboard.dismiss(); // Dismiss keyboard when sending
        setActiveTab('chat'); // Switch to chat view

        try {
            console.log('🔘 ChatHomeScreen: Sending message with isInteractiveMode:', isInteractiveMode);
            await ChatHistoryService.handleAskWithHistory(
                question,
                setChatHistory,
                setLoading,
                setError,
                flatListRef,
                isInteractiveMode,
                userId
            );

        } catch (err) {
            console.error("Error sending message:", err);
            setError("Failed to send message");
        }
    };

    const handleSuggestedQuestionPress = (question) => {
        // Automatically send the message
        handleSend(question);
    };

    const handleSearch = async (text) => {
        setInputText(text);
        setSearchQuery(text);

        if (text.trim().length > 0) {
            setIsSearching(true);
            // 1. Local Search
            const localMatches = SampleQuestionsService.searchQuestions(text);

            // 2. If few local matches, maybe search backend (optional, but good for "creative" Pinecone usage)
            // For now, let's mix them or just use local for speed, and backend for "Quick Action" style search
            // If the user pauses typing, we could trigger backend search.

            setSearchResults(localMatches);
        } else {
            setSearchResults([]);
        }
    };

    const handleBack = () => {
        if (activeTab !== 'home') {
            setActiveTab('home');
            return;
        }

        if (chatHistory.length > 0) {
            // If in chat, clear history to go back to "Home" state
            setChatHistory([]);
            setCurrentGifUrl(null);
            setTopMatches([]);
        } else {
            // If already at home, call parent onBackPress (optional, or exit)
            if (onBackPress) onBackPress();
        }
    };

    const handleQuickAction = async (category) => {
        setLoading(true);
        const url = `${API_BASE_URL}/category`;
        try {
            // Get auth headers (includes JWT token if user is authenticated)
            const authHeaders = await getAuthHeaders();
            console.log('handleQuickAction - category:', category);
            console.log('handleQuickAction - URL:', url);
            console.log('handleQuickAction - authHeaders:', authHeaders);
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders
                },
                body: JSON.stringify({ category })
            });

            const data = await response.json();
            console.log('data:', data);
            if (data.success && data.matches?.length > 0) {
                setQuickActionItems(data.matches);
                setQuickActionTitle(category);
                setQuickActionModalVisible(true);
            } else {
                console.warn(`No techniques found for ${category}`, data);
                Alert.alert('No Results', `No techniques found for ${category}`);
            }

        } catch (err) {
            console.error("Quick action error:", err);
            console.error("Quick action error - URL was:", url);
            Alert.alert('Connection Error', `Failed to fetch techniques. Please check your connection.\n\nError: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };



    const handleLogout = async () => {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) {
                console.error('Error signing out:', error);
                Alert.alert('Error', 'Failed to sign out. Please try again.');
            } else {
                // User will be signed out and app state will update via auth state change listener
                setUser(null);
                setUserId(null);
            }
        } catch (error) {
            console.error('Error signing out:', error);
            Alert.alert('Error', 'Failed to sign out. Please try again.');
        }
    };

    const quickActions = [
        { id: '5', label: 'Escapes', icon: LogOut },
        { id: '4', label: 'Submissions', icon: Zap },
        { id: '3', label: 'Passes', icon: Move },
        { id: '7', label: 'Leg Locks', icon: Lock },
        { id: '9', label: 'Positional Escapes', icon: LogOut },
        { id: '1', label: 'Standup', icon: ArrowUp },
        { id: '2', label: 'Guard', icon: Shield },
        { id: '6', label: 'Submission Defense', icon: Shield },
        { id: '8', label: 'Pin', icon: Anchor },
        { id: '10', label: 'Front Headlock', icon: Skull },
        { id: '11', label: 'Mount', icon: ArrowDown },
        { id: '12', label: 'Back Control', icon: UserCheck },
        { id: '13', label: 'Wrestling', icon: Activity },
        { id: '14', label: 'Judo', icon: RefreshCcw },
        { id: '15', label: 'Turtle', icon: Circle },
        { id: '16', label: 'Side Control', icon: Layout },
    ];

    const renderChatMessage = ({ item, index }) => {
        // Don't render if item is invalid, empty, or missing text
        if (!item || !item.type || !item.text) {
            return null;
        }

        const isUser = item.type === 'user';
        const isVisible = visibleMessageIndex === index;
        const isSaved = item.gifUrl && savedTechniques.some(t => t.gifUrl === item.gifUrl);

        return (
            <View style={[
                styles.messageBubble,
                isUser ? styles.userBubble : styles.aiBubble,
                isVisible && styles.visibleMessage
            ]}>
                {/* Simple Markdown Stripper: Remove ** and # characters */}
                <Text style={styles.messageText}>
                    {(item.text || '').replace(/\*\*/g, '').replace(/^#+\s/gm, '')}
                </Text>
                {item.coachingQuestion && (
                    <View style={styles.coachingQuestionContainer}>
                        <Text style={styles.coachingQuestionLabel}>Coach:</Text>
                        <Text style={styles.coachingQuestionText}>{item.coachingQuestion}</Text>
                    </View>
                )}

                {!isUser && item.gifUrl && (
                    <View style={styles.actionButtonsContainer}>
                        {item.mode === 'coach' ? (
                            // Coach Mode Message: Show "Show Me" button
                            <TouchableOpacity
                                style={styles.saveButton}
                                onPress={() => {
                                    setCurrentGifUrl(item.gifUrl);
                                    setIsGifVisible(true);
                                }}
                            >
                                <Zap size={18} color="#FFF" fill="#FFF" />
                                <Text style={styles.saveButtonText}>Show Me</Text>
                            </TouchableOpacity>
                        ) : (
                            // Standard Mode Message: Show Save and Counter
                            <>
                                <Pressable
                                    style={({ pressed }) => [
                                        styles.saveButton,
                                        isSaved
                                            ? (pressed ? styles.saveButtonSavedPressed : styles.saveButtonSaved)
                                            : (pressed ? styles.saveButtonPressed : styles.saveButtonDefault)
                                    ]}
                                    onPress={() => handleSaveGif(item.gifUrl, item.technique || 'Technique')}
                                    disabled={false}
                                >
                                    <Bookmark size={20} color={isSaved ? '#000000' : '#FFFFFF'} />
                                    <Text style={[
                                        styles.saveButtonText,
                                        isSaved ? styles.saveButtonTextSaved : null
                                    ]}>{isSaved ? 'Saved' : 'Save'}</Text>
                                </Pressable>

                                {/* Free Usage Count Display - Adjacent to Save */}
                                {!isPremiumUser && (
                                    <Text style={{
                                        color: 'rgba(255,255,255,0.6)',
                                        fontSize: 14,
                                        fontWeight: '600',
                                        marginLeft: 6,
                                        marginTop: 10
                                    }}>
                                        ({usageCount}/{limit} free responses)
                                    </Text>
                                )}
                            </>
                        )}
                    </View>
                )}
            </View>
        );
    };

    const hasAsked = chatHistory.length > 0;

    const loadCollections = async () => {
        try {
            const stored = await AsyncStorage.getItem('userCollections');
            const collections = stored ? JSON.parse(stored) : [];
            setUserCollections(collections);
        } catch (error) {
            console.error('Error loading collections:', error);
        }
    };

    const handleAddToCollection = async (collectionId) => {
        if (!techniqueToAddToCollection) return;

        try {
            const updatedCollections = userCollections.map(col => {
                if (col.id === collectionId) {
                    const currentItems = new Set(col.items || []);
                    currentItems.add(techniqueToAddToCollection.gifUrl);
                    return { ...col, items: Array.from(currentItems) };
                }
                return col;
            });

            setUserCollections(updatedCollections);
            await AsyncStorage.setItem('userCollections', JSON.stringify(updatedCollections));

            const targetCol = updatedCollections.find(c => c.id === collectionId);
            setTargetCollectionName(targetCol ? targetCol.name : 'collection');

            setShowCollectionModal(false);

            // Show success toast
            setShowCollectionSuccessToast(true);
            setTimeout(() => {
                setShowCollectionSuccessToast(false);
            }, 2000);

        } catch (error) {
            console.error('Error adding to collection:', error);
        }
    };

    const handleCreateCollection = () => {
        setNewCollectionName('');
        setShowCreateCollectionInput(true);
    };

    const handleConfirmCreateCollection = async () => {
        if (!newCollectionName || !newCollectionName.trim()) return;

        const name = newCollectionName.trim();
        const newCollection = {
            id: Date.now().toString(),
            name: name,
            items: techniqueToAddToCollection ? [techniqueToAddToCollection.gifUrl] : []
        };

        const updatedCollections = [...userCollections, newCollection];
        setUserCollections(updatedCollections);
        await AsyncStorage.setItem('userCollections', JSON.stringify(updatedCollections));

        // If we added the item, show success toast
        if (techniqueToAddToCollection) {
            setTargetCollectionName(newCollection.name);
            setShowCollectionModal(false);
            setShowCreateCollectionInput(false);
            setShowCollectionSuccessToast(true);
            setTimeout(() => {
                setShowCollectionSuccessToast(false);
            }, 2000);
        } else {
            setShowCreateCollectionInput(false);
        }
    };


    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={THEME.background} />

            {/* Top Bar */}
            {(activeTab !== 'saved' || !isViewingCollection) && (
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.menuButton}>
                        <ChevronLeft color={THEME.textPrimary} size={28} />
                    </TouchableOpacity>

                    <View style={styles.headerRight}>

                        {activeTab === 'chat' && (
                            <TouchableOpacity
                                style={styles.headerToggle}
                                onPress={() => setIsInteractiveMode(!isInteractiveMode)}
                            >
                                <Animated.Text style={[
                                    styles.headerToggleText,
                                    isInteractiveMode && { color: THEME.accent, opacity: interactiveModeOpacity }
                                ]}>
                                    {isInteractiveMode ? 'INTERACTIVE MODE' : 'STANDARD MODE'}
                                </Animated.Text>
                                <Animated.View style={{ transform: [{ scale: interactiveModeScale }] }}>
                                    {isInteractiveMode ? (
                                        <ToggleRight color={THEME.accent} size={24} />
                                    ) : (
                                        <ToggleLeft color={THEME.textSecondary} size={24} />
                                    )}
                                </Animated.View>
                            </TouchableOpacity>
                        )}

                        {activeTab === 'chat' && (
                            <TouchableOpacity
                                style={{ padding: 8, marginRight: 4 }}
                                onPress={() => setShowInteractiveModeInfo(true)}
                            >
                                <HelpCircle size={20} color={THEME.textSecondary} />
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity onPress={handleClearChat} style={styles.menuButton}>
                            <Trash2 color={THEME.textSecondary} size={24} />
                        </TouchableOpacity>

                        {/* Debug Button */}
                        <TouchableOpacity 
                            onPress={() => setIsDebugVisible(true)}
                            style={[styles.menuButton, { opacity: 0.5 }]}
                        >
                            <FlaskConical color={THEME.accent} size={20} />
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={styles.menuButton}>
                            <Menu color={THEME.textPrimary} size={24} />
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* Main Content Area */}
            <View style={{ flex: 1, paddingBottom: activeTab === 'video_coach' ? 0 : 80 }}>
                {activeTab === 'home' ? (
                    <ScrollView
                        style={styles.scrollContent}
                        contentContainerStyle={styles.scrollContentContainer}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* 1. Coach Persona Greeting */}
                        <View style={styles.coachSection}>
                            <View style={styles.avatarContainer}>
                                <Image source={InstaIcon} style={styles.avatarImage} resizeMode="contain" />
                            </View>
                            <View style={styles.bubbleContainer}>
                                <Text style={styles.bubbleText}>Oss. What are we drilling today?</Text>
                                <View style={styles.bubbleArrow} />
                            </View>
                        </View>

                        {/* 2. Did You Train Today Card */}
                        <TouchableOpacity style={styles.trainCard} onPress={() => setActiveTab('diary')}>
                            <View style={styles.trainCardContent}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.trainCardTitle}>Did you train today?</Text>
                                    <Text style={styles.trainCardSubtitle}>Keep your streak alive! Log your session now.</Text>
                                </View>
                                <View style={styles.trainCardIconContainer}>
                                    <Activity size={24} color="#FFF" />
                                </View>
                            </View>
                        </TouchableOpacity>

                        {/* 3. Technique of the Day (Custom Card) */}
                        <View style={styles.techniqueCard}>
                            {/* Image Area */}
                            <View style={styles.techniqueImageContainer}>
                                {randomGif?.uri ? (
                                    <>
                                        {/* Simplified Video/Image display without full controls for feed look */}
                                        <Image
                                            source={{ uri: randomGif.uri }}
                                            style={styles.techniqueImage}
                                            resizeMode="cover"
                                        />
                                        <View style={styles.gifBadge}>
                                            <Text style={styles.gifBadgeText}>GIF</Text>
                                        </View>
                                    </>
                                ) : (
                                    <View style={[styles.techniqueImage, { backgroundColor: '#2C3440', justifyContent: 'center', alignItems: 'center' }]}>
                                        <ActivityIndicator color={THEME.accent} />
                                    </View>
                                )}
                            </View>

                            {/* Card Footer */}
                            <View style={styles.techniqueFooter}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.techniqueLabel}>TECHNIQUE OF THE DAY</Text>
                                    <Text style={styles.techniqueTitleMain}>{randomGif?.title || 'Loading...'}</Text>
                                </View>

                                {(() => {
                                    const isTechDaySaved = randomGif?.uri && savedTechniques.some(t => t.gifUrl === randomGif.uri);

                                    return (
                                        <Pressable
                                            style={({ pressed }) => [
                                                styles.saveTechniqueButton,
                                                isTechDaySaved
                                                    ? (pressed ? styles.saveButtonSavedPressed : styles.saveButtonSaved)
                                                    : (pressed ? styles.saveButtonPressed : styles.saveButtonDefault),
                                                !randomGif && { opacity: 0.5 }
                                            ]}
                                            onPress={() => {
                                                if (randomGif?.uri && randomGif?.title) {
                                                    handleSaveGif(randomGif.uri, randomGif.title);
                                                }
                                            }}
                                            disabled={!randomGif}
                                        >
                                            <Bookmark size={16} color={isTechDaySaved ? '#000000' : '#FFFFFF'} />
                                            <Text style={[
                                                styles.saveTechniqueText,
                                                isTechDaySaved ? styles.saveButtonTextSaved : null
                                            ]}>{isTechDaySaved ? 'Saved' : 'Save'}</Text>
                                        </Pressable>
                                    );
                                })()}
                            </View>
                        </View>

                        {/* 3. Current Focus (Study Plan) */}
                        {currentStudyPlan && (
                            <TouchableOpacity
                                style={{
                                    backgroundColor: THEME.cardBackground,
                                    borderRadius: 16,
                                    padding: 16,
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: 12,
                                    borderWidth: 1,
                                    borderColor: THEME.accent,
                                    shadowColor: THEME.accent,
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 4,
                                    elevation: 2,
                                }}
                                onPress={() => setShowStudyPlanModal(true)}
                            >
                                <View style={{ flex: 1, marginRight: 12 }}>
                                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: THEME.accent, marginBottom: 4 }}>
                                        Your Study Plan
                                    </Text>
                                    <Text style={{ fontSize: 13, color: THEME.textSecondary }}>
                                        {studyPlanFocus}
                                    </Text>
                                </View>
                                <View style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 20,
                                    backgroundColor: 'rgba(230, 57, 70, 0.1)',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                }}>
                                    <Sparkles size={20} color={THEME.accent} />
                                </View>
                            </TouchableOpacity>
                        )}

                        {/* 4. AI Video Coach (Beta) Entry Card */}
                        <TouchableOpacity
                            style={{
                                backgroundColor: THEME.cardBackground,
                                borderRadius: 16,
                                padding: 16,
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 20,
                                borderWidth: 1,
                                borderColor: 'rgba(230, 57, 70, 0.5)',
                            }}
                            onPress={() => setActiveTab('labs')}
                        >
                            <View style={{ flex: 1, marginRight: 12 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: THEME.textPrimary, marginRight: 8 }}>
                                        Analyze Sparring
                                    </Text>
                                    <View style={{ backgroundColor: THEME.accent, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                        <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#FFF' }}>BETA</Text>
                                    </View>
                                </View>
                                <Text style={{ fontSize: 13, color: THEME.textSecondary }}>
                                    Get AI feedback on your rolls
                                </Text>
                            </View>
                            <View style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                                backgroundColor: 'rgba(230, 57, 70, 0.1)',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <VideoIcon size={20} color={THEME.accent} />
                            </View>
                        </TouchableOpacity>

                        {/* 5. Quick Action Rows (Content Preview) */}
                        <View style={{ marginTop: 10 }}>
                            <QuickActionCategoryRow category="Escapes" onOpenTechnique={(url) => setEnlargedGifUrl(url)} />
                            <QuickActionCategoryRow category="Submissions" onOpenTechnique={(url) => setEnlargedGifUrl(url)} />
                            <QuickActionCategoryRow category="Passes" onOpenTechnique={(url) => setEnlargedGifUrl(url)} />
                            <QuickActionCategoryRow category="Guard" onOpenTechnique={(url) => setEnlargedGifUrl(url)} />

                            {/* "All Categories" Button at bottom */}
                            <TouchableOpacity
                                style={[styles.gridButton, { width: '100%', flexDirection: 'row', backgroundColor: THEME.cardBackground, borderWidth: 1, borderColor: '#333', marginTop: 10 }]}
                                onPress={() => setIsQuickActionsExpanded(!isQuickActionsExpanded)}
                            >
                                <Text style={[styles.gridText, { marginRight: 8 }]}>Explore All Topics</Text>
                                <ChevronDown size={16} color={THEME.textPrimary} />
                            </TouchableOpacity>

                            {/* Show Grid only if expanded */}
                            {isQuickActionsExpanded && (
                                <View style={[styles.gridContainer, { marginTop: 16 }]}>
                                    {quickActions.map((action) => (
                                        <TouchableOpacity
                                            key={action.id}
                                            style={styles.gridButton}
                                            onPress={() => handleQuickAction(action.label)}
                                        >
                                            <action.icon size={24} color={THEME.textPrimary} style={styles.gridIcon} />
                                            <Text style={styles.gridText}>{action.label}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>
                    </ScrollView>
                ) : activeTab === 'chat' ? (
                    <View style={{ flex: 1 }}>
                        <StaticGifDisplay
                            currentGifUrl={currentGifUrl}
                            topMatches={topMatches}
                            isVisible={hasAsked && !!currentGifUrl && isGifVisible}
                            style="split"
                            allowHide={isInteractiveMode}
                            isSaved={currentGifUrl && savedTechniques.some(t => t.gifUrl === currentGifUrl)}
                            onSave={() => {
                                const match = topMatches.find(m => (m.gifUrl || m.metadata?.cloudinary_link) === currentGifUrl) || topMatches[0];
                                handleSaveGif(currentGifUrl, match?.technique || match?.metadata?.Technique || 'Technique');
                            }}
                            onGifPress={() => currentGifUrl && setEnlargedGifUrl(currentGifUrl)}
                            onActiveMediaChange={(media) => {
                                if (media?.uri) {
                                    setCurrentGifUrl(media.uri);
                                } else {
                                    setIsGifVisible(false);
                                }
                            }}
                        />
                        <View style={styles.chatContainer}>
                            {/* Sample Question Bubbles - visible when chat is empty and not typing */}
                            {chatHistory.length === 0 && inputText.trim() === '' && (
                                <View style={styles.sampleBubblesContainer}>
                                    <Text style={styles.sampleBubblesTitle}>Try asking:</Text>
                                    <View style={styles.sampleBubblesWrapper}>
                                        {suggestedQuestions.map((question, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={styles.sampleBubble}
                                                onPress={() => handleSuggestedQuestionPress(question)}
                                            >
                                                <MessageSquare size={14} color={THEME.accent} style={{ marginRight: 8 }} />
                                                <Text style={styles.sampleBubbleText} numberOfLines={2}>{question}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            )}
                            {chatHistory.length > 0 && chatHistory.some(item => item && item.type && item.text) ? (
                                <FlatList
                                    ref={flatListRef}
                                    data={chatHistory.filter(item => item && item.type && item.text)}
                                    extraData={savedTechniques} // Ensure list updates when saved state changes
                                    renderItem={renderChatMessage}
                                    keyExtractor={(item, index) => index.toString()}
                                    contentContainerStyle={styles.chatListContent}
                                    style={styles.chatList}
                                    keyboardDismissMode="on-drag"
                                    keyboardShouldPersistTaps="handled"
                                    onScrollBeginDrag={Keyboard.dismiss}
                                    onViewableItemsChanged={({ viewableItems }) => {
                                        if (chatHistory.length === 0) {
                                            setVisibleMessageIndex(null);
                                            return;
                                        }
                                        const visibleAIMessages = viewableItems
                                            .filter(item => item.item && item.item.type === 'ai')
                                            .sort((a, b) => b.index - a.index);

                                        if (visibleAIMessages.length > 0) {
                                            const withGif = visibleAIMessages.find(item => item.item.gifUrl);
                                            const mostVisibleMessage = withGif || visibleAIMessages[0];
                                            setVisibleMessageIndex(mostVisibleMessage.index);

                                            if (!isInteractiveMode && withGif) {
                                                setCurrentGifUrl(withGif.item.gifUrl);
                                                setIsGifVisible(true);
                                            }
                                        } else if (viewableItems.length > 0) {
                                            const mostVisible = viewableItems
                                                .filter(item => item.item)
                                                .sort((a, b) => b.index - a.index)[0];
                                            if (mostVisible) {
                                                setVisibleMessageIndex(mostVisible.index);
                                            }
                                        }
                                    }}
                                    viewabilityConfig={{
                                        itemVisiblePercentThreshold: 30,
                                        minimumViewTime: 100,
                                    }}
                                />
                            ) : null}
                        </View>

                        {/* Input moved to global scope */}
                    </View>
                ) : activeTab === 'diary' ? (
                    <MatDiary />
                ) : activeTab === 'saved' ? (
                    <SavedTechniquesScreen
                        savedTechniques={savedTechniques}
                        onTechniquePress={(url) => {
                            setEnlargedGifUrl(url);
                        }}
                        onDelete={(url) => {
                            const newSaved = savedTechniques.filter(t => t.gifUrl !== url);
                            setSavedTechniques(newSaved);
                            AsyncStorage.setItem('saved_techniques', JSON.stringify(newSaved));
                        }}
                        onViewingCollectionChange={setIsViewingCollection}
                    />
                ) : activeTab === 'labs' ? (
                    <View style={{ flex: 1, padding: 20 }}>
                        <Text style={{ color: THEME.textPrimary, fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>Labs</Text>
                        <Text style={{ color: THEME.textSecondary, marginBottom: 24 }}>Experimental features and beta tools.</Text>
                        <TouchableOpacity
                            style={{
                                backgroundColor: THEME.cardBackground,
                                borderRadius: 16,
                                padding: 20,
                                marginBottom: 16,
                                borderWidth: 1,
                                borderColor: THEME.accent
                            }}
                            onPress={() => setActiveTab('video_coach')}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                <VideoIcon size={24} color={THEME.accent} style={{ marginRight: 12 }} />
                                <Text style={{ fontSize: 18, fontWeight: 'bold', color: THEME.textPrimary }}>AI Video Coach</Text>
                                <View style={{ marginLeft: 8, backgroundColor: THEME.accent, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                    <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#FFF' }}>BETA</Text>
                                </View>
                            </View>
                            <Text style={{ color: THEME.textSecondary, lineHeight: 20 }}>
                                Upload a video of your sparring or drilling and get instant AI feedback on your technique.
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={{
                                backgroundColor: THEME.cardBackground,
                                borderRadius: 16,
                                padding: 20,
                                marginBottom: 16,
                                borderWidth: 1,
                                borderColor: THEME.accent
                            }}
                            onPress={() => setActiveTab('study_plans_list')}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                <Book size={24} color={THEME.accent} style={{ marginRight: 12 }} />
                                <Text style={{ fontSize: 18, fontWeight: 'bold', color: THEME.textPrimary }}>My Study Plans</Text>
                            </View>
                            <Text style={{ color: THEME.textSecondary, lineHeight: 20 }}>
                                View and manage your generated study plans and tracked techniques.
                            </Text>
                        </TouchableOpacity>

                        <View style={{ opacity: 0.5 }}>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: THEME.cardBackground,
                                    borderRadius: 16,
                                    padding: 20,
                                    marginBottom: 16,
                                    borderWidth: 1,
                                    borderColor: '#333'
                                }}
                                disabled={true}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                    <BrainCircuit size={24} color={THEME.textSecondary} style={{ marginRight: 12 }} />
                                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: THEME.textSecondary }}>Rolling Pattern Analysis</Text>
                                    <Text style={{ marginLeft: 8, fontSize: 12, color: THEME.textSecondary, fontStyle: 'italic' }}>(Coming Soon)</Text>
                                </View>
                                <Text style={{ color: THEME.textSecondary, lineHeight: 20 }}>
                                    Analyze your long-term sparring patterns to identify habits and gaps in your game.
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : activeTab === 'study_plans_list' ? (
                    <StudyPlanListScreen onBack={() => setActiveTab('labs')} />
                ) : activeTab === 'video_coach' ? (
                    <VideoCoachScreen onBack={() => setActiveTab('labs')} />
                ) : (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ color: THEME.textSecondary }}>Checking authentication...</Text>
                    </View>
                )}
            </View>

            {/* Bottom Input Area (Visible on Chat AND Home) */}
            {(activeTab === 'chat' || activeTab === 'home') && (
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
                    style={[
                        styles.inputWrapper,
                        // Conditional Styles for Input Wrapper
                        isKeyboardVisible && {
                            backgroundColor: 'transparent',
                            borderWidth: 0,
                            shadowOpacity: 0,
                            elevation: 0,
                            padding: 0
                        },
                        { bottom: Platform.OS === 'ios' ? 100 : 90 }
                    ]} // Ensure it clears Bottom Nav
                >
                    <View style={[
                        styles.inputContainer,
                        // Conditional Styles for Input Container
                        isKeyboardVisible && {
                            backgroundColor: '#23263A',
                            borderWidth: 2,
                            borderColor: THEME.accent,
                            borderRadius: 35,
                            shadowColor: THEME.accent,
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                            elevation: 10,
                            height: 54, // Increase height when it becomes the container
                            paddingHorizontal: 8
                        }
                    ]}>
                        <View style={styles.textInputWrapper}>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Ask a question... (e.g., Mount Escape)"
                                placeholderTextColor={THEME.textSecondary}
                                value={inputText}
                                onChangeText={handleSearch}
                                onSubmitEditing={handleSend}
                            />
                            {searchResults.length > 0 && (
                                <View style={styles.searchResultsContainer}>
                                    <ScrollView keyboardShouldPersistTaps="handled">
                                        {searchResults.map((result, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={styles.searchResultItem}
                                                onPress={() => handleSuggestedQuestionPress(result)}
                                            >
                                                <Search size={14} color={THEME.textSecondary} style={{ marginRight: 8 }} />
                                                <Text style={styles.searchResultText}>{result}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                            <TouchableOpacity style={styles.micButton}>
                                <Mic size={20} color={THEME.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Send size={20} color="#FFF" />
                            )}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            )}

            {/* Bottom Navigation Bar */}
            {activeTab !== 'video_coach' && (
                <BottomNavigationBar activeTab={activeTab === 'video_coach' || activeTab === 'study_plans_list' ? 'labs' : activeTab} onTabSelect={setActiveTab} />
            )}


            {/* Enlarged GIF Modal */}
            {
                enlargedGifUrl && (
                    <View style={styles.modalOverlay}>
                        <TouchableOpacity
                            style={styles.modalBackground}
                            onPress={() => setEnlargedGifUrl(null)}
                            activeOpacity={1}
                        />
                        <View style={styles.modalContent}>
                            {(enlargedGifUrl.endsWith('.mp4') || enlargedGifUrl.endsWith('.mov')) ? (
                                <VideoPlayer
                                    source={{ uri: enlargedGifUrl }}
                                    style={styles.modalGif}
                                    resizeMode="contain"
                                    shouldPlay={true}
                                    isLooping={true}
                                    isMuted={true}
                                    useNativeControls={false}
                                />
                            ) : (
                                <Image
                                    source={{ uri: enlargedGifUrl }}
                                    style={styles.modalGif}
                                    resizeMode="contain"
                                />
                            )}
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => setEnlargedGifUrl(null)}
                            >
                                <Text style={styles.closeButtonText}>×</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )
            }

            {/* Full Screen Loading Overlay */}
            {
                loading && (
                    <View style={styles.loadingOverlay}>
                        <View style={styles.loadingContainer}>
                            <Image source={Logo} style={styles.loadingLogo} />
                            <ActivityIndicator size="large" color={THEME.accent} style={{ marginTop: 20 }} />
                            <Text style={styles.loadingText}>Thinking...</Text>
                        </View>
                    </View>
                )
            }

            <HamburgerMenu
                isVisible={isMenuVisible}
                onClose={() => setIsMenuVisible(false)}
                user={user ? {
                    id: user.id,
                    name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                    email: user.email || 'user@example.com'
                } : null}
                isPremiumUser={isPremiumUser}
                onLogout={handleLogout}
                onPresentPaywall={presentPaywall}
                isInteractiveMode={isInteractiveMode}
                setIsInteractiveMode={setIsInteractiveMode}
            />

            {/* Quick Action Carousel Modal */}
            <Modal
                visible={quickActionModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setQuickActionModalVisible(false)}
            >
                <View style={styles.carouselModalOverlay}>
                    <View style={styles.carouselContainer}>
                        <View style={styles.carouselHeader}>
                            <Text style={styles.carouselTitle}>{quickActionTitle}</Text>
                            <TouchableOpacity onPress={() => setQuickActionModalVisible(false)} style={styles.closeCarouselButton}>
                                <X size={24} color={THEME.textPrimary} />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={quickActionItems}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item, index) => index.toString()}
                            contentContainerStyle={styles.carouselContent}
                            snapToInterval={screenWidth * 0.8 + 20} // Card width + margin
                            decelerationRate="fast"
                            renderItem={({ item }) => {
                                const isVideo = item.gifUrl && (item.gifUrl.endsWith('.mp4') || item.gifUrl.endsWith('.mov') || item.gifUrl.endsWith('.m4v'));
                                return (
                                    <View style={styles.carouselItem}>
                                        <View style={styles.carouselImageContainer}>
                                            {isVideo ? (
                                                <VideoPlayer
                                                    source={{ uri: item.gifUrl }}
                                                    style={styles.carouselImage}
                                                    resizeMode="cover"
                                                    shouldPlay={true}
                                                    isLooping={true}
                                                    isMuted={true}
                                                />
                                            ) : (
                                                <Image source={{ uri: item.gifUrl }} style={styles.carouselImage} resizeMode="cover" />
                                            )}
                                        </View>
                                        <View style={styles.carouselItemContent}>
                                            <Text style={styles.carouselItemTitle} numberOfLines={2}>{item.technique || 'Unknown Technique'}</Text>
                                            <TouchableOpacity
                                                style={styles.carouselSaveButton}
                                                onPress={() => handleSaveGif(item.gifUrl, item.technique)}
                                            >
                                                <Bookmark size={18} color="#FFF" fill="#FFF" />
                                                <Text style={styles.carouselSaveText}>Save</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                );
                            }}
                        />
                    </View>
                </View>

            </Modal>

            {/* Interactive Mode Info Modal */}
            <Modal
                visible={showInteractiveModeInfo}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowInteractiveModeInfo(false)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.modalBackground}
                        onPress={() => setShowInteractiveModeInfo(false)}
                        activeOpacity={1}
                    />
                    <View style={{
                        position: 'absolute',
                        top: 110,
                        right: 20,
                        backgroundColor: THEME.cardBackground,
                        borderRadius: 12,
                        padding: 16,
                        width: 280,
                        borderWidth: 1,
                        borderColor: '#333',
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 8,
                        elevation: 5,
                    }}>
                        <View style={{
                            position: 'absolute',
                            top: -10,
                            right: 87,
                            width: 0,
                            height: 0,
                            borderLeftWidth: 10,
                            borderRightWidth: 10,
                            borderBottomWidth: 10,
                            borderLeftColor: 'transparent',
                            borderRightColor: 'transparent',
                            borderBottomColor: '#333',
                        }} />
                        <View style={{
                            position: 'absolute',
                            top: -8.5,
                            right: 87,
                            width: 0,
                            height: 0,
                            borderLeftWidth: 10,
                            borderRightWidth: 10,
                            borderBottomWidth: 10,
                            borderLeftColor: 'transparent',
                            borderRightColor: 'transparent',
                            borderBottomColor: THEME.cardBackground,
                        }} />
                        <Text style={{
                            color: THEME.textPrimary,
                            fontSize: 14,
                            lineHeight: 20,
                            textAlign: 'left',
                        }}>
                            Instead of explaining moves step-by-step, Interactive Mode prompts your thought process by asking you relevant questions.
                            GIFs are also hidden in order to engage critical thinking and mental visualization.
                        </Text>
                    </View>
                </View>
            </Modal>

            {/* Study Plan Modal */}
            <TechniqueStudyView
                isVisible={showStudyPlanModal}
                onClose={() => setShowStudyPlanModal(false)}
                plan={currentStudyPlan || []}
            />
            {/* Save Toast Overlay */}
            <SaveToast
                visible={showToast}
                onDismiss={() => setShowToast(false)}
                onView={() => {
                    setShowToast(false);
                    loadCollections();
                    setShowCollectionModal(true);
                }}
            />

            {/* Save to Collection Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showCollectionModal}
                onRequestClose={() => setShowCollectionModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowCollectionModal(false)}>
                    <View style={styles.collectionModalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.collectionModalContent}>
                                <View style={styles.collectionModalHeader}>
                                    <Text style={styles.collectionModalTitle}>Save to collection</Text>
                                    <TouchableOpacity onPress={() => setShowCollectionModal(false)}>
                                        <X size={24} color={THEME.textSecondary} />
                                    </TouchableOpacity>
                                </View>
                                <ScrollView style={styles.collectionList} contentContainerStyle={{ paddingBottom: 20 }}>
                                    {userCollections.map((collection) => {
                                        const coverImage = collection.items && collection.items.length > 0 ? collection.items[collection.items.length - 1] : null;
                                        return (
                                            <TouchableOpacity
                                                key={collection.id}
                                                style={styles.collectionListItem}
                                                onPress={() => handleAddToCollection(collection.id)}
                                            >
                                                <View style={styles.collectionItemLeft}>
                                                    <View style={styles.collectionCoverContainer}>
                                                        {coverImage ? (
                                                            <Image source={{ uri: coverImage }} style={styles.collectionCoverImage} />
                                                        ) : (
                                                            <View style={[styles.collectionCoverImage, { backgroundColor: '#333' }]} />
                                                        )}
                                                    </View>
                                                    <Text style={styles.collectionItemName}>{collection.name}</Text>
                                                </View>
                                                <TouchableOpacity
                                                    style={styles.collectionAddButton}
                                                    onPress={() => handleAddToCollection(collection.id)}
                                                >
                                                    <Plus size={24} color="#FFF" />
                                                </TouchableOpacity>
                                            </TouchableOpacity>
                                        );
                                    })}
                                    {userCollections.length === 0 && (
                                        <Text style={{ color: THEME.textSecondary, textAlign: 'center', marginTop: 20 }}>No collections yet.</Text>
                                    )}
                                </ScrollView>

                                {/* Static Create Collection Bar */}
                                <View style={styles.createCollectionBar}>
                                    <Text style={styles.createCollectionText}>Create new collection</Text>
                                    <TouchableOpacity
                                        style={styles.createCollectionButton}
                                        onPress={handleCreateCollection}
                                    >
                                        <Plus size={24} color="#FFF" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Create Collection Input Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showCreateCollectionInput}
                onRequestClose={() => setShowCreateCollectionInput(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowCreateCollectionInput(false)}>
                    <View style={styles.createCollectionOverlay} />
                </TouchableWithoutFeedback>

                <View style={styles.createCollectionContent}>
                    <View style={styles.createCollectionHeader}>
                        <Text style={styles.createCollectionTitleStyle}>New Collection</Text>
                        <TouchableOpacity onPress={() => {
                            setShowCreateCollectionInput(false);
                            setNewCollectionName('');
                        }}>
                            <X size={24} color={THEME.textPrimary} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.createCollectionInputContainer}>
                        <Text style={styles.createCollectionInputLabel}>Name</Text>
                        <TextInput
                            style={styles.createCollectionTextInput}
                            placeholder="Enter collection name"
                            placeholderTextColor={THEME.textSecondary}
                            value={newCollectionName}
                            onChangeText={setNewCollectionName}
                            autoFocus
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.createCollectionConfirmButton, { opacity: newCollectionName ? 1 : 0.5 }]}
                        disabled={!newCollectionName}
                        onPress={handleConfirmCreateCollection}
                    >
                        <Text style={styles.createCollectionConfirmButtonText}>Create Collection</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Collection Added Toast */}
            {showCollectionSuccessToast && (
                <View style={styles.collectionSuccessToast}>
                    <View style={styles.collectionSuccessContent}>
                        <Check size={16} color="#FFF" style={{ marginRight: 8 }} />
                        <Text style={styles.collectionSuccessText}>Saved to {targetCollectionName}</Text>
                    </View>
                </View>
            )}

            <DebugDataViewer 
                visible={isDebugVisible} 
                onClose={() => setIsDebugVisible(false)} 
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.background,
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 2, // Compact header
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 20,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 12, // Add spacing between Tabs and Toggle
    },
    headerToggle: {
        marginRight: 15,
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerToggleText: {
        color: THEME.textSecondary,
        fontSize: 11, // Reduced font size to prevent overflow
        fontWeight: '600',
        marginRight: 6,
    },
    tabsWrapper: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 0, // Remove gap below tabs
        paddingHorizontal: 10, // Reduced padding
        zIndex: 25,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: THEME.cardBackground,
        borderRadius: 20,
        padding: 2, // Minimal padding
        justifyContent: 'space-between',
        width: '100%',
    },
    tabButton: {
        paddingVertical: 4, // Compact touch target
        paddingHorizontal: 8,
        borderRadius: 16,
        flex: 1,
        alignItems: 'center',
    },
    activeTab: {
        backgroundColor: THEME.accent,
    },
    tabText: {
        color: THEME.textSecondary,
        fontWeight: '600',
    },
    activeTabText: {
        color: THEME.textPrimary,
    },
    menuButton: {
        padding: 8,
    },
    coachSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
        marginTop: 10,
    },
    avatarContainer: {
        marginRight: 15,
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: THEME.cardBackground,
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        marginTop: 0,
    },
    didYouTrainCard: {
        backgroundColor: THEME.accent,
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 16,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: THEME.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    didYouTrainContent: {
        flex: 1,
    },
    didYouTrainTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    didYouTrainSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
    },
    didYouTrainIcon: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        padding: 10,
        borderRadius: 12,
    },
    labsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        marginTop: 10,
        marginBottom: 30,
        marginHorizontal: 20,
        backgroundColor: 'rgba(230, 57, 70, 0.1)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(230, 57, 70, 0.3)',
    },
    labsText: {
        color: THEME.accent,
        fontWeight: '600',
    },
    bubbleContainer: {
        backgroundColor: '#333', // Dark Gray bubble
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 20,
        borderBottomLeftRadius: 4, // Chat bubble tail effect
        flex: 1,
        position: 'relative',
    },
    bubbleText: {
        color: THEME.textPrimary,
        fontSize: 18, // Increased from 16
        fontWeight: '500',
    },
    bubbleArrow: {
        position: 'absolute',
        bottom: -10,
        left: 20,
        width: 0,
        height: 0,
        borderLeftWidth: 10,
        borderRightWidth: 10,
        borderTopWidth: 10,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: '#333',
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingHorizontal: 20,
        paddingBottom: 100, // Space for bottom input
    },
    card: {
        backgroundColor: THEME.cardBackground,
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    cardImageContainer: {
        height: 200,
        backgroundColor: '#1A1D2D',
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    gifImage: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2A2D3E',
    },
    badge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        color: THEME.textPrimary,
        fontSize: 12,
        fontWeight: 'bold',
    },
    cardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTitle: {
        color: THEME.textPrimary,
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 10,
    },
    subTitle: {
        color: THEME.accent,
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    learnMoreButton: {
        backgroundColor: THEME.accent,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    learnMoreText: {
        color: THEME.textPrimary,
        fontSize: 14,
        fontWeight: 'bold',
    },
    suggestedSection: {
        marginBottom: 24,
    },
    suggestedChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.cardBackground,
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    suggestedText: {
        color: THEME.textPrimary,
        fontSize: 14,
        flex: 1,
    },
    quickActionsSection: {
        marginBottom: 20,
    },
    sectionTitle: {
        color: THEME.textSecondary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    chipsContainer: {
        paddingRight: 20,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 8, // Reduced gap
    },
    gridButton: {
        width: '31%', // 3 columns
        backgroundColor: '#333',
        paddingVertical: 12, // Reduced padding
        paddingHorizontal: 8,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    gridIcon: {
        marginBottom: 6,
    },
    gridText: {
        color: THEME.textPrimary,
        fontSize: 12, // Smaller font
        fontWeight: '600',
        textAlign: 'center',
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 10,
    },
    chipIcon: {
        marginRight: 8,
    },
    chipText: {
        color: THEME.textPrimary,
        fontSize: 14,
        fontWeight: '500',
    },
    inputWrapper: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 34 : 24,
        left: 16,
        right: 16,
        backgroundColor: '#23263A',
        borderRadius: 35,
        padding: 4, // Tighter padding for better fit
        shadowColor: THEME.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
        borderWidth: 2,
        borderColor: THEME.accent,
        justifyContent: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center', // Strict vertical centering
        justifyContent: 'space-between',
        height: 44,
        paddingHorizontal: 4, // Add slight internal padding
    },
    textInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'transparent',
        paddingHorizontal: 8, // Reduced from 12
        height: '100%',
        marginRight: 4,
    },
    textInput: {
        flex: 1,
        color: THEME.textPrimary,
        fontSize: 16, // Slightly smaller to match button scale better
        height: '100%',
        fontWeight: '500',
        textAlignVertical: 'center',
        paddingVertical: 0,
    },
    micButton: {
        padding: 8,
    },
    sendButton: {
        width: 40, // Slightly smaller button (was 44) to fit tighter padding
        height: 40,
        backgroundColor: THEME.accent,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 0 }, // Centered shadow
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 2,
        margin: 0,
        alignSelf: 'center',
        transform: [{ translateY: -3 }], // Move up 3 points vertically
    },
    chatContainer: {
        flex: 1,
        backgroundColor: THEME.background, // Ensure visibility
    },
    chatList: {
        flex: 1,
    },
    chatListContent: {
        paddingHorizontal: 20,
        paddingBottom: 120, // Increased padding to clear floating input
        paddingTop: 0, // Remove top padding
    },
    messageBubble: {
        padding: 12,
        borderRadius: 16,
        marginBottom: 12,
        maxWidth: '85%',
    },
    visibleMessage: {
        borderWidth: 2,
        borderColor: THEME.accent,
    },
    userBubble: {
        backgroundColor: THEME.accent,
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    aiBubble: {
        backgroundColor: THEME.cardBackground,
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },

    messageText: {
        color: THEME.textPrimary,
        fontSize: 16,
        lineHeight: 24, // Increased line height for readability
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 10,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.accent, // Red background
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 6,
    },
    counterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.cardBackground,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#444',
    },
    counterButtonText: {
        color: THEME.textPrimary,
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 6,
    },
    messageGif: {
        width: 200,
        height: 150,
        borderRadius: 8,
        marginTop: 8,
    },
    fundamentalChip: {
        backgroundColor: '#2A2D3E',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: THEME.accent,
    },
    fundamentalText: {
        color: THEME.textPrimary,
        fontSize: 14,
        fontWeight: '500',
    },
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9998,
    },
    modalBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    modalContent: {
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
    closeButton: {
        position: 'absolute',
        top: -40,
        right: 0,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: THEME.background,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    closeButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: THEME.textPrimary,
    },
    savedGrid: {
        padding: 20,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    savedItemContainer: {
        width: '48%',
        marginBottom: 16,
        position: 'relative',
    },
    savedItem: {
        width: '100%',
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        overflow: 'hidden',
    },
    savedImage: {
        width: '100%',
        height: 120,
    },
    savedTitle: {
        color: THEME.textPrimary,
        padding: 8,
        fontSize: 14,
        fontWeight: '500',
    },
    emptyText: {
        color: THEME.textSecondary,
        textAlign: 'center',
        marginTop: 50,
        width: '100%',
    },
    coachIndicator: {
        alignItems: 'center',
        marginBottom: 10,
    },
    coachIndicatorText: {
        color: THEME.accent,
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    searchResultsContainer: {
        position: 'absolute',
        bottom: 60,
        left: 0,
        right: 0,
        backgroundColor: THEME.cardBackground,
        borderRadius: 12,
        maxHeight: 200,
        borderWidth: 1,
        borderColor: '#333',
        zIndex: 1000,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    searchResultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    searchResultText: {
        color: THEME.textPrimary,
        fontSize: 14,
    },
    modeToggleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        backgroundColor: THEME.background,
    },
    modeToggleText: {
        color: THEME.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
        marginRight: 8,
        textTransform: 'uppercase',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(21, 23, 37, 0.9)', // Semi-transparent background
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    loadingContainer: {
        alignItems: 'center',
    },
    loadingLogo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: THEME.accent,
    },
    loadingText: {
        color: THEME.textPrimary,
        marginTop: 12,
        fontSize: 16,
        fontWeight: 'bold',
    },
    carouselModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    carouselContainer: {
        width: '100%',
        height: '60%',
        backgroundColor: THEME.background,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        position: 'absolute',
        bottom: 0,
        paddingBottom: 40,
    },
    carouselHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    carouselTitle: {
        color: THEME.textPrimary,
        fontSize: 20,
        fontWeight: 'bold',
    },
    closeCarouselButton: {
        padding: 4,
    },
    carouselContent: {
        paddingHorizontal: 10,
        paddingTop: 20,
    },
    carouselItem: {
        width: screenWidth * 0.8,
        marginHorizontal: 10,
        backgroundColor: THEME.cardBackground,
        borderRadius: 16,
        overflow: 'hidden',
        height: '85%',
    },
    carouselImageContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    carouselImage: {
        width: '100%',
        height: '100%',
    },
    carouselItemContent: {
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: THEME.cardBackground,
    },
    carouselItemTitle: {
        color: THEME.textPrimary,
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 10,
    },
    carouselSaveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.accent,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    carouselSaveText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    coachingQuestionContainer: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    coachingQuestionLabel: {
        color: THEME.accent,
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    coachingQuestionText: {
        color: THEME.textPrimary,
        fontSize: 15,
        fontStyle: 'italic',
        lineHeight: 22,
    },
    // Sample Question Bubbles Styles
    sampleBubblesContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    sampleBubblesTitle: {
        color: THEME.textSecondary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    sampleBubblesWrapper: {
        flexDirection: 'column',
        gap: 10,
    },
    sampleBubble: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.cardBackground,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(230, 57, 70, 0.3)',
    },
    sampleBubbleText: {
        color: THEME.textPrimary,
        fontSize: 15,
        flex: 1,
        lineHeight: 20,
    },
    // New Styles for Home Revamp
    trainCard: {
        backgroundColor: '#E63946', // Red accent
        borderRadius: 16,
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        shadowColor: "#E63946",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    trainCardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    trainCardTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    trainCardSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 14,
        lineHeight: 20,
        marginRight: 10,
    },
    trainCardIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    techniqueCard: {
        backgroundColor: '#1E232E',
        borderRadius: 20,
        marginHorizontal: 5,
        marginBottom: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    techniqueImageContainer: {
        height: 220,
        width: '100%',
        backgroundColor: '#000',
        padding: 12, // Padding around image to look like reference? Reference has padding.
    },
    techniqueImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
        backgroundColor: '#111',
    },
    gifBadge: {
        position: 'absolute',
        top: 24,
        right: 24,
        backgroundColor: 'rgba(0,0,0,0.8)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    gifBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    techniqueFooter: {
        padding: 20,
        paddingTop: 10,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
    },
    techniqueLabel: {
        color: '#E63946',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginBottom: 6,
        textTransform: 'uppercase',
    },
    techniqueTitleMain: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 24,
        marginTop: 12,
        alignSelf: 'flex-start',
        gap: 8,
    },
    saveTechniqueButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 24,
        gap: 8,
    },
    saveButtonDefault: {
        backgroundColor: '#E63946',
        borderWidth: 1,
        borderColor: '#E63946',
    },
    saveButtonPressed: {
        backgroundColor: '#B71C1C',
        borderWidth: 1,
        borderColor: '#B71C1C',
    },
    saveButtonSaved: {
        backgroundColor: '#E5E5E5',
        borderWidth: 1,
        borderColor: '#E5E5E5',
    },
    saveButtonSavedPressed: {
        backgroundColor: '#CCCCCC', // Darker Grey
        borderWidth: 1,
        borderColor: '#CCCCCC',
    },
    saveTechniqueText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    saveButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    saveButtonTextSaved: {
        color: '#1A1A1A',
    },
    // Collection Modal Styles
    collectionModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    collectionModalContent: {
        height: '50%',
        backgroundColor: '#1E232E',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingTop: 10,
    },
    collectionModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    collectionModalTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    collectionList: {
        flex: 1,
    },
    collectionListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        paddingVertical: 4,
    },
    collectionItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    collectionCoverContainer: {
        width: 48,
        height: 48,
        borderRadius: 8,
        overflow: 'hidden',
        marginRight: 12,
        backgroundColor: '#333',
    },
    collectionCoverImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    collectionItemName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '500',
    },
    collectionAddButton: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    collectionSuccessToast: {
        position: 'absolute',
        top: 60,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 2000,
    },
    collectionSuccessContent: {
        backgroundColor: '#E63946',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    collectionSuccessText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    createCollectionBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 16,
        marginTop: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        paddingBottom: 25, // Adjusted padding to be just right
    },
    createCollectionText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '500',
    },
    createCollectionButton: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    // Create Collection Input Modal Styles (Replicated from SavedTechniquesScreen)
    createCollectionOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    createCollectionContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#1E232E', // THEME.cardBackground
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    createCollectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    createCollectionTitleStyle: {
        color: '#FFF', // THEME.textPrimary
        fontSize: 20,
        fontWeight: 'bold',
    },
    createCollectionInputContainer: {
        marginBottom: 24,
    },
    createCollectionInputLabel: {
        color: '#AAA', // THEME.textSecondary (approx)
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    createCollectionTextInput: {
        backgroundColor: '#1E232E',
        borderRadius: 12,
        padding: 16,
        color: '#FFF', // THEME.textPrimary
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    createCollectionConfirmButton: {
        backgroundColor: '#E63946', // THEME.accent
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    createCollectionConfirmButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ChatHomeScreen;