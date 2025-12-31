import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
  Keyboard,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';
import StaticGifDisplay from './StaticGifDisplay';
import SampleQuestionsInput from './SampleQuestionsInput';
import LoadingAnimation from './LoadingAnimation';

const Logo = require('../assets/images/logo.png');
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ScoutCoachScreen = ({
  question,
  setQuestion,
  history,
  setHistory: _setHistory,
  loading,
  setLoading: _setLoading,
  error,
  setError,
  flatListRef,
  enlargedGifUrl,
  setEnlargedGifUrl,
  onSave,
  handleCounter,
  askScoutCoach,
  styles,
}) => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const hasAsked = history.length > 0;

  const [currentGifUrl, setCurrentGifUrl] = useState(null);
  const [visibleMessageIndex, setVisibleMessageIndex] = useState(null);
  const [currentTopMatches, setCurrentTopMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);

  const pickUrlFromMatches = useCallback((matches) => {
    if (!Array.isArray(matches)) return null;
    const first = matches.find((m) => (m?.gifUrl || m?.metadata?.cloudinary_link));
    return first ? (first.gifUrl || first.metadata?.cloudinary_link) : null;
  }, []);

  const updateGifForVisibleMessage = useCallback(() => {
    if (selectedMatch?.match) {
      const match = selectedMatch.match;
      const gif =
        match.gifUrl ||
        match.metadata?.cloudinary_link ||
        match.metadata?.gifUrl ||
        null;
      setCurrentGifUrl(gif);
      setCurrentTopMatches(selectedMatch.matches || []);
      return;
    }

    if (visibleMessageIndex !== null && history[visibleMessageIndex]) {
      const msg = history[visibleMessageIndex];

      if (msg.isClarifying) {
        setCurrentGifUrl(null);
        setCurrentTopMatches([]);
        return;
      }

      const matches = Array.isArray(msg.topMatches) ? msg.topMatches : [];
      const fallbackUrl = pickUrlFromMatches(matches);
      setCurrentGifUrl(msg.gifUrl || fallbackUrl || null);
      setCurrentTopMatches(matches);
      return;
    }

    const latestAIResponse = [...history]
      .reverse()
      .find((item) => item.type === 'ai' && !item.isClarifying);

    if (!latestAIResponse) {
      setCurrentGifUrl(null);
      setCurrentTopMatches([]);
      return;
    }

    const matches = Array.isArray(latestAIResponse?.topMatches)
      ? latestAIResponse.topMatches
      : [];
    const fallbackUrl = pickUrlFromMatches(matches);
    setCurrentGifUrl(latestAIResponse?.gifUrl || fallbackUrl || null);
    setCurrentTopMatches(matches);
  }, [history, pickUrlFromMatches, selectedMatch, visibleMessageIndex]);

  useEffect(() => {
    updateGifForVisibleMessage();
  }, [updateGifForVisibleMessage]);

  useEffect(() => {
    if (!history.length) {
      setSelectedMatch(null);
    }
  }, [history.length]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {});
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {});

    return () => {
      showSub?.remove();
      hideSub?.remove();
    };
  }, []);

  const handleTopMatchSelect = useCallback(
    (match, matches, messageIndex) => {
      const gif =
        match.gifUrl ||
        match.metadata?.cloudinary_link ||
        match.metadata?.gifUrl ||
        null;
      setSelectedMatch({
        match,
        matches,
        messageIndex,
      });
      setCurrentGifUrl(gif);
      setCurrentTopMatches(matches || []);
      if (gif) {
        setEnlargedGifUrl(null);
      }
    },
    [setEnlargedGifUrl],
  );

  const renderScoutMessage = useCallback(
    ({ item, index }) => {
      const isCurrentGifMessage = visibleMessageIndex === index && item.gifUrl;
      const isScoutClarifying = item.isScoutMode && item.isClarifying;
      const isFinalAnswer = !item.isClarifying && item.type === 'ai';

      return (
        <View
          style={[
            styles.messageBubble(spacing),
            item.type === 'user'
              ? styles.messageBubbleUser(colors)
              : styles.messageBubbleAI(colors),
            isCurrentGifMessage && { borderWidth: 2, borderColor: colors.primary },
          ]}
        >
          {item.type === 'user' ? (
            <Text style={[styles.messageText, { color: colors.background }]}>{item.text}</Text>
          ) : (
            <>
              {/* Show answer in Markdown (for both coaching questions and final answers) */}
              {item.text && item.text.trim() && (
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

              {/* For coaching questions, show the question prominently in styled container below the answer */}
              {isScoutClarifying && item.coachingQuestion && (
                <View style={styles.scoutQuestionContainer(colors, spacing)}>
                  <View style={styles.scoutQuestionPrompt(colors, spacing)}>
                    <Text style={styles.scoutQuestionIcon}>💭</Text>
                    <Text style={styles.scoutQuestionText(colors)}>{item.coachingQuestion}</Text>
                  </View>
                  {item.principle && (
                    <Text style={styles.principleTag(colors)}>Principle: {item.principle}</Text>
                  )}
                </View>
              )}
              
              {/* If there's no coachingQuestion, we only display the answer above */}

              {isFinalAnswer && Array.isArray(item.topMatches) && item.topMatches.length > 0 && (
                <View style={styles.matchOptionsContainer(spacing)}>
                  <Text style={styles.matchOptionsTitle(colors)}>
                    Choose what resonates. I’ll load the visual for you.
                  </Text>
                  {item.topMatches.map((match, matchIndex) => {
                    const matchId =
                      match.id ||
                      match.techniqueId ||
                      match.metadata?.Technique ||
                      `${index}-${matchIndex}`;
                    const isSelected =
                      selectedMatch?.match === match &&
                      selectedMatch?.messageIndex === index;
                    const title =
                      match.title ||
                      match.metadata?.Technique ||
                      match.technique ||
                      `Option ${matchIndex + 1}`;
                    const summary =
                      match.summary ||
                      match.context ||
                      match.metadata?.Description ||
                      match.metadata?.Summary;

                    return (
                      <TouchableOpacity
                        key={matchId}
                        style={styles.matchOptionButton(colors, spacing, isSelected)}
                        onPress={() => handleTopMatchSelect(match, item.topMatches, index)}
                        activeOpacity={0.85}
                      >
                        <View style={styles.matchOptionHeader}>
                          <Text style={styles.matchOptionTitle(colors)}>{title}</Text>
                          {isSelected && (
                            <Text style={styles.matchOptionSelected(colors)}>Selected</Text>
                          )}
                        </View>
                        {summary && (
                          <Text style={styles.matchOptionSummary(colors)}>{summary}</Text>
                        )}
                        <View style={styles.matchOptionActions}>
                          {match.followUpPrompt && (
                            <TouchableOpacity
                              style={styles.matchOptionActionButton(colors, spacing)}
                              onPress={() => setQuestion(match.followUpPrompt)}
                            >
                              <Text style={styles.matchOptionActionText(colors)}>
                                Ask Scout About This
                              </Text>
                            </TouchableOpacity>
                          )}
                          <View style={styles.matchOptionActionRow}>
                            <TouchableOpacity
                              style={styles.matchOptionMiniButton(colors, spacing)}
                              onPress={() =>
                                onSave({
                                  name: title,
                                  gifUrl:
                                    match.gifUrl ||
                                    match.metadata?.cloudinary_link ||
                                    null,
                                  metadata: match.metadata,
                                })
                              }
                            >
                              <Text style={styles.matchOptionMiniText(colors)}>Save</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[
                                styles.matchOptionMiniButton(colors, spacing),
                                { marginRight: 0 },
                              ]}
                              onPress={() =>
                                handleCounter({
                                  ...match,
                                  technique: title,
                                  gifUrl:
                                    match.gifUrl ||
                                    match.metadata?.cloudinary_link ||
                                    null,
                                })
                              }
                            >
                              <Text style={styles.matchOptionMiniText(colors)}>Counter</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </>
          )}

          {item.gifUrl && !item.isClarifying && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.smallButton(colors, spacing)}
                onPress={() => onSave({ name: item.technique, gifUrl: item.gifUrl })}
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
          )}
        </View>
      );
    },
    [colors, handleCounter, handleTopMatchSelect, onSave, setQuestion, spacing, styles, visibleMessageIndex, selectedMatch],
  );

  return (
    <View style={styles.screenWrapper(colors)}>
      {hasAsked && (
        <View style={styles.scoutHeader(colors)}>
          <Text style={styles.scoutHeaderTitle(colors)}>
            Coach SensAI
          </Text>
        </View>
      )}

      {/* Only show GIF display when there's a GIF to display */}
      {currentGifUrl && (
        <StaticGifDisplay
          currentGifUrl={currentGifUrl}
          topMatches={currentTopMatches}
          isVisible={hasAsked}
          style="split"
          onGifPress={() => currentGifUrl && setEnlargedGifUrl(currentGifUrl)}
        />
      )}

      {!hasAsked && (
        <View style={styles.topHeader}>
          <Image source={Logo} style={styles.logoImage} resizeMode="contain" />
          <Text style={styles.subtitle(colors)}>
            Explore principles with Coach SensAI. Reflect, respond, and learn.
          </Text>
        </View>
      )}

      <View
        style={[
          styles.chatContainer,
          hasAsked && currentGifUrl && {
            marginTop: screenHeight * 0.32 + 85,
            paddingTop: 0,
          },
          hasAsked && !currentGifUrl && {
            marginTop: 120, // Header clearance when no GIF
            paddingTop: 0,
          },
        ]}
      >
        <FlatList
          ref={flatListRef}
          data={history}
          renderItem={renderScoutMessage}
          keyExtractor={(_, index) => index.toString()}
          style={styles.chatList}
          contentContainerStyle={[
            styles.chatListContent,
            hasAsked && { paddingTop: 0 },
          ]}
          showsVerticalScrollIndicator
          onViewableItemsChanged={({ viewableItems }) => {
            const visibleAIMessages = viewableItems
              .filter((item) => item.item.type === 'ai' && item.item.gifUrl && !item.item.isClarifying)
              .sort((a, b) => b.index - a.index);

            if (visibleAIMessages.length > 0) {
              const mostVisibleMessage = visibleAIMessages[0];
              const messageIndex = history.findIndex((msg) => msg === mostVisibleMessage.item);
              setVisibleMessageIndex(messageIndex);
            }
          }}
          viewabilityConfig={{
            itemVisiblePercentThreshold: 30,
            minimumViewTime: 100,
          }}
        />
      </View>

      <SampleQuestionsInput
        question={question}
        setQuestion={setQuestion}
        onAskAI={askScoutCoach}
        loading={loading}
        placeholder="Describe the moment."
        showSuggestions={false}
      />

      {enlargedGifUrl && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9998,
          }}
        >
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
          <View
            style={{
              position: 'relative',
              maxWidth: screenWidth * 0.9,
              maxHeight: screenHeight * 0.8,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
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
        <View
          style={{
            position: 'absolute',
            top: 100,
            left: 20,
            right: 20,
            backgroundColor: 'red',
            padding: 10,
            zIndex: 9999,
          }}
        >
          <Text style={{ color: 'white' }}>{error}</Text>
          <TouchableOpacity
            onPress={() => setError(null)}
            style={{ position: 'absolute', right: 10, top: 10 }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>×</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ScoutCoachScreen;

