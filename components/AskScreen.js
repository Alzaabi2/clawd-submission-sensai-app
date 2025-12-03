// components/AskScreen.js
import React, { useEffect, useCallback, useState } from 'react';
import { 
  Button,
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  FlatList,
  Keyboard,
  Dimensions
} from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import Markdown from 'react-native-markdown-display';
import LoadingAnimation from './LoadingAnimation';
import SampleQuestionsInput from './SampleQuestionsInput'; // ✅ RESTORE original input component
import StaticGifDisplay from './StaticGifDisplay';
import { useNavigation} from '@react-navigation/native';

const Logo = require('../assets/images/logo.png');
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const AskScreen = ({ 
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
  navigation,
  // ✅ REMOVE - AskScreen shouldn't manage menu visibility
  // isMenuVisible,
  // setIsMenuVisible,
  _navigation,
  _user,
  isPremiumUser,
  _fetchOfferings,
  _purchasePackage,
  isDevMode,
  _toggleDevMode,
  freeResponsesUsed,
  freeResponseLimit,
  simulatePremiumPurchase,
  _resetDevLimits,
  showLimitReached,
  setShowLimitReached,
  styles // ✅ RESTORE - use styles prop like original
}) => {
  console.log('AskScreen navigation:', navigation); // Should log the navigation object

  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const hasAsked = history.length > 0;
  // const navigation = useNavigation();
  
  // State for current GIF display
  const [currentGifUrl, setCurrentGifUrl] = useState(null);
  const [visibleMessageIndex, setVisibleMessageIndex] = useState(null);
  const [currentTopMatches, setCurrentTopMatches] = useState([]);
  const [currentMedia, setCurrentMedia] = useState(null);

  const renderMessage = useCallback(({ item, index }) => {
    const isCurrentGifMessage = visibleMessageIndex === index && item.gifUrl;
    const handleSavePress = () => {
      let selectedGifUrl = item.gifUrl;
      let selectedTechnique =
        item.technique ||
        item?.metadata?.Technique ||
        'Technique';

      if (isCurrentGifMessage && currentMedia?.uri) {
        selectedGifUrl =
          currentMedia.uri ||
          currentMedia?.match?.gifUrl ||
          currentMedia?.match?.metadata?.cloudinary_link ||
          item.gifUrl;
        selectedTechnique =
          currentMedia?.match?.technique ||
          currentMedia?.match?.metadata?.Technique ||
          selectedTechnique;
      } else if (!selectedGifUrl) {
        const match = Array.isArray(item.topMatches) ? item.topMatches[0] : null;
        selectedGifUrl =
          match?.gifUrl ||
          match?.metadata?.cloudinary_link ||
          currentGifUrl ||
          selectedGifUrl;
        selectedTechnique =
          match?.technique ||
          match?.metadata?.Technique ||
          selectedTechnique;
      }

      if (!selectedGifUrl) {
        return;
      }

      onSave({
        name: selectedTechnique || 'Technique',
        gifUrl: selectedGifUrl,
      });
    };
    
    return (
      <View style={[
        styles.messageBubble(spacing),
        item.type === 'user' 
          ? styles.messageBubbleUser(colors)
          : styles.messageBubbleAI(colors),
        isCurrentGifMessage && { borderWidth: 2, borderColor: colors.primary }
      ]}>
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
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.smallButton(colors, spacing)}
            onPress={handleSavePress}
          >
            <Text style={styles.smallButtonText(colors)}>
              Save
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.smallButton(colors, spacing)}
            onPress={() => handleCounter(item)}
          >
            <Text style={styles.smallButtonText(colors)}>
              Counter
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
    );
  }, [colors, spacing, onSave, handleCounter, visibleMessageIndex, currentMedia, currentGifUrl]);

  // Update current GIF based on visible message
  const updateGifForVisibleMessage = useCallback(() => {
    const pickUrlFromMatches = (matches) => {
      if (!Array.isArray(matches)) return null;
      const first = matches.find(m => (m?.gifUrl || m?.metadata?.cloudinary_link));
      return first ? (first.gifUrl || first.metadata?.cloudinary_link) : null;
    };

    if (visibleMessageIndex !== null && history[visibleMessageIndex]) {
      const msg = history[visibleMessageIndex];
      const matches = Array.isArray(msg.topMatches) ? msg.topMatches : [];
      const fallbackUrl = pickUrlFromMatches(matches);
      setCurrentGifUrl(msg.gifUrl || fallbackUrl || null);
      setCurrentTopMatches(matches);
    } else {
      // If no specific message is visible, show the latest AI response
      const latestAIResponse = [...history].reverse().find(item => item.type === 'ai');
      const matches = Array.isArray(latestAIResponse?.topMatches) ? latestAIResponse.topMatches : [];
      const fallbackUrl = pickUrlFromMatches(matches);
      setCurrentGifUrl(latestAIResponse?.gifUrl || fallbackUrl || null);
      setCurrentTopMatches(matches);
    }
  }, [visibleMessageIndex, history]);

  // Update GIF when visible message changes
  useEffect(() => {
    updateGifForVisibleMessage();
  }, [updateGifForVisibleMessage]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      // Keyboard handling
    });
    
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      // Keyboard handling
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  return (
    <View style={styles.screenWrapper(colors)}>

      <Button title="Test Nav" onPress={() => navigation.navigate('VideoUnderstanding')} />
      
      {/* Static Header - only show when user has asked questions */}
      {hasAsked && (
        <View style={styles.staticHeader(colors)}>
          <View style={styles.headerLeft}>
            {/* Hamburger menu will be positioned here by HomePage */}
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle(colors)}>
              SubmissionSens<Text style={styles.headerAiText(colors)}>AI</Text>
              {isPremiumUser && (
                <Text style={[styles.headerAiText(colors), { fontSize: 16 }]}> ✨</Text>
              )}
              {isDevMode && !isPremiumUser && (
                <Text style={{ color: colors.secondaryText, fontSize: 12 }}>
                  {' '}({freeResponsesUsed}/3)
                </Text>
              )}
            </Text>
          </View>
          <View style={styles.headerRight}>
            {/* Space for future elements */}
          </View>
        </View>
      )}

      {/* Static GIF Display at the top */}
      <StaticGifDisplay
        currentGifUrl={currentGifUrl}
        topMatches={currentTopMatches}
        isVisible={hasAsked}
        style="split"
        onGifPress={() => currentGifUrl && setEnlargedGifUrl(currentGifUrl)}
        onActiveMediaChange={(media) => {
          if (media?.uri) {
            setCurrentGifUrl(media.uri);
          } else {
            setCurrentGifUrl(null);
          }
          setCurrentMedia(media);
        }}
      />

      {/* Header - only show when no GIF is displayed */}
      {!hasAsked && (
        <View style={styles.topHeader}>
          <Image 
            source={Logo} 
            style={styles.logoImage} 
            resizeMode="contain" 
          />
          <Text style={styles.subtitle(colors)}>
            Ask a BJJ technique question. Get an answer — With a GIF.
          </Text>
          {isPremiumUser && (
            <Text style={[styles.subtitle(colors), { color: colors.primary, fontWeight: 'bold', marginTop: 8 }]}>
              ✨ Premium User
            </Text>
          )}
        </View>
      )}

      {/* Chat container with adjusted layout */}
      <View style={[
        styles.chatContainer,
        hasAsked && { 
          marginTop: screenHeight * 0.32 + 85, // Keep chat starting right below media area
          paddingTop: 0 
        }
      ]}>
        <FlatList
          ref={flatListRef}
          data={history}
          renderItem={renderMessage}
          keyExtractor={(_, index) => index.toString()}
          style={styles.chatList}
          contentContainerStyle={[
            styles.chatListContent,
            hasAsked && { paddingTop: 0 }
          ]}
          showsVerticalScrollIndicator={true}
          scrollEnabled={true}
          nestedScrollEnabled={true}
          removeClippedSubviews={false}
          onViewableItemsChanged={({ viewableItems }) => {
            // Find the most visible AI message with a GIF
            const visibleAIMessages = viewableItems
              .filter(item => item.item.type === 'ai' && item.item.gifUrl)
              .sort((a, b) => b.index - a.index); // Sort by index descending (newest first)
            
            if (visibleAIMessages.length > 0) {
              const mostVisibleMessage = visibleAIMessages[0];
              const messageIndex = history.findIndex(msg => msg === mostVisibleMessage.item);
              setVisibleMessageIndex(messageIndex);
            } else {
              // If no AI message with GIF is visible, keep current GIF
              // Don't reset to null to avoid clearing the GIF
            }
          }}
          viewabilityConfig={{
            itemVisiblePercentThreshold: 30, // Message is considered visible when 30% is shown
            minimumViewTime: 100, // Minimum time in ms before considering item visible
          }}
        />
      </View>

      {/* ✅ RESTORE original SampleQuestionsInput component */}
      <SampleQuestionsInput
        question={question}
        setQuestion={setQuestion}
        onAskAI={askAI}
        loading={loading}
        isDevMode={isDevMode}
        isPremiumUser={isPremiumUser}
        freeResponsesUsed={freeResponsesUsed}
        freeResponseLimit={freeResponseLimit}
        showLimitReached={showLimitReached}
        setShowLimitReached={setShowLimitReached}
        simulatePremiumPurchase={simulatePremiumPurchase}
      />

      {/* ✅ RESTORE original enlarged GIF modal */}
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
                top: 200,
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

      {/* ✅ REMOVE - HamburgerMenu should only be in HomePage */}
    </View>
  );
};

export default AskScreen;