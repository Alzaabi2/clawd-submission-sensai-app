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
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Logo from './assets/images/logo.png';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorToast from './components/ErrorToast';
import FormattedText from './components/FormattedText';
import { useTheme, useThemeColors, useThemeSpacing } from './theme/Colors';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

function AskScreen({ onSave }) {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [enlargedGifUrl, setEnlargedGifUrl] = useState(null); // Changed to store URL instead of index

  const flatListRef = useRef(null);

  const askAI = async () => {
    if (!question.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('http://10.0.0.175:3001/ask', {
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

  const handleCounter = async (item) => {
    setLoading(true);

    try {
      const res = await fetch('http://10.0.0.175:3001/ask', {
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

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch counter. Please try again.');
    }

    setLoading(false);
  };

  const renderMessage = ({ item, index }) => (
    <View style={[styles.messageBubble(spacing), item.type === 'user' ? styles.messageBubbleUser(colors) : styles.messageBubbleAI(colors)]}>
      {item.type === 'user' ? (
        <Text style={[styles.messageText, { color: colors.background }]}>{item.text}</Text>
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
                onPress={() => setEnlargedGifUrl(item.gifUrl)} // Open modal with GIF URL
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

  const hasAsked = history.length > 0;

  return (
    <View style={styles.screenWrapper(colors)} testID="ask-screen">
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
          testID="question-input"
        />
        <TouchableOpacity
          style={styles.button(colors, spacing)}
          onPress={askAI}
          disabled={loading || !question.trim()}
          testID="ask-button"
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

      {loading && <LoadingSpinner />}
      {error && <ErrorToast message={error} onClose={() => setError(null)} testID="error-toast" />}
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
          renderItem={({ item }) => {
            console.log('Rendering saved item:', item); // Debug log
            return (
              <View style={[styles.savedTechniqueBubble(spacing), styles.messageBubbleAI(colors)]}>
                <FormattedText 
                  text={item.name} 
                  style={styles.messageTextAI(colors)} 
                  colors={colors}
                />
                <TouchableOpacity>
                  <Image
                    source={{ uri: item.gifUrl }}
                    style={[styles.gif(spacing), { marginTop: spacing.md }]}
                    resizeMode="contain"
                    onError={(error) => console.log('GIF load error:', error, 'URL:', item.gifUrl)}
                  />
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
  const spacing = useThemeSpacing();
  
  const [activeTab, setActiveTab] = useState('ask');
  const [savedTechniques, setSavedTechniques] = useState([]);
  
  // Move chat state to App level so it persists across tab switches
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);

  const flatListRef = useRef(null);

  // Debug logging
  console.log('🎨 Current theme colors:', colors.background);
  console.log('📝 History length:', history.length); // Add this debug log

  useEffect(() => {
    // Don't load saved techniques from AsyncStorage
    // loadSavedTechniques();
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
    console.log('Saving technique:', technique); // Debug log
    const updated = [...savedTechniques, technique];
    setSavedTechniques(updated);
    await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
    console.log('Saved techniques updated:', updated); // Debug log
    
    // Show success alert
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

  // Move askAI function to App level
  const askAI = async () => {
    if (!question.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('http://10.0.0.175:3001/ask', {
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
      const res = await fetch('http://10.0.0.175:3001/ask', {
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

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch counter. Please try again.');
    }

    setLoading(false);
  };

  return (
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
        <SavedTechniquesScreen savedTechniques={savedTechniques} onDelete={handleDelete} />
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
    marginTop: -5,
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
  savedTechniqueBubble: (spacing) => ({
    padding: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: 10,
    width: '100%', // Full width instead of maxWidth: '85%'
  }),
});

