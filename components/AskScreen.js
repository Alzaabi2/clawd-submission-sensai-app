// components/AskScreen.js
import React, { useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  FlatList,
  Keyboard,
  Dimensions,
  Pressable
} from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import Markdown from 'react-native-markdown-display';
import LoadingAnimation from './LoadingAnimation';
import SampleQuestionsInput from './SampleQuestionsInput'; // ✅ RESTORE original input component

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
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const hasAsked = history.length > 0;

  const renderMessage = useCallback(({ item, _index }) => (
    <View style={[
      styles.messageBubble(spacing),
      item.type === 'user' 
        ? styles.messageBubbleUser(colors)
        : styles.messageBubbleAI(colors)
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
        <View style={{ marginTop: 16 }}>
          <TouchableOpacity onPress={() => setEnlargedGifUrl(item.gifUrl)}>
            <Image
              source={{ uri: item.gifUrl }}
              style={styles.gif(spacing)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.smallButton(colors, spacing)}
              onPress={() => onSave({ name: item.technique, gifUrl: item.gifUrl })}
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
        </View>
      )}
    </View>
  ), [colors, spacing, setEnlargedGifUrl, onSave, handleCounter]);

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
      {/* ✅ RESTORE original header structure */}
      <View style={styles.topHeader}>
        {!hasAsked ? (
          <>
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
          </>
        ) : (
          <Text style={styles.title(colors)}>
            SubmissionSens<Text style={styles.aiText(colors)}>AI</Text>
            {isPremiumUser && (
              <Text style={[styles.aiText(colors), { fontSize: 16 }]}> ✨</Text>
            )}
            {isDevMode && !isPremiumUser && (
              <Text style={{ color: colors.secondaryText, fontSize: 12 }}>
                {' '}({freeResponsesUsed}/3)
              </Text>
            )}
          </Text>
        )}
      </View>

      {/* ✅ RESTORE original chat container */}
      <View style={styles.chatContainer}>
        <FlatList
          ref={flatListRef}
          data={history}
          renderItem={renderMessage}
          keyExtractor={(_, index) => index.toString()}
          style={styles.chatList}
          contentContainerStyle={styles.chatListContent}
          showsVerticalScrollIndicator={true}
          scrollEnabled={true}
          nestedScrollEnabled={true}
          removeClippedSubviews={false}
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