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
import Svg, { Ellipse, Defs, LinearGradient, Stop } from 'react-native-svg';

import Logo from './assets/images/logo.png';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorToast from './components/ErrorToast';
import FormattedText from './components/FormattedText';
import SampleQuestionsInput from './components/SampleQuestionsInput';
import { useThemeColors, useThemeSpacing } from './theme/Colors';
import CounterService from './components/CounterService';
import ChatHistoryService from './components/ChatHistoryService';
import { SampleQuestionsService } from './components/SampleQuestionsService';
import AppleAuth from './components/AppleLogin';

const TAB_HEIGHT = 60;
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const BackgroundElement = () => (
  <Svg
    width={'100%'}
    height={556}
    fill="none"
    style={styles.backgroundElement}
  >
    <Ellipse cx={197} cy={305} fill="url(#a)" rx={446} ry={305} />
    <Defs>
      <LinearGradient
        id="a"
        x1={197}
        x2={197}
        y1={0}
        y2={1438}
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#B32922" />
        <Stop offset={1} stopColor="#969696" />
      </LinearGradient>
    </Defs>
  </Svg>
);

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

function AskScreen({ onSave, question, setQuestion, history, loading, error, setError, enlargedGifUrl, setEnlargedGifUrl, flatListRef, askAI, handleCounter }) {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();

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

  useEffect(() => {
    // Initialize sample questions from Supabase
    SampleQuestionsService.initialize();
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
    <View style={styles.loginContainer}>
      {/* Top Section - White Background */}
      <View style={styles.topSection}>
        <Image source={Logo} style={styles.loginLogo} resizeMode="contain" />
      </View>
      
      <BackgroundElement />
      
      {/* Bottom Section - Dark Background */}
      <View style={styles.bottomSection}>
        <View style={styles.textContainer}>
          <Text style={styles.mainText}>Ask a BJJ</Text>
          <Text style={styles.mainText}>Question.</Text>
          <Text style={styles.mainText}>Get an Answer.</Text>
          <Text style={styles.mainText}>With a GIF.</Text>
        </View>
        
        <View style={styles.buttonContainer}>
          <AppleAuth />
        </View>
      </View>
    </View>
  );

  // return (
  //   <KeyboardAvoidingView style={styles.container(colors)} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
  //     {/* Render both screens but only show the active one */}
  //     <View style={[styles.screenContainer, { display: activeTab === 'ask' ? 'flex' : 'none' }]}>
  //       <AskScreen 
  //         onSave={handleSave}
  //         question={question}
  //         setQuestion={setQuestion}
  //         history={history}
  //         loading={loading}
  //         error={error}
  //         setError={setError}
  //         enlargedGifUrl={enlargedGifUrl}
  //         setEnlargedGifUrl={setEnlargedGifUrl}
  //         flatListRef={flatListRef}
  //         askAI={askAI}
  //         handleCounter={handleCounter}
  //       />
  //     </View>
      
  //     <View style={[styles.screenContainer, { display: activeTab === 'saved' ? 'flex' : 'none' }]}>
  //       <SavedTechniquesScreen savedTechniques={savedTechniques} onDelete={handleDelete} />
  //     </View>

  //     <View style={styles.tabBar(colors)}>
  //       <TouchableOpacity 
  //         style={[styles.tabButton(colors), activeTab === 'ask' ? styles.tabButtonActive(colors) : null]} 
  //         onPress={() => setActiveTab('ask')}
  //       >
  //         <Text style={[styles.tabText(colors), activeTab === 'ask' ? styles.tabTextActive(colors) : null]}>Ask AI</Text>
  //       </TouchableOpacity>
  //       <TouchableOpacity
  //         style={[styles.tabButton(colors), activeTab === 'saved' ? styles.tabButtonActive(colors) : null]}
  //         onPress={() => setActiveTab('saved')}
  //       >
  //         <Text style={[styles.tabText(colors), activeTab === 'saved' ? styles.tabTextActive(colors) : null]}>My Saved Techniques</Text>
  //       </TouchableOpacity>
  //     </View>
  //   </KeyboardAvoidingView>
  // );
}

const styles = StyleSheet.create({
  container: (colors) => ({
    flex: 1,
    backgroundColor: colors.background,
  }),
  loginContainer: {
    flex: 1,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLogo: {
    width: 200,
    height: 200,
    marginBottom: 30,
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 50,
    paddingBottom: 50,
  },
  textContainer: {
    paddingLeft: 20,
  },
  mainText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    lineHeight: 40,
    marginBottom: 8,
  },
  buttonContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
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
  savedTechniqueBubble: (spacing) => ({
    padding: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: 10,
    width: '100%', // Full width instead of maxWidth: '85%'
  }),
  backgroundElement: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    zIndex: -1,
  }
});

