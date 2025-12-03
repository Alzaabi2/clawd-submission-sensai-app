import React, { useState, useRef, useEffect } from 'react';
import {
    Button,
    Keyboard,
    Platform,
    TouchableOpacity,
    View,
    Text,
    StyleSheet,
    Modal,
    Dimensions,
    Alert,
    KeyboardAvoidingView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Video } from 'expo-av';
// import { FontAwesome } from '@expo/vector-icons';
// import ErrorToast from './ErrorToast';
// import FormattedText from './FormattedText';
// import SampleQuestionsInput from './SampleQuestionsInput';
import { useThemeColors } from '../theme/Colors';
import CounterService from './CounterService';
import ChatHistoryService from './ChatHistoryService';
import { SampleQuestionsService } from './SampleQuestionsService';
// import Logo from '../assets/images/logo.png';
import { supabase } from '../utils/supabase';
// import LoadingAnimation from './LoadingAnimation';
import RatingModal from './RatingModal';
import HamburgerMenu from './HamburgerMenu';
// import SubscriptionScreen from './SubscriptionScreen';
import { useRevenueCat } from './hooks/useRevenueCat';
import AskScreen from './AskScreen';
import SavedTechniquesScreen from './SavedTechniquesScreen';
import DrillsScreen from './DrillsScreen';
import ScoutCoachScreen from './ScoutCoachScreen';
import ScoutCoachService from './ScoutCoachService';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// DrillsScreen is now imported from separate component

