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
  Alert,
  ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Video } from 'expo-av';
import { FontAwesome } from '@expo/vector-icons';

import Logo from './assets/images/logo.png';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorToast from './components/ErrorToast';
import FormattedText from './components/FormattedText';
import { useThemeColors, useThemeSpacing } from './theme/Colors';
import CounterService from './components/CounterService';
import ChatHistoryService from './components/ChatHistoryService';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Helper functions moved outside component scope
const isVideoUrl = (url) => {
  if (!url) return false;
  return url.toLowerCase().includes('.mp4') || url.toLowerCase().includes('.mov') || url.toLowerCase().includes('.avi');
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

// Drills data - you can replace these URLs with your chosen GIFs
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

function AskScreen({ onSave, question, setQuestion, history, loading, error, setError, enlargedGifUrl, setEnlargedGifUrl, flatListRef, askAI, handleCounter }) {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  // Remove all these local declarations since they're passed as props:
  // const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);
  // const flatListRef = useRef(null);
  // const askAI = async () => { ... };
  // const handleCounter = async (item) => { ... };

  const renderMessage = ({ item, index: _index }) => (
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
                <TouchableOpacity 
                  style={styles.smallButton(colors, spacing)} 
                  onPress={() => handleCounter(item)}
                >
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

      {loading && <LoadingSpinner />}
      {error && <ErrorToast message={error} onClose={() => setError(null)} testID="error-toast" />}
    </View>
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
          renderItem={({ item }) => {
            console.log('Rendering saved item:', item);
            return (
              <View style={[styles.savedTechniqueBubble(spacing), styles.messageBubbleAI(colors)]}>
                <FormattedText 
                  text={item.name} 
                  style={styles.messageTextAI(colors)} 
                  colors={colors}
                />
                <TouchableOpacity>
                  {isVideoUrl(item.gifUrl) ? (
                    <Video
                      source={{ uri: item.gifUrl }}
                      style={[styles.gif(spacing), { marginTop: spacing.md }]}
                      resizeMode="contain"
                      shouldPlay={true}
                      isLooping={true}
                      isMuted={true}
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
  
  // Move chat state to App level so it persists across tab switches
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [enlargedGifUrl, setEnlargedGifUrl] = useState(null);

  const flatListRef = useRef(null);

  // Debug logging
  console.log('🎨 Current theme colors:', colors.background);
  console.log('📝 History length:', history.length);

  useEffect(() => {
    // Start with clean slate - clear any existing chat history on app start
    ChatHistoryService.clearAllChatHistory(setHistory, setError);
  }, []);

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

  // Updated askAI function to use chat history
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
  };

  return (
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
        />
      </View>
      
      <View style={[styles.screenContainer, { display: activeTab === 'saved' ? 'flex' : 'none' }]}>
        <SavedTechniquesScreen savedTechniques={savedTechniques} onDelete={handleDelete} />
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
          <Text style={[styles.tabText(colors), activeTab === 'saved' ? styles.tabTextActive(colors) : null]}>Saved</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton(colors), activeTab === 'drills' ? styles.tabButtonActive(colors) : null]}
          onPress={() => setActiveTab('drills')}
        >
          <Text style={[styles.tabText(colors), activeTab === 'drills' ? styles.tabTextActive(colors) : null]}>Drills</Text>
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
  gif: () => ({
    width: '100%',
    height: 200,
    marginTop: -5,
    borderRadius: 10,
    alignSelf: 'center',
  }),
  
  // Modal styles
  modalOverlay: () => ({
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
  
  // Remove the closeButtonText style since we're using FontAwesome now
  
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

