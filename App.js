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

import Logo from './assets/images/logo.png';
import ErrorToast from './components/ErrorToast';
import { useThemeColors, useThemeSpacing } from './theme/Colors';
import FormattedText from './components/FormattedText';
import SampleQuestionsInput from './components/SampleQuestionsInput';
import CounterService from './components/CounterService';
import ChatHistoryService from './components/ChatHistoryService';
import { SampleQuestionsService } from './components/SampleQuestionsService';
import LoadingAnimation from './components/LoadingAnimation';
import RatingModal from './components/RatingModal';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Helper function to detect video URLs
const isVideoUrl = (url) => {
  if (!url) return false;
  return url.toLowerCase().includes('.mp4') || 
         url.toLowerCase().includes('.mov') || 
         url.toLowerCase().includes('.avi');
};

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
  handleCounter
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
        </>
      )}
    </View>
  );

  return (
    <View style={styles.screenWrapper(colors)} testID="ask-screen">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.topHeader}>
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
                      shouldPlay={false}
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

export default function App() {
  const colors = useThemeColors();
  
  const [activeTab, setActiveTab] = useState('ask');
  const [savedTechniques, setSavedTechniques] = useState([]);
  
  // Add initial loading state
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

  // Debug logging for rating modal and response counter
  useEffect(() => {
    console.log('📊 Rating modal visible:', showRating);
    console.log('🔢 Response counter:', responseCounter);
  }, [showRating, responseCounter]);

  // App initialization: clear chat history, load saved techniques, initialize sample questions, and handle splash screen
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
        }, 5000); 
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

  const handleDelete = async (name) => {
    const updated = savedTechniques.filter((t) => t.name !== name);
    setSavedTechniques(updated);
    await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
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

  // Updated handleCounter to use CounterService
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
        {/* Render both screens but only show the active one */}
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
          />
        </View>
        
        <View style={[styles.screenContainer, { display: activeTab === 'saved' ? 'flex' : 'none' }]}>
          <SavedTechniquesScreen 
            savedTechniques={savedTechniques} 
            onDelete={handleDelete}
            onClearAll={handleClearAll}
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
            <Text style={[styles.tabText(colors), activeTab === 'saved' ? styles.tabTextActive(colors) : null]}>My Saved Techniques</Text>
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
});