// ✅ ADD THE MISSING STYLES OBJECT
// HomePage.js - Update the styles object to include ALL the styles AskScreen needs
const styles = StyleSheet.create({
    screenWrapper: (colors) => ({
        flex: 1,
        backgroundColor: colors.background,
    }),
    container: (colors) => ({
        flex: 1,
        backgroundColor: colors.background,
    }),
    screenContainer: {
        flex: 1,
    },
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
        fontSize: 10,
    }),
    tabTextActive: (colors) => ({
        color: colors.primary,
    }),
 
    topHeader: {
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    logoImage: {
        width: 120,
        height: 120,
        marginBottom: 16,
    },
    subtitle: (colors) => ({
        fontSize: 16,
        color: colors.secondaryText,
        textAlign: 'center',
        lineHeight: 22,
    }),
    scoutHeader: (colors) => ({
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        paddingTop: 60,
        paddingBottom: 16,
        paddingHorizontal: 20,
        backgroundColor: colors.background,
        alignItems: 'center',
        zIndex: 10,
    }),
    scoutHeaderTitle: (colors) => ({
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        letterSpacing: 0.5,
    }),
    scoutHeaderSubtitle: (colors) => ({
        fontSize: 18,
        color: colors.primary,
    }),
    title: (colors) => ({
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
    }),
    aiText: (colors) => ({
        color: colors.primary,
    }),
    chatContainer: {
        flex: 1,
        paddingHorizontal: 16,
    },
    chatList: {
        flex: 1,
    },
    chatListContent: {
        paddingBottom: 20,
        paddingHorizontal: 16,
    },
    messageBubble: (spacing) => ({
        padding: spacing.md,
        marginVertical: spacing.sm,
        borderRadius: 10,
        width: '95%',
        flexDirection: 'column',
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
    gif: (_spacing) => ({
        width: '100%',
        height: 200,
        borderRadius: 10,
    }),
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 12,
    },
    smallButton: (colors, spacing) => ({
        backgroundColor: colors.primary,
        paddingVertical: spacing.small,
        paddingHorizontal: spacing.medium,
        borderRadius: 6,
        minWidth: 70,
    }),
    smallButtonText: (colors) => ({
        color: colors.background,
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 14,
    }),
    scoutQuestionContainer: (colors, spacing) => ({
        marginTop: spacing.md,
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.muted,
    }),
    scoutQuestionPrompt: (colors, spacing) => ({
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: colors.card,
        padding: spacing.md,
        borderRadius: 12,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary,
    }),
    scoutQuestionIcon: {
        fontSize: 20,
        marginRight: 8,
    },
    scoutQuestionText: (colors) => ({
        flex: 1,
        fontSize: 16,
        fontStyle: 'italic',
        color: colors.text,
        lineHeight: 22,
    }),
    principleTag: (colors) => ({
        marginTop: 8,
        fontSize: 12,
        fontStyle: 'italic',
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: colors.secondaryText,
    }),
    matchOptionsContainer: (spacing) => ({
        marginTop: spacing.md,
    }),
    matchOptionsTitle: (colors) => ({
        fontSize: 14,
        color: colors.secondaryText,
        marginBottom: 8,
    }),
    matchOptionButton: (colors, spacing, selected) => ({
        borderRadius: 12,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.muted,
        backgroundColor: selected ? colors.card : colors.background,
        padding: spacing.md,
        marginBottom: spacing.sm,
    }),
    matchOptionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    matchOptionTitle: (colors) => ({
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    }),
    matchOptionSelected: (colors) => ({
        fontSize: 12,
        fontWeight: '600',
        color: colors.primary,
    }),
    matchOptionSummary: (colors) => ({
        fontSize: 14,
        color: colors.secondaryText,
        marginBottom: 12,
        lineHeight: 20,
    }),
    matchOptionActions: {},
    matchOptionActionButton: (colors, spacing) => ({
        alignSelf: 'flex-start',
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.primary,
        backgroundColor: 'transparent',
        marginBottom: 8,
    }),
    matchOptionActionText: (colors) => ({
        color: colors.primary,
        fontSize: 12,
        fontWeight: '600',
    }),
    matchOptionActionRow: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    matchOptionMiniButton: (colors, spacing) => ({
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        borderRadius: 6,
        backgroundColor: colors.primary,
        marginRight: spacing.xs,
    }),
    matchOptionMiniText: (colors) => ({
        color: colors.background,
        fontSize: 12,
        fontWeight: '600',
    }),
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

    // Static header styles
    staticHeader: (colors) => ({
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 85, // Increased height
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 40, // Increased to push content below status bar
        paddingBottom: 5, // Added bottom padding
        zIndex: 1000,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
    }),
    headerLeft: {
        width: 60,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerCenter: {
        flex: 1,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerRight: {
        width: 60,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    headerTitle: (colors) => ({
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
    }),
    headerAiText: (colors) => ({
        color: colors.primary,
    }),
});

export default function HomePage({ 
    onLogout, 
    user, 
    isDevMode,
    toggleDevMode,
    freeResponsesUsed,
    FREE_RESPONSE_LIMIT,
    showLimitReached,
    setShowLimitReached,
    incrementResponseCount,
    resetResponseCount,
    simulatePremiumPurchase,
    navigation
}) {
    console.log('HomePage navigation:', navigation);
    const colors = useThemeColors();
    const [activeTab, setActiveTab] = useState('ask');
    const [savedTechniques, setSavedTechniques] = useState([]);
    const [isMenuVisible, setIsMenuVisible] = useState(false);

    const [question, setQuestion] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);

    const [scoutQuestion, setScoutQuestion] = useState('');
    const [scoutHistory, setScoutHistory] = useState([]);
    const [scoutLoading, setScoutLoading] = useState(false);
    const [scoutError, setScoutError] = useState(null);
    const [scoutEnlargedGifUrl, setScoutEnlargedGifUrl] = useState(null);

    const [responseCounter, setResponseCounter] = useState(0);
    const [showRating, setShowRating] = useState(false);
    const [showSubscription, setShowSubscription] = useState(false);
    const [isPremiumUser, setIsPremiumUser] = useState(false);
    // const [_showRevenueCatTest, _setShowRevenueCatTest] = useState(false);

    const {
        isPremiumUser: revenueCatPremium,
        setIsPremiumUser: setRevenueCatPremium,
        isLoadingPurchases,
        checkUserSubscription,
        fetchOfferings,
        purchasePackage
    } = useRevenueCat();

    const flatListRef = useRef(null);
    const scoutFlatListRef = useRef(null);


    const handleRatingSubmit = (_rating, _feedback) => {
        setShowRating(false);
        setError('Thank you for your feedback!');
        setTimeout(() => setError(null), 2000);
    };

    useEffect(() => {
        const initializeApp = async () => {
            try {
                ChatHistoryService.clearAllChatHistory(setHistory, setError);
                await loadSavedTechniques();
                SampleQuestionsService.initialize();
            } catch (err) {
                console.error('App initialization error:', err);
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
        const updated = [...savedTechniques, technique];
        setSavedTechniques(updated);
        await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));

        Alert.alert(
            'Technique Saved!',
            `${technique.name} has been saved to your techniques.`,
            [{ text: 'OK' }]
        );
    };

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
                setError('Failed to sign out. Please try again.');
            } else {
                onLogout && onLogout();
            }
        } catch (error) {
            setError('Failed to sign out. Please try again.');
        }
    };

    const askAI = async () => {
        if (!question.trim()) {
            return;
        }

        if (isDevMode && !isPremiumUser && !revenueCatPremium) {
            if (freeResponsesUsed >= FREE_RESPONSE_LIMIT) {
                setShowLimitReached(true);
                return;
            }
            
            const canContinue = incrementResponseCount();
            if (!canContinue) {
                return;
            }
        }
        
        try {
            await ChatHistoryService.handleAskWithHistory(
                question,
                setHistory,
                setLoading,
                setError,
                flatListRef
            );

            const newCount = responseCounter + 1;
            setResponseCounter(newCount);

            if (newCount % 10 === 0) {
                setShowRating(true);
            }

            setQuestion('');
            Keyboard.dismiss();
            
        } catch (error) {
            console.error('askAI error:', error);
            setLoading(false);
            setError('Failed to get response. Please try again.');
        }
    };

    const askScoutCoach = async () => {
        if (!scoutQuestion.trim()) {
            return;
        }

        try {
            await ScoutCoachService.handleAskWithHistory(
                scoutQuestion,
                setScoutHistory,
                setScoutLoading,
                setScoutError,
                scoutFlatListRef
            );

            setScoutQuestion('');
            Keyboard.dismiss();
        } catch (error) {
            console.error('askScoutCoach error:', error);
            setScoutLoading(false);
            const friendlyMessage = "I'm having trouble with that question right now. Could you try asking it another way?";
            // Add friendly message to history
            setScoutHistory((prev) => [
                ...prev,
                { type: 'user', text: scoutQuestion },
                { 
                    type: 'ai', 
                    text: friendlyMessage,
                    isScoutMode: true,
                    responseType: 'error_recovery',
                },
            ]);
            // Set friendly message as error so it displays
            setScoutError(friendlyMessage);
            setScoutQuestion('');
            Keyboard.dismiss();
            setTimeout(() => {
                if (scoutFlatListRef.current) {
                    scoutFlatListRef.current.scrollToEnd({ animated: true });
                }
            }, 400);
        }
    };

    const handleCounter = async (item) => {
        if (!CounterService.validateTechnique(item)) {
            setError('Invalid technique data. Cannot search for counter.');
            return;
        }

        if (isDevMode && !isPremiumUser && !revenueCatPremium) {
            if (freeResponsesUsed >= FREE_RESPONSE_LIMIT) {
                setShowLimitReached(true);
                return;
            }
            
            const canContinue = incrementResponseCount();
            if (!canContinue) {
                return;
            }
        }

        await CounterService.handleCounterRequest(
            item,
            setHistory,
            setLoading,
            setError,
            flatListRef
        );

        const newCount = responseCounter + 1;
        setResponseCounter(newCount);

        if (newCount % 10 === 0) {
            setShowRating(true);
        }
    };

    // const _handleSubscriptionComplete = (_success) => {
    //     setShowSubscription(false);
    //     setShowRevenueCatTest(false);
    //     setShowLimitReached(false);
    //     if (_success) {
    //         setIsPremiumUser(true);
    //         setRevenueCatPremium(true);
    //         console.log('💳 Premium activated via subscription');
    //     }
    // };

    const handleSimulatePremiumPurchase = () => {
        simulatePremiumPurchase(setIsPremiumUser);
    };

    const handleMenuNavigation = (screen) => {
        switch (screen) {
            case 'Home':
                setActiveTab('ask');
                break;
            case 'SavedTechniques':
                setActiveTab('saved');
                break;
            case 'Drills':
                setActiveTab('drills');
                break;
            case 'ScoutCoach':
                setActiveTab('scout');
                break;
            default:
                console.log('Unhandled navigation target:', screen);
        }
    };

    const testRevenueCat = async () => {
        
        try {
            const isActive = await checkUserSubscription();
            const packages = await fetchOfferings();
            
            Alert.alert(
                'RevenueCat Test Results',
                `✅ Subscription check: ${isActive ? 'Active' : 'Inactive'}\n✅ Packages available: ${packages.length}\n💎 Premium status: ${revenueCatPremium ? 'Active' : 'Free'}`,
                [
                    {
                        text: 'Mock Premium',
                        onPress: () => {
                            setRevenueCatPremium(true);
                            setIsPremiumUser(true);
                            setShowLimitReached(false);
                            Alert.alert('Success!', 'Mock premium activated!');
                        }
                    },
                    { text: 'Close', style: 'cancel' }
                ]
            );
        } catch (error) {
            Alert.alert(
                'RevenueCat Test',
                `This is expected in Expo Go. Mock premium activation available.`,
                [
                    {
                        text: 'Mock Premium',
                        onPress: () => {
                            setRevenueCatPremium(true);
                            setIsPremiumUser(true);
                            setShowLimitReached(false);
                            Alert.alert('Success!', 'Mock premium activated!');
                        }
                    },
                    { text: 'Close', style: 'cancel' }
                ]
            );
        }
    };

    const handleUpgradePress = () => {
        if (isDevMode) {
            handleSimulatePremiumPurchase();
        } else {
            setShowLimitReached(false);
            testRevenueCat();
        }
    };

    return (
        <View style={styles.screenWrapper(colors)} testID="ask-screen">

            <KeyboardAvoidingView 
                style={styles.container(colors)} 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={0}
            >
                <Button title="Test Nav" onPress={() => navigation.navigate('VideoUnderstanding')} />

                <TouchableOpacity
                    style={{
                        position: 'absolute',
                        top: history.length > 0 ? 50 : 60, // Adjust based on whether static header is visible
                        left: 20,
                        zIndex: 1000,
                        width: 35,
                        height: 30,
                        justifyContent: 'space-around',
                        backgroundColor: history.length > 0 ? 'transparent' : 'rgba(0,0,0,0.1)', // No background when in header
                        borderRadius: 6,
                        paddingVertical: 6,
                        paddingHorizontal: 5,
                    }}
                    onPress={() => {
                        setIsMenuVisible(true);
                    }}
                >
                    <View style={{ width: 22, height: 2.5, backgroundColor: '#333', borderRadius: 1 }} />
                    <View style={{ width: 22, height: 2.5, backgroundColor: '#333', borderRadius: 1 }} />
                    <View style={{ width: 22, height: 2.5, backgroundColor: '#333', borderRadius: 1 }} />
                </TouchableOpacity>

                <HamburgerMenu
                    isVisible={isMenuVisible}
                    onClose={() => setIsMenuVisible(false)}
                    isDevMode={isDevMode}
                    toggleDevMode={toggleDevMode}
                    user={user}
                    freeResponsesUsed={freeResponsesUsed}
                    freeResponseLimit={FREE_RESPONSE_LIMIT}
                    simulatePremiumPurchase={handleSimulatePremiumPurchase}
                    resetDevLimits={resetResponseCount}
                    isPremiumUser={isPremiumUser || revenueCatPremium}
                    onLogout={handleLogout}
                    onNavigate={handleMenuNavigation}
                    navigation={navigation}
                />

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
                        _enlargedGifUrl={enlargedGifUrl}
                        _setEnlargedGifUrl={setEnlargedGifUrl}
                        flatListRef={flatListRef}
                        askAI={askAI}
                        handleCounter={handleCounter}
                        isDevMode={isDevMode}
                        freeResponsesUsed={freeResponsesUsed}
                        FREE_RESPONSE_LIMIT={FREE_RESPONSE_LIMIT}
                        isPremiumUser={isPremiumUser || revenueCatPremium}
                        isMenuVisible={isMenuVisible}
                        setIsMenuVisible={setIsMenuVisible}
                        navigation={navigation}
                        user={user}
                        fetchOfferings={fetchOfferings}
                        purchasePackage={purchasePackage}
                        toggleDevMode={toggleDevMode}
                        simulatePremiumPurchase={handleSimulatePremiumPurchase}
                        resetDevLimits={resetResponseCount}
                        showLimitReached={showLimitReached}
                        setShowLimitReached={setShowLimitReached}
                        styles={styles}
                    />
                </View>

                <View style={[styles.screenContainer, { display: activeTab === 'scout' ? 'flex' : 'none' }]}>
                    <ScoutCoachScreen
                        question={scoutQuestion}
                        setQuestion={setScoutQuestion}
                        history={scoutHistory}
                        setHistory={setScoutHistory}
                        loading={scoutLoading}
                        setLoading={setScoutLoading}
                        error={scoutError}
                        setError={setScoutError}
                        flatListRef={scoutFlatListRef}
                        enlargedGifUrl={scoutEnlargedGifUrl}
                        setEnlargedGifUrl={setScoutEnlargedGifUrl}
                        onSave={handleSave}
                        handleCounter={handleCounter}
                        askScoutCoach={askScoutCoach}
                        styles={styles}
                    />
                </View>

                <View style={[styles.screenContainer, { display: activeTab === 'saved' ? 'flex' : 'none' }]}>
    <SavedTechniquesScreen
        savedTechniques={savedTechniques}
        onDelete={handleDelete}
        onClearAll={handleClearAll}
        styles={styles}  // ✅ Add this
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
                        style={[styles.tabButton(colors), activeTab === 'scout' ? styles.tabButtonActive(colors) : null]}
                        onPress={() => setActiveTab('scout')}
                    >
                        <Text style={[styles.tabText(colors), activeTab === 'scout' ? styles.tabTextActive(colors) : null]}>Coach SensAI</Text>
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

            <RatingModal
                visible={showRating}
                onClose={() => setShowRating(false)}
                onSubmit={handleRatingSubmit}
            />

            {showLimitReached && (
                <Modal
                    visible={showLimitReached}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowLimitReached(false)}
                >
                    <View style={{ 
                        flex: 1, 
                        backgroundColor: 'rgba(0,0,0,0.8)', 
                        justifyContent: 'center', 
                        alignItems: 'center' 
                    }}>
                        <View style={{ 
                            backgroundColor: 'white', 
                            padding: 30, 
                            borderRadius: 15, 
                            width: '85%',
                            maxWidth: 400
                        }}>
                            <Text style={{ 
                                fontSize: 24, 
                                fontWeight: 'bold', 
                                textAlign: 'center', 
                                marginBottom: 10,
                                color: '#B32922'
                            }}>
                                {isDevMode ? '🎭 Dev Mode Test' : '💰 Upgrade to Premium'}
                            </Text>
                            
                            <Text style={{ 
                                fontSize: 18, 
                                fontWeight: 'bold', 
                                textAlign: 'center', 
                                marginBottom: 20 
                            }}>
                                Free Responses Used Up!
                            </Text>
                            
                            <Text style={{ 
                                fontSize: 16, 
                                textAlign: 'center', 
                                marginBottom: 30,
                                color: '#666'
                            }}>
                                {isDevMode 
                                    ? 'This tests the subscription flow. You\'ve used 3/3 responses.'
                                    : 'Upgrade to premium to get unlimited AI responses and access all features!'
                                }
                            </Text>
                            
                            <TouchableOpacity
                                style={{ 
                                    backgroundColor: '#B32922', 
                                    padding: 15, 
                                    borderRadius: 8, 
                                    marginBottom: 10,
                                    opacity: isLoadingPurchases ? 0.6 : 1
                                }}
                                onPress={handleUpgradePress}
                                disabled={isLoadingPurchases}
                            >
                                <Text style={{ 
                                    color: 'white', 
                                    textAlign: 'center', 
                                    fontWeight: 'bold',
                                    fontSize: 16
                                }}>
                                    {isLoadingPurchases ? '⏳ Processing...' : 
                                     isDevMode ? '🎭 Mock Premium Purchase' : '💰 Test RevenueCat Integration'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={{ 
                                    backgroundColor: '#666', 
                                    padding: 15, 
                                    borderRadius: 8 
                                }}
                                onPress={() => setShowLimitReached(false)}
                            >
                                <Text style={{ 
                                    color: 'white', 
                                    textAlign: 'center',
                                    fontSize: 16
                                }}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            )}

            {isDevMode && showSubscription && (
                <Modal
                    visible={showSubscription}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowSubscription(false)}
                >
                    <View style={{ 
                        flex: 1, 
                        backgroundColor: 'rgba(0,0,0,0.8)', 
                        justifyContent: 'center', 
                        alignItems: 'center' 
                    }}>
                        <View style={{ 
                            backgroundColor: 'white', 
                            padding: 30, 
                            borderRadius: 15, 
                            width: '85%',
                            maxWidth: 400
                        }}>
                            <Text style={{ 
                                fontSize: 24, 
                                fontWeight: 'bold', 
                                textAlign: 'center', 
                                marginBottom: 10,
                                color: '#B32922'
                            }}>
                                🎭 Dev Mode
                            </Text>
                            
                            <Text style={{ 
                                fontSize: 18, 
                                fontWeight: 'bold', 
                                textAlign: 'center', 
                                marginBottom: 20 
                            }}>
                                Mock Subscription
                            </Text>
                            
                            <Text style={{ 
                                fontSize: 16, 
                                textAlign: 'center', 
                                marginBottom: 30,
                                color: '#666'
                            }}>
                                This is a mock subscription for development. In production, real in-app purchases will be used.
                            </Text>
                            
                            <TouchableOpacity
                                style={{ 
                                    backgroundColor: '#B32922', 
                                    padding: 15, 
                                    borderRadius: 8, 
                                    marginBottom: 10 
                                }}
                                onPress={handleSimulatePremiumPurchase}
                            >
                                <Text style={{ 
                                    color: 'white', 
                                    textAlign: 'center', 
                                    fontWeight: 'bold',
                                    fontSize: 16
                                }}>
                                    🎭 Simulate Premium Purchase
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={{ 
                                    backgroundColor: '#666', 
                                    padding: 15, 
                                    borderRadius: 8 
                                }}
                                onPress={() => setShowSubscription(false)}
                            >
                                <Text style={{ 
                                    color: 'white', 
                                    textAlign: 'center',
                                    fontSize: 16
                                }}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            )}
        </View>
    );
}