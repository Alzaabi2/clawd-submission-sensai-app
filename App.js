console.log('App.js loading...');
import React, { useState, useRef, useEffect } from 'react';
import { 
  AppRegistry,
  FlatList, 
  Keyboard, 
  Platform, 
  TouchableOpacity, 
  View, 
  Text,
  TextInput,
  Image, 
  KeyboardAvoidingView,
  StyleSheet,
  // Modal,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Logo = require('./assets/images/logo.png');
// import ErrorToast from './components/ErrorToast';
import { useTheme, useThemeColors, useThemeSpacing } from './theme/Colors';
import Markdown from 'react-native-markdown-display';
import LoadingAnimation from './components/LoadingAnimation';
import { initQuotes } from './components/quotes';
// import RatingModal from './components/RatingModal';
import Constants from 'expo-constants';
import HamburgerMenu from './components/HamburgerMenu';


let Purchases, LOG_LEVEL;
try {
  const PurchasesModule = require('react-native-purchases');
  Purchases = PurchasesModule.default || PurchasesModule;
  LOG_LEVEL = PurchasesModule.LOG_LEVEL;
  console.log('RevenueCat loaded successfully');
} catch (error) {
  console.log('RevenueCat not available:', error);
}

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');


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
  isMenuVisible,
  setIsMenuVisible,
  navigation,
  user,
  isPremiumUser,
  fetchOfferings,
  purchasePackage,
  // Add these new props:
  isDevMode,
  toggleDevMode,
  freeResponsesUsed,
  freeResponseLimit,
  simulatePremiumPurchase,
  resetDevLimits,
  showLimitReached,
  setShowLimitReached
}) {

  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const initQuotes = () => Promise.resolve();
  const hasAsked = history.length > 0;

  const renderMessage = ({ item, index }) => (
    <View style={[styles.messageBubble(spacing), item.type === 'user' ? styles.messageBubbleUser(colors) : styles.messageBubbleAI(colors)]}>
      {item.type === 'user' ? (
        <Text style={[styles.messageText, { color: colors.background }]}>
          {item.text}
        </Text>
      ) : (
        <Markdown 
          style={{
            body: { 
              color: colors.text,
              fontSize: 16,
            },
            paragraph: {
              marginVertical: 4,
            },
            strong: {
              fontWeight: 'bold',
            },
            em: {
              fontStyle: 'italic',
            },
          }}
        >
          {item.text}
        </Markdown>
      )}
      {item.gifUrl && (
        <>
          <TouchableOpacity
            onPress={() => setEnlargedGifUrl(item.gifUrl)}
          >
            <Image
              source={{ uri: item.gifUrl }}
              style={styles.gif(spacing)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.smallButton(colors, spacing)}
              onPress={() =>
                onSave({ name: item.technique, gifUrl: item.gifUrl })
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
    </View>
  );
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      // Don't animate anything when keyboard shows
    });
    
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      // Don't animate anything when keyboard hides
    });
  
    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  // In AskScreen component, update the testRevenueCat function:

  return (
    <KeyboardAvoidingView 
    style={{ flex: 1 }}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
    <View style={styles.screenWrapper(colors)}>
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => {
            console.log('Menu button pressed');
            setIsMenuVisible(true);
          }}
        >
          <Text style={{
            fontSize: 28,
            color: colors.text,
            fontWeight: 'bold'
          }}>☰</Text>
        </TouchableOpacity>

        {!hasAsked ? (
          <>
            <Image source={Logo} style={styles.logoImage} resizeMode="contain" />
            <Text style={styles.subtitle(colors)}>
              Ask a BJJ technique question. Get an answer — With a GIF.
            </Text>
            {isPremiumUser && (
              <Text style={{ 
                color: colors.primary, 
                fontWeight: 'bold', 
                marginTop: 8,
                fontSize: 16 
              }}>
                ✨ Premium User
              </Text>
            )}
          </>
        ) : (
          <Text style={styles.title(colors)}>
            SubmissionSens<Text style={styles.aiText(colors)}>AI</Text>
            {isPremiumUser && (
              <Text style={{ color: colors.primary, fontSize: 16 }}> ✨</Text>
            )}
            {isDevMode && !isPremiumUser && (
              <Text style={{ color: colors.secondaryText, fontSize: 12 }}>
                {' '}({freeResponsesUsed}/{freeResponseLimit})
              </Text>
            )}
          </Text>
        )}
      </View>

      {/* Limit Reached Modal */}
      {showLimitReached && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
        }}>
          <View style={{
            backgroundColor: colors.background,
            padding: 24,
            borderRadius: 16,
            margin: 20,
            alignItems: 'center',
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: colors.text,
              textAlign: 'center',
              marginBottom: 16,
            }}>
              Monthly Limit Reached
            </Text>
            <Text style={{
              fontSize: 16,
              color: colors.secondaryText,
              textAlign: 'center',
              marginBottom: 24,
              lineHeight: 22,
            }}>
              You've used all {freeResponseLimit} free responses this month.{'\n'}
              Upgrade to Pro for unlimited access!
            </Text>
            
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity 
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  borderRadius: 8,
                }}
                onPress={simulatePremiumPurchase}
              >
                <Text style={{ color: 'white', fontWeight: 'bold' }}>
                  Get Pro ($4.99/month)
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={{
                  backgroundColor: colors.card,
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                onPress={() => setShowLimitReached(false)}
              >
                <Text style={{ color: colors.text, fontWeight: 'bold' }}>
                  Maybe Later
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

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

      <View style={styles.inputContainer(colors, spacing)}>
        <TextInput
            style={styles.styledInput(colors, spacing)}
            placeholder="Ask a BJJ question..."
            placeholderTextColor={colors.secondaryText}
            value={question}
            onChangeText={setQuestion}
            multiline
            maxLength={500}
            onSubmitEditing={() => {
              if (!loading && question.trim() && !(isDevMode && !isPremiumUser && freeResponsesUsed >= freeResponseLimit)) {
                askAI();
              }
            }}
            returnKeyType="send"
            blurOnSubmit={true}
        />
        <TouchableOpacity
          style={[
            styles.button(colors, spacing),
            // Disable button if limit reached in dev mode
            (isDevMode && !isPremiumUser && freeResponsesUsed >= freeResponseLimit) && {
              backgroundColor: colors.border,
              opacity: 0.5
            }
          ]}
          onPress={askAI}
          disabled={loading || !question.trim() || (isDevMode && !isPremiumUser && freeResponsesUsed >= freeResponseLimit)}
        >
          <Text style={styles.buttonText(colors)}>
            {(isDevMode && !isPremiumUser && freeResponsesUsed >= freeResponseLimit) 
              ? 'Limit Reached' 
              : 'Ask AI'
            }
          </Text>
        </TouchableOpacity>
      </View>

      {enlargedGifUrl && (
  <View style={{
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9998,
  }}>
    <TouchableOpacity 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
      onPress={() => setEnlargedGifUrl(null)}
      activeOpacity={1}
    />
    <View style={{
      position: 'relative',
      maxWidth: screenWidth * 0.9,
      maxHeight: screenHeight * 0.8,
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <Image
        source={{ uri: enlargedGifUrl }}
        style={{
          width: screenWidth * 0.9,
          height: screenHeight * 0.8,
          borderRadius: 10,
        }}
        resizeMode="contain"
      />
      <TouchableOpacity 
        style={{
          position: 'absolute',
          top: -40,
          right: 0,
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
        }}
        onPress={() => setEnlargedGifUrl(null)}
      >
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#000' }}>×</Text>
      </TouchableOpacity>
    </View>
  </View>
)}

      {loading && <LoadingAnimation />}
      {error && (
  <View style={{ position: 'absolute', top: 100, left: 20, right: 20, backgroundColor: 'red', padding: 10, zIndex: 9999 }}>
    <Text style={{ color: 'white' }}>{error}</Text>
    <TouchableOpacity onPress={() => setError(null)} style={{ position: 'absolute', right: 10, top: 10 }}>
      <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>×</Text>
    </TouchableOpacity>
  </View>
)}
      <HamburgerMenu 
        isVisible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
        navigation={navigation}
        user={user}
        isDevMode={isDevMode}
        toggleDevMode={toggleDevMode}
        freeResponsesUsed={freeResponsesUsed}
        freeResponseLimit={freeResponseLimit}
        simulatePremiumPurchase={simulatePremiumPurchase}
        resetDevLimits={resetDevLimits}
        isPremiumUser={isPremiumUser}
      />
    </View>
  </KeyboardAvoidingView>
  );
}

function SavedTechniquesScreen({ savedTechniques = [] }) {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  return (
    <View style={styles.screenWrapper(colors)}>
      <View style={styles.topHeader}>
        <Text style={styles.title(colors)}>My Saved Techniques</Text>
      </View>
      {savedTechniques && savedTechniques.length === 0 ? (
        <Text style={styles.emptyText(colors, spacing)}>No techniques saved yet.</Text>
      ) : (
        <FlatList
          data={savedTechniques || []}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={[styles.messageBubble(spacing), styles.messageBubbleAI(colors)]}>
              <Text style={styles.messageTextAI(colors)}>{item.name}</Text>
              <Image source={{ uri: item.gifUrl }} style={styles.gif(spacing)} resizeMode="contain" />
            </View>
          )}
          contentContainerStyle={styles.chatListContent}
        />
      )}
    </View>
  );
}

