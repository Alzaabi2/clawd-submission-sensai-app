import React, { useState, useRef, useEffect } from 'react';
import { 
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
  Modal,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Logo from './assets/images/logo.png';
import ErrorToast from './components/ErrorToast';
import { useTheme, useThemeColors, useThemeSpacing } from './theme/Colors';
// new dependencies
import Markdown from 'react-native-markdown-display';
import LoadingAnimation from './components/LoadingAnimation';
import { initQuotes } from './components/quotes';
import RatingModal from './components/RatingModal';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window')
  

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

  // const flatListRef = useRef(null);

  const hasAsked = history.length > 0;

  // const askAI = async () => {
  //   if (!question.trim()) return;
  //   setLoading(true);

  //   try {
  //     const res = await fetch('https://subsensai-api.onrender.com/ask', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({ question }),
  //     });

  //     if (!res.ok) {
  //       throw new Error('Network response was not ok');
  //     }

  //     const data = await res.json();

  //     setHistory((prev) => [
  //       ...prev,
  //       { type: 'user', text: question },
  //       {
  //         type: 'ai',
  //         text: data.answer,
  //         gifUrl: data.gifUrl,
  //         technique: data.technique,
  //         description: data.description,
  //         category: data.category,
  //         counter: data.counter,
  //         keywords: data.keywords,
  //       },
  //     ]);

  //     setQuestion('');
  //     Keyboard.dismiss();
  //     setTimeout(() => {
  //       flatListRef.current?.scrollToEnd({ animated: true });
  //     }, 200);
  //   } catch (err) {
  //     console.error(err);
  //     setError('Failed to fetch answer. Please try again.');
  //   }

  //   setLoading(false);
  // };

  // const handleCounter = async (item) => {
  //   setLoading(true);

  //   try {
  //     const res = await fetch('https://subsensai-api.onrender.com/ask', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({
  //         question: `Counter to this technique: ${item.technique}`,
  //         technique: item.technique,
  //         description: item.description,
  //         counter: item.counter,
  //         category: item.category,
  //         keywords: item.keywords,
  //       }),
  //     });

  //     if (!res.ok) {
  //       throw new Error('Network response was not ok');
  //     }

  //     const data = await res.json();

  //     setHistory((prev) => [
  //       ...prev,
  //       { type: 'user', text: `Counter to ${item.technique}` },
  //       {
  //         type: 'ai',
  //         text: data.answer,
  //         gifUrl: data.gifUrl,
  //         technique: data.technique,
  //         description: data.description,
  //         category: data.category,
  //         counter: data.counter,
  //         keywords: data.keywords,
  //       },
  //     ]);

  //     setTimeout(() => {
  //       flatListRef.current?.scrollToEnd({ animated: true });
  //     }, 200);
  //   } catch (err) {
  //     console.error(err);
  //     setError('Failed to fetch counter. Please try again.');
  //   }

  //   setLoading(false);
  // };

  // converted to show responses in Markdown

const renderMessage = ({ item, index }) => (
  <View style={[styles.messageBubble(spacing), item.type === 'user' ? styles.messageBubbleUser(colors) : styles.messageBubbleAI(colors)]}>
    {item.type === 'user' ? (
      <Text style={[styles.messageText, { color: colors.background }]}>
        {item.text}
      </Text>
    ) : (
      <Markdown 
        style={{
          body: styles.messageTextAI(colors),
          heading1: { ...styles.messageTextAI(colors), fontWeight: 'bold', fontSize: 20, marginVertical: 8 },
          heading2: { ...styles.messageTextAI(colors), fontWeight: 'bold', fontSize: 18, marginVertical: 6 },
          heading3: { ...styles.messageTextAI(colors), fontWeight: 'bold', fontSize: 16, marginVertical: 4 },
          paragraph: styles.messageTextAI(colors),
          link: { color: colors.primary },
          list_item: { ...styles.messageTextAI(colors), marginBottom: 0 },
          bullet_list: { marginVertical: 8 },
          ordered_list: { marginVertical: 8 },
          code_block: { backgroundColor: colors.muted, padding: spacing.sm, borderRadius: 4 },
          code_inline: { backgroundColor: colors.muted, paddingHorizontal: 4, borderRadius: 2 },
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

  return (
    <View style={styles.screenWrapper(colors)}>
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
        />
        <TouchableOpacity
          style={styles.button(colors, spacing)}
          onPress={askAI}
          disabled={loading || !question.trim()}
        >
          <Text style={styles.buttonText(colors)}>Ask AI</Text>
        </TouchableOpacity>
      </View>

      {/* GIF Modal */}
      <Modal
        visible={enlargedGifUrl !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEnlargedGifUrl(null)}
      >
        <View style={styles.modalOverlay(colors)}>
          <TouchableOpacity 
            style={styles.modalBackground}
            onPress={() => setEnlargedGifUrl(null)}
            activeOpacity={1}
          >
            <TouchableOpacity 
              style={styles.modalContent}
              onPress={() => {}} // Prevent closing when touching the image
              activeOpacity={1}
            >
              <Image
                source={{ uri: enlargedGifUrl }}
                style={styles.modalGif}
                resizeMode="contain"
              />
              <TouchableOpacity 
                style={styles.closeButton(colors)}
                onPress={() => setEnlargedGifUrl(null)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>

      {loading && <LoadingAnimation />}
      {error && <ErrorToast message={error} onClose={() => setError(null)} />}
    </View>
  );
}

function SavedTechniquesScreen({ savedTechniques = [] }) { // Add default value
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  return (
    <View style={styles.screenWrapper(colors)}>
      <View style={styles.topHeader}>
        <Text style={styles.title(colors)}>My Saved Techniques</Text>
      </View>
      {savedTechniques && savedTechniques.length === 0 ? ( // Add null check
        <Text style={styles.emptyText(colors, spacing)}>No techniques saved yet.</Text>
      ) : (
        <FlatList
          data={savedTechniques || []} // Add fallback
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
  console.log('📝 History length:', history.length); // Add this debug log

  useEffect(() => {
    console.log('📊 Rating modal visible:', showRating);
    console.log('🔢 Response counter:', responseCounter);
  }, [showRating, responseCounter]);

  useEffect(() => {
    // Simulate app initialization (resources loading, etc)
    const initializeApp = async () => {
      try {
        // Load saved techniques
        await loadSavedTechniques();
        
        // Any other initialization logic
        
        // Set a timeout to simulate loading time (adjust as needed)
        setTimeout(() => {
          setInitialLoading(false);
        }, 5000); // Show splash screen for 2.5 seconds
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
    const updated = [...savedTechniques, technique];
    setSavedTechniques(updated);
    await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
  };

  const handleDelete = async (name) => {
    const updated = savedTechniques.filter((t) => t.name !== name);
    setSavedTechniques(updated);
    await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
  };

  // Move askAI function to App level
  const askAI = async () => {
    if (!question.trim()) return;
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

      // Increment response counter and check if we need to show the rating modal
      const newCount = responseCounter + 1;
      setResponseCounter(newCount);
      
      if (newCount % 10 === 0) {
        // Show rating modal every 10 responses
        setShowRating(true);
      }

      setQuestion('');
      Keyboard.dismiss();
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch answer. Please try again.');
    }

    setLoading(false);
  };

  // Move handleCounter function to App level
  const handleCounter = async (item) => {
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

      // Increment response counter and check if we need to show the rating modal
      const newCount = responseCounter + 1;
      setResponseCounter(newCount);
      
      if (newCount % 10 === 0) {
        // Show rating modal every 10 responses
        setShowRating(true);
      }

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch counter. Please try again.');
    }

    setLoading(false);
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
      </KeyboardAvoidingView>
      
      {/* Rating Modal */}
      <RatingModal
        visible={showRating}
        onClose={() => setShowRating(false)}
        onSubmit={handleRatingSubmit}
      />
      
      {/* Show initial loading animation */}
      {initialLoading && <LoadingAnimation isInitialLoading={true} />}
      
      {/* Your existing loading and error components */}
      {/* {loading && <LoadingAnimation />}
      {error && <ErrorToast message={error} onClose={() => setError(null)} />} */}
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
    flex: 1, // This will take up the available space
  },
  chatList: {
    flex: 1,
  },
  chatListContent: {
    padding: 16,
    paddingBottom: 20, // Reduced padding since we're not using absolute positioning
  },
  messageBubble: (spacing) => ({
    padding: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: 10,
    maxWidth: '85%', // Slightly increased to accommodate GIFs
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
    // Remove absolute positioning
    padding: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderColor: colors.border,
    // Add margin to account for tab bar
    marginBottom: TAB_HEIGHT,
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
