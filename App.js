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
  StyleSheet 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Logo from './assets/images/logo.png';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorToast from './components/ErrorToast';

const TAB_HEIGHT = 60;

// Theme object
const theme = {
  colors: {
    primary: '#007AFF',
    background: '#FFFFFF',
    card: '#F2F2F7',
    text: '#000000',
    secondaryText: '#8E8E93',
    border: '#C6C6C8',
    muted: '#E5E5EA',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
};

function AskScreen({ onSave }) {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [enlargedGifIndex, setEnlargedGifIndex] = useState(null);

  const flatListRef = useRef(null);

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
    <View style={[styles.messageBubble, item.type === 'user' ? styles.messageBubbleUser : styles.messageBubbleAI]}>
      <Text style={[styles.messageText, item.type === 'user' ? { color: '#fff' } : styles.messageTextAI]}>{item.text}</Text>
      {item.gifUrl && (
        <>
          <TouchableOpacity
            onPress={() =>
              setEnlargedGifIndex(enlargedGifIndex === index ? null : index)
            }
          >
            <Image
              source={{ uri: item.gifUrl }}
              style={[styles.gif, enlargedGifIndex === index ? styles.gifEnlarged : null]}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.smallButton}
              onPress={() =>
                onSave({ name: item.technique, gifUrl: item.gifUrl })
              }
            >
              <Text style={styles.smallButtonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallButton} onPress={() => handleCounter(item)}>
              <Text style={styles.smallButtonText}>Counter</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );

  const hasAsked = history.length > 0;

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.topHeader}>
        {!hasAsked ? (
          <>
            <Image source={Logo} style={styles.logoImage} resizeMode="contain" />
            <Text style={styles.subtitle}>
              Ask a BJJ technique question. Get an answer — With a GIF.
            </Text>
          </>
        ) : (
          <Text style={styles.title}>
            SubmissionSens<Text style={styles.aiText}>AI</Text>
          </Text>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={history}
        renderItem={renderMessage}
        keyExtractor={(_, index) => index.toString()}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.md,
          paddingBottom: 140,
        }}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.styledInput}
          placeholder="Ask a BJJ technique question here..."
          value={question}
          onChangeText={setQuestion}
        />
        <TouchableOpacity style={styles.button} onPress={askAI} disabled={loading}>
          <Text style={styles.buttonText}>
            {loading ? 'SensAI is thinking...' : 'Ask SubmissionSensAI'}
          </Text>
        </TouchableOpacity>
      </View>

      <LoadingSpinner visible={loading} />
      <ErrorToast message={error} onDismiss={() => setError(null)} />
    </View>
  );
}

function SavedTechniquesScreen({ savedTechniques }) {
  return (
    <View style={styles.screenWrapper}>
      <View style={styles.topHeader}>
        <Text style={styles.title}>My Saved Techniques</Text>
      </View>
      {savedTechniques.length === 0 ? (
        <Text style={styles.emptyText}>No techniques saved yet.</Text>
      ) : (
        <FlatList
          data={savedTechniques}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={[styles.messageBubble, styles.messageBubbleAI]}>
              <Text style={styles.messageTextAI}>{item.name}</Text>
              <Image source={{ uri: item.gifUrl }} style={styles.gif} resizeMode="contain" />
            </View>
          )}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('ask');
  const [savedTechniques, setSavedTechniques] = useState([]);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const stored = await AsyncStorage.getItem('savedTechniques');
        if (stored) setSavedTechniques(JSON.parse(stored));
      } catch (err) {
        console.error('Failed to load saved techniques', err);
      }
    };
    loadSaved();
  }, []);

  const handleSave = async (tech) => {
    try {
      const exists = savedTechniques.some((t) => t.name === tech.name);
      if (exists) return;
      const updated = [...savedTechniques, tech];
      setSavedTechniques(updated);
      await AsyncStorage.setItem('savedTechniques', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save technique', err);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {activeTab === 'ask' ? (
        <AskScreen onSave={handleSave} />
      ) : (
        <SavedTechniquesScreen savedTechniques={savedTechniques} />
      )}

      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tabButton, activeTab === 'ask' ? styles.tabButtonActive : null]} onPress={() => setActiveTab('ask')}>
          <Text style={[styles.tabText, activeTab === 'ask' ? styles.tabTextActive : null]}>Ask AI</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'saved' ? styles.tabButtonActive : null]}
          onPress={() => setActiveTab('saved')}
        >
          <Text style={[styles.tabText, activeTab === 'saved' ? styles.tabTextActive : null]}>My Saved Techniques</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screenWrapper: {
    flex: 1,
  },
  topHeader: {
    paddingTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 160,
    height: 160,
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  aiText: {
    color: theme.colors.primary,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.secondaryText,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 12,
    padding: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    alignSelf: 'flex-end',
  },
  messageBubbleUser: {
    backgroundColor: theme.colors.primary,
  },
  messageBubbleAI: {
    backgroundColor: theme.colors.card,
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
    color: '#fff',
  },
  messageTextAI: {
    color: theme.colors.text,
  },
  gif: {
    width: 375,
    height: 225,
    marginTop: theme.spacing.sm,
    borderRadius: 10,
  },
  gifEnlarged: {
    width: 562.5,
    height: 337.5,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: theme.spacing.xs,
  },
  smallButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: 8,
    marginRight: theme.spacing.sm,
  },
  smallButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  inputContainer: {
    position: 'absolute',
    bottom: TAB_HEIGHT,
    left: 0,
    right: 0,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
  },
  styledInput: {
    width: '100%',
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.muted,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: theme.spacing.sm,
  },
  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: TAB_HEIGHT,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.card,
  },
  tabText: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  tabTextActive: {
    color: theme.colors.primary,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: theme.spacing.lg,
    color: theme.colors.secondaryText,
  },
});