export default function App() {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  const [activeTab, setActiveTab] = useState('ask');
  const [savedTechniques, setSavedTechniques] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);
  const [responseCounter, setResponseCounter] = useState(0);
  const [showRating, setShowRating] = useState(false);
  const [user, setUser] = useState(null);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [isLoadingPurchases, setIsLoadingPurchases] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(null);

  const [isDevMode, setIsDevMode] = useState(false); // Dev toggle state
  const [freeResponsesUsed, setFreeResponsesUsed] = useState(0); // Track free responses
  const [showLimitReached, setShowLimitReached] = useState(false); // Show limit modal

  const FREE_RESPONSE_LIMIT = 3;

  const flatListRef = useRef(null);

  useEffect(() => {
    const initializeRevenueCat = async () => {
      try {
        const isExpoGo = Constants.appOwnership === 'expo';
        
        if (!isExpoGo && Purchases && LOG_LEVEL) {
          // Set log level for debugging
          Purchases.setLogLevel(LOG_LEVEL.DEBUG);
          
          if (Platform.OS === 'ios') {
            await Purchases.configure({
              apiKey: 'appl_KNXyYtRCIkpcWHlMenoiPUIcRhC',
              // Add this for better debugging
              usesStoreKit2IfAvailable: false
            });
            console.log('RevenueCat initialized successfully for iOS');
            
            // Check user subscription status after initialization
            await checkUserSubscription();
          }
        } else {
          console.log('RevenueCat initialization skipped (Expo Go)');
          setIsPremiumUser(false);
        }
      } catch (error) {
        console.error('Error initializing RevenueCat:', error);
      }
    };
  
    initializeRevenueCat();
  }, []);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await loadSavedTechniques();
        setTimeout(() => {
          setInitialLoading(false);
        }, 5000);
      } catch (err) {
        console.error('App initialization error:', err);
        setInitialLoading(false);
      }
    };
    
    initializeApp();
  }, []);

  const fetchOfferings = async () => {
    try {
      if (Purchases) {
        const offerings = await Purchases.getOfferings();
        console.log('Available offerings:', offerings);
        
        if (offerings.current && offerings.current.availablePackages.length > 0) {
          console.log('Found packages:', offerings.current.availablePackages);
          return offerings.current.availablePackages;
        } else {
          console.log('No packages available in current offering');
          return [];
        }
      }
    } catch (error) {
      console.error('Error fetching offerings:', error);
      return [];
    }
  };

  const purchasePackage = async (packageToPurchase) => {
    try {
      setIsLoadingPurchases(true);
      console.log('Starting purchase for package:', packageToPurchase.identifier);
      
      const { customerInfo, productIdentifier } = await Purchases.purchasePackage(packageToPurchase);
      
      console.log('Purchase successful!');
      console.log('Product purchased:', productIdentifier);
      console.log('Updated customer info:', customerInfo);
      
      // Check if the user now has premium access
      const isActive = customerInfo.entitlements.active['premium'] !== undefined;
      setIsPremiumUser(isActive);
      setCustomerInfo(customerInfo);
      
      console.log('Premium status after purchase:', isActive);
      
      return { success: true, customerInfo };
      
    } catch (error) {
      console.error('Purchase failed:', error);
      
      if (error.code === 'PURCHASE_CANCELLED') {
        console.log('User cancelled the purchase');
      } else if (error.code === 'PAYMENT_PENDING') {
        console.log('Payment is pending');
      } else {
        console.log('Purchase error:', error.message);
      }
      
      return { success: false, error: error.message };
    } finally {
      setIsLoadingPurchases(false);
    }
  };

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
  };

  const handleDelete = async (name) => {
    const updated = savedTechniques.filter((t) => t.name !== name);
    setSavedTechniques(updated);
    await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
  };

  const checkUserSubscription = async () => {
    try {
      if (Purchases) {
        console.log('Checking user subscription status...');
        const purchaserInfo = await Purchases.getCustomerInfo();
        console.log('Customer info received:', purchaserInfo);
        
        // Check if user has active premium entitlement
        const isActive = purchaserInfo.entitlements.active['premium'] !== undefined;
        setIsPremiumUser(isActive);
        setCustomerInfo(purchaserInfo);
        
        console.log('User premium status:', isActive);
        console.log('Active entitlements:', Object.keys(purchaserInfo.entitlements.active));
        return isActive;
      } else {
        console.log('RevenueCat not available for subscription check');
        setIsPremiumUser(false);
        return false;
      }
    } catch (error) {
      console.log('Error checking subscription:', error);
      setIsPremiumUser(false);
      return false;
    }
  };

  const askAI = async () => {
    if (!question.trim()) return;
    if (isDevMode && !isPremiumUser && freeResponsesUsed >= FREE_RESPONSE_LIMIT) {
      setShowLimitReached(true);
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      const res = await fetch('https://subsensai-api.onrender.com/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await res.json();

      setHistory((prev) => [
        ...prev,
        { type: 'user', text: question },
        {
          type: 'ai',
          text: data.answer,
          gifUrl: data.gifUrl,
          technique: data.technique,
          description: data.description,
          category: data.category,
          counter: data.counter,
          keywords: data.keywords,
        },
      ]);

      const newCount = responseCounter + 1;
      setResponseCounter(newCount);
      
      if (isDevMode && !isPremiumUser) {
        setFreeResponsesUsed(prev => prev + 1);
      }

      if (newCount % 10 === 0) {
        setShowRating(true);
      }

      setQuestion('');
      // Keyboard.dismiss();
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 200);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch answer. Please try again.');
    }

    setLoading(false);
  };

  const handleCounter = async (item) => {

    if (isDevMode && !isPremiumUser && freeResponsesUsed >= FREE_RESPONSE_LIMIT) {
      setShowLimitReached(true);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('https://subsensai-api.onrender.com/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `Counter to this technique: ${item.technique}`,
          technique: item.technique,
          description: item.description,
          counter: item.counter,
          category: item.category,
          keywords: item.keywords,
        }),
      });

      if (!res.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await res.json();

      setHistory((prev) => [
        ...prev,
        { type: 'user', text: `Counter to ${item.technique}` },
        {
          type: 'ai',
          text: data.answer,
          gifUrl: data.gifUrl,
          technique: data.technique,
          description: data.description,
          category: data.category,
          counter: data.counter,
          keywords: data.keywords,
        },
      ]);

      const newCount = responseCounter + 1;
      setResponseCounter(newCount);

      if (isDevMode && !isPremiumUser) {
        setFreeResponsesUsed(prev => prev + 1);
      }
      
      if (newCount % 10 === 0) {
        setShowRating(true);
      }

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 200);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch counter. Please try again.');
    }

    setLoading(false);
  };

  const handleRatingSubmit = (rating) => {
    console.log(`User rated: ${rating} stars`);
  };

  const toggleDevMode = () => {
    setIsDevMode(!isDevMode);
    if (!isDevMode) {
      // When enabling dev mode, reset counters
      setFreeResponsesUsed(0);
      setShowLimitReached(false);
    }
    console.log('Dev mode toggled:', !isDevMode);
  };
  
  const simulatePremiumPurchase = () => {
    setIsPremiumUser(true);
    setShowLimitReached(false);
    console.log('Simulated premium purchase - user is now premium');
  };
  
  const resetDevLimits = () => {
    setFreeResponsesUsed(0);
    setShowLimitReached(false);
    setIsPremiumUser(false);
    console.log('Dev limits reset');
  };

  return (
    <>
      <View style={styles.container(colors)}>
        <View style={styles.container(colors)}>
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
            isMenuVisible={isMenuVisible}
            setIsMenuVisible={setIsMenuVisible}
            navigation={null}
            user={user}
            isPremiumUser={isPremiumUser}
            fetchOfferings={fetchOfferings}
            purchasePackage={purchasePackage} 
            isDevMode={isDevMode}
            toggleDevMode={toggleDevMode}
            freeResponsesUsed={freeResponsesUsed}
            freeResponseLimit={FREE_RESPONSE_LIMIT}
            simulatePremiumPurchase={simulatePremiumPurchase}
            resetDevLimits={resetDevLimits}
            showLimitReached={showLimitReached}
            setShowLimitReached={setShowLimitReached}
          />
        </View>
        
        <View style={[styles.screenContainer, { display: activeTab === 'saved' ? 'flex' : 'none' }]}>
          <SavedTechniquesScreen techniques={savedTechniques} onDelete={handleDelete} />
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
            <Text style={[styles.tabText(colors), activeTab === 'saved' ? styles.tabTextActive(colors) : null]}>My Saved Techniques</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {initialLoading && <LoadingAnimation isInitialLoading={true} />}
    </>
  );
}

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
    paddingBottom: 16,
    alignItems: 'center',
    // Remove flexDirection: 'row' to stack items vertically
    justifyContent: 'center',
    // Remove duplicate paddingHorizontal
    paddingHorizontal: 20,
    position: 'relative', // Add this to ensure absolute positioning works correctly
  },
  menuButton: {
    position: 'absolute',
    left: 15,
    top: 60, // Align with the paddingTop of topHeader
    zIndex: 10,
    padding: 10, // Larger touch target
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  logoImage: {
    width: 120,
    height: 120,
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
  modalOverlay: (colors) => ({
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
  closeButton: (colors) => ({
    position: 'absolute',
    top: -40,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  }),
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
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
  inputContainer: (colors, spacing) => ({
    padding: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderColor: colors.border,
    marginBottom: TAB_HEIGHT,
    paddingBottom: spacing.md + (Platform.OS === 'ios' ? 0 : 10)
  }),
  styledInput: (colors, spacing) => ({
    width: '100%',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: spacing.sm,
    backgroundColor: colors.card,
    color: colors.text,
  }),
  button: (colors, spacing) => ({
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
  }),
  buttonText: (colors) => ({
    color: colors.background,
    fontWeight: 'bold',
    fontSize: 16,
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
});
console.log('Registering App...');
AppRegistry.registerComponent('main', () => App);
console.log('App registered successfully');
