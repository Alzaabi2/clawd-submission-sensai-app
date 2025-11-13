import React, { useState, useRef, useEffect } from 'react';
import {
    FlatList,
    Keyboard,
    Platform,
    TouchableOpacity,
    View,
    Text,
    Image,
    StyleSheet,
    Modal,
    Dimensions,
    Alert,
    KeyboardAvoidingView,
    TouchableWithoutFeedback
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
import { useThemeSpacing } from '../theme/Colors';

import JournalingScreen from './JournalingScreen';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const DRILLS_DATA = [
    {
      id: '1',
      title: 'Collar Tie Grip Breaking Drill',
      description: 'Basic drill for breaking collar tie grips',
      gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222457/submission_sensai/3.Grips%20And%20Grip%20Breaking_204_213.gif',
      type: 'standup'
    },
    {
      id: '2', 
      title: 'Arm Drag Takedown Drill',
      description: 'High percentage takedown from double wrist grip',
      gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757222553/submission_sensai/6.D-1%20Killer%20Takedown_519_544.gif',
      type: 'standup'
    },
    {
      id: '3',
      title: 'Knee on Belly Side-to Side Drills',
      description: 'Drills to practice moving dynamically from knee on belly position',
      gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277610/submission_sensai/108.Arm%20Bar%20From%20Knee%20On%20Belly%20Position_13_21.gif',
      type: 'Movement'
    },
    {
      id: '4',
      title: 'Triangle, Armbar, Omoplata Drills From Closed Guard',
      description: 'Chaining attacks from closed guard',
      gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757720574/submission_sensai/40.Arm%20Bar%2C%20Triangle%2C%20Omaplata%20Review%20into%203%20Brothers%20Drill_86_95.gif',
      type: 'closed guard'
    },
    {
      id: '5',
      title: 'Granby Roll from Turtle',
      description: 'Intermediate escape and movement technique (can be practiced solo)',
      gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757277894/submission_sensai/98.Turtle%20Bottom%20Basics%20Roll%20Out_92_99.gif',
      type: 'escape'
    },
    {
      id: '6',
      title: 'North South Kimura Defense',
      description: 'Drill to counter the most common north south attack: the kimura',
      gifUrl: 'https://res.cloudinary.com/dioshsqpk/image/upload/v1757223094/submission_sensai/17.North%20South%20Kimura%20Defense%20Stage%201_243_254.gif',
      type: 'submission defense'
    }
  ];
  
  // ✅ REPLACE THE ENTIRE DrillsScreen COMPONENT WITH THIS:
  const DrillsScreen = ({ enlargedGifUrl, setEnlargedGifUrl }) => {
    const colors = useThemeColors();
    const spacing = useThemeSpacing();
  
    // Helper function to check if URL is a video
    const isVideoUrl = (url) => {
      return url && (url.includes('.mp4') || url.includes('.mov') || url.includes('.avi'));
    };
  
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
          <Image
            source={{ uri: item.gifUrl }}
            style={styles.drillGif}
            resizeMode="cover"
            onError={(error) => console.log('GIF load error:', error)}
          />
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
  

<Modal
  visible={!!enlargedGifUrl}
  transparent={true}
  animationType="fade"
  onRequestClose={() => setEnlargedGifUrl(null)}
>
  <View style={styles.modalOverlay(colors)}>
    <View style={styles.modalBackground}>
      <View style={styles.gifContainer}>
        {enlargedGifUrl && (
          <>
            <Image
              source={{ uri: enlargedGifUrl }}
              style={styles.modalGif}
              resizeMode="contain"
            />
            {/* Close button */}
            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                backgroundColor: 'rgba(255,255,255,0.8)',
                borderRadius: 20,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 1000,
              }}
              onPress={() => setEnlargedGifUrl(null)}
            >
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>✕</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      {/* Optional: Add a transparent overlay to close by tapping outside the GIF */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1,
        }}
        onPress={() => setEnlargedGifUrl(null)}
      />
    </View>
  </View>
</Modal>
      </View>
    );
  };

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
        fontSize: 12,
    }),
    tabTextActive: (colors) => ({
        color: colors.primary,
    }),
    // ✅ ADD ALL THE MISSING ASKSCREEN STYLES:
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
        padding: 16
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
    gif: (spacing) => ({
        width: '100%',
        height: 200,
        marginTop: spacing.sm,
        borderRadius: 10,
        alignSelf: 'center',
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
    simulatePremiumPurchase
}) {
    console.log('🏠 HomePage received props:', {
        isDevMode,
        freeResponsesUsed,
        freeResponseLimit:{FREE_RESPONSE_LIMIT},
        user: user?.name
    });

    // const _spacing = useThemeSpacing();
    const colors = useThemeColors();
    const [activeTab, setActiveTab] = useState('ask');
    const [savedTechniques, setSavedTechniques] = useState([]);
    const [isMenuVisible, setIsMenuVisible] = useState(false);

    const [question, setQuestion] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [askEnlargedGifUrl, setAskEnlargedGifUrl] = useState(null);
    const [drillsEnlargedGifUrl, setDrillsEnlargedGifUrl] = useState(null);

    const [responseCounter, setResponseCounter] = useState(0);
    const [showRating, setShowRating] = useState(false);
    const [showSubscription, setShowSubscription] = useState(false);
    const [isPremiumUser, setIsPremiumUser] = useState(false);
    // const [_showRevenueCatTest, _setShowRevenueCatTest] = useState(false);


    const {
        isPremiumUser: revenueCatPremium,
        setIsPremiumUser: setRevenueCatPremium,
        isLoadingPurchases,
        customerInfo,
        checkUserSubscription,
        fetchOfferings,
        purchasePackage
    } = useRevenueCat();

    const flatListRef = useRef(null);

    console.log('🎨 Current theme colors:', colors.background);
    console.log('📝 History length:', history.length);
    console.log('💰 RevenueCat status:', { revenueCatPremium, isLoadingPurchases, customerInfo: !!customerInfo });

    const handleRatingSubmit = (rating, feedback) => {
        console.log('📝 Rating submitted:', { rating, feedback });
        setShowRating(false);
        setError('Thank you for your feedback!');
        setTimeout(() => setError(null), 2000);
    };

    const handleNavigateToJournaling = () => {
        setActiveTab('journaling');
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

    const askAI = async () => {
        if (!question.trim()) {
            console.log('❌ askAI: Empty question, returning early');
            return;
        }

        if (isDevMode && !isPremiumUser && !revenueCatPremium) {
            console.log(`🔍 Dev Mode - Checking response limit: ${freeResponsesUsed}/${FREE_RESPONSE_LIMIT}`);
            
            if (freeResponsesUsed >= FREE_RESPONSE_LIMIT) {
                console.log('🚫 Dev Mode - Already at response limit, showing subscription test modal');
                setShowLimitReached(true);
                return;
            }
            
            const canContinue = incrementResponseCount();
            if (!canContinue) {
                console.log('🚫 Dev Mode - Response limit reached after increment!');
                return;
            }
        } else if (!isDevMode) {
            console.log('✅ Production Mode - Unlimited responses allowed');
        } else if (isPremiumUser || revenueCatPremium) {
            console.log('💎 Premium user - Unlimited responses');
        }

        console.log('🚀 askAI: Starting AI request...');
        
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
            console.error('❌ askAI: Caught error:', error);
            setLoading(false);
            setError('Failed to get response. Please try again.');
        }
    };

    const handleCounter = async (item) => {
        if (!CounterService.validateTechnique(item)) {
            setError('Invalid technique data. Cannot search for counter.');
            return;
        }

        if (isDevMode && !isPremiumUser && !revenueCatPremium) {
            console.log(`🔍 Dev Mode - Checking response limit for counter: ${freeResponsesUsed}/${FREE_RESPONSE_LIMIT}`);
            
            if (freeResponsesUsed >= FREE_RESPONSE_LIMIT) {
                console.log('🚫 Dev Mode - Already at response limit for counter, showing subscription test modal');
                setShowLimitReached(true);
                return;
            }
            
            const canContinue = incrementResponseCount();
            if (!canContinue) {
                console.log('🚫 Dev Mode - Counter response limit reached!');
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

    const testRevenueCat = async () => {
        console.log('💰 Testing RevenueCat integration...');
        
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
            <KeyboardAvoidingView style={styles.container(colors)} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <TouchableOpacity
                    style={{
                        position: 'absolute',
                        top: 60,
                        left: 20,
                        zIndex: 1000,
                        width: 35,
                        height: 30,
                        justifyContent: 'space-around',
                        backgroundColor: 'rgba(0,0,0,0.1)',
                        borderRadius: 6,
                        paddingVertical: 6,
                        paddingHorizontal: 5,
                    }}
                    onPress={() => {
                        console.log('🍔 Hamburger menu opening');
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
                    navigation={{}}
                    user={user}
                    freeResponsesUsed={freeResponsesUsed}
                    freeResponseLimit={FREE_RESPONSE_LIMIT}
                    simulatePremiumPurchase={handleSimulatePremiumPurchase}
                    resetDevLimits={resetResponseCount}
                    isPremiumUser={isPremiumUser || revenueCatPremium}
                    onNavigateToJournaling={handleNavigateToJournaling}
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
                        _enlargedGifUrl={askEnlargedGifUrl}
                        _setEnlargedGifUrl={setAskEnlargedGifUrl}
                        flatListRef={flatListRef}
                        askAI={askAI}
                        handleCounter={handleCounter}
                        _onLogout={handleLogout}
                        isDevMode={isDevMode}
                        freeResponsesUsed={freeResponsesUsed}
                        FREE_RESPONSE_LIMIT={FREE_RESPONSE_LIMIT}
                        isPremiumUser={isPremiumUser || revenueCatPremium}
                        isMenuVisible={isMenuVisible}
                        setIsMenuVisible={setIsMenuVisible}
                        navigation={{}}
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
                        enlargedGifUrl={drillsEnlargedGifUrl}
                        setEnlargedGifUrl={setAskEnlargedGifUrl}
                    />
                </View>
                <View style={[styles.screenContainer, { display: activeTab === 'journaling' ? 'flex' : 'none' }]}>
  <JournalingScreen />
</View>
{activeTab !== 'journaling' && (
                <View style={[
  styles.tabBar(colors),
  { display: activeTab === 'journaling' ? 'none' : 'flex' } // ✅ Hide main tabs
]}>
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
)}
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

export const tabBarStyles = {
    tabBar: (colors) => ({
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 60,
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
  };