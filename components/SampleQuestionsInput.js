import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Keyboard } from 'react-native';
import { useThemeColors } from '../theme/Colors';
import { FontAwesome } from '@expo/vector-icons';
import { SampleQuestionsService } from './SampleQuestionsService';

// Define spacing constants locally to avoid theme dependency issues
const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const INPUT_MIN_HEIGHT = 50;

export default function SampleQuestionsInput({
  question,
  setQuestion,
  onAskAI,
  loading = false,
  disabled = false,
  placeholder = 'Ask a BJJ question...',
  showSuggestions: enableSuggestions = true, // Allow disabling suggestions (e.g., for coach mode)
}) {
  const colors = useThemeColors();
  const inputRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [justSelected, setJustSelected] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Only show suggestions when input is focused and there's text
  const handleInputFocus = () => {
    // Do not show suggestions if disabled via prop, loading, or disabled
    if (!enableSuggestions || loading || disabled) {
      setShowSuggestions(false);
      return;
    }

    if (question.trim().length > 0) {
      const allQuestions = SampleQuestionsService.getAllSampleQuestions();
      const filtered = allQuestions
        .filter(q => q.toLowerCase().includes(question.toLowerCase()))
        .slice(0, 3);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      // Show a few random suggestions on focus when empty
      const randomQuestions = SampleQuestionsService.getRandomSampleQuestions(3);
      setSuggestions(randomQuestions);
      setShowSuggestions(true);
    }
  };

  // Handle text change
  const handleTextChange = (text) => {
    setQuestion(text);
    
    // Don't show suggestions if disabled via prop or we just selected one
    if (!enableSuggestions || justSelected) {
      if (justSelected) {
        setJustSelected(false);
      }
      return;
    }
    
    if (text.trim().length > 0) {
      const allQuestions = SampleQuestionsService.getAllSampleQuestions();
      const filtered = allQuestions
        .filter(q => q.toLowerCase().includes(text.toLowerCase()))
        .slice(0, 3);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  // Handle suggestion selection
  const handleSuggestionPress = (selectedQuestion) => {
    console.log('SELECTING QUESTION:', selectedQuestion);
    setJustSelected(true); // Set flag to prevent showing suggestions
    setQuestion(selectedQuestion);
    setSuggestions([]); // Clear suggestions array
    setShowSuggestions(false);
    // Blur input to ensure suggestions hide immediately
    inputRef.current?.blur();
  };

  const handleAskAIClick = () => {
    if (question.trim()) {
      // Hide suggestions once user submits the question
      setShowSuggestions(false);
      onAskAI();
    }
  };

  // Hide suggestions when an answer is being fetched (and keep hidden after)
  useEffect(() => {
    if (loading) {
      setShowSuggestions(false);
    }
  }, [loading]);

  // Track keyboard visibility to adjust spacing
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  return (
    <View style={[styles.container(colors), { marginBottom: isKeyboardVisible ? 0 : 60 }]}>
      {/* DROPDOWN ABOVE INPUT - Absolutely positioned to not affect layout and allow overflow */}
      {showSuggestions && (
        <>
          <TouchableOpacity 
            style={styles.backdrop}
            onPress={() => setShowSuggestions(false)}
            activeOpacity={1}
          />
          <View style={styles.suggestionsContainer(colors)}>
            {suggestions.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionItem(colors)}
                onPress={() => handleSuggestionPress(item)}
                activeOpacity={0.7}
              >
                <FontAwesome name="lightbulb-o" size={14} color={colors.primary} />
                <Text style={styles.suggestionText(colors)}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
      <View style={styles.inputContainer}>
        <TextInput
          ref={inputRef}
          style={styles.input(colors)}
          placeholder={placeholder}
          placeholderTextColor={colors.secondaryText}
          value={question}
          onChangeText={handleTextChange}
          onFocus={handleInputFocus}
          onBlur={() => setShowSuggestions(false)}
          multiline
          maxLength={500}
          testID="question-input"
        />
        <TouchableOpacity
          style={[
            styles.sendButton(colors),
            (!question.trim() || loading) && styles.sendButtonDisabled(colors)
          ]}
          onPress={handleAskAIClick}
          disabled={!question.trim() || loading || disabled}
          testID="ask-button"
        >
          <FontAwesome 
            name={loading ? "spinner" : "send"} 
            size={18} 
            color={colors.background} 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: (colors) => ({
    padding: SPACING.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderColor: colors.border,
    marginBottom: 60,
    position: 'relative', // Positioning context for absolute suggestions
  }),
  
  inputContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'flex-end',
  },

  backdrop: {
    position: 'absolute',
    top: -1000,
    left: -1000,
    right: -1000,
    bottom: 0,
    zIndex: 9998, // Just below suggestions
  },
  
  input: (colors) => ({
    flex: 1,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: colors.card,
    color: colors.text,
    minHeight: INPUT_MIN_HEIGHT,
    maxHeight: 120,
    marginRight: SPACING.sm,
  }),
  
  suggestionsContainer: (colors) => ({
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    position: 'absolute',
    // Position strictly above input field:
    // input (50px minHeight)
    // + gap (24px for clear separation)
    // = ~74px from bottom
    bottom: 74,
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 9999, // High zIndex to appear above GIF panel and other elements
    maxHeight: 200, // Limit height so it doesn't overflow too much
    overflow: 'hidden', // Ensure content doesn't overflow
  }),
  
  suggestionItem: (colors) => ({
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  }),
  
  suggestionText: (colors) => ({
    flex: 1,
    fontSize: 14,
    color: colors.text,
    marginLeft: SPACING.sm,
  }),
  
  sendButton: (colors) => ({
    backgroundColor: colors.primary,
    width: INPUT_MIN_HEIGHT,
    height: INPUT_MIN_HEIGHT + 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  }),
  
  sendButtonDisabled: (colors) => ({
    backgroundColor: colors.muted,
  }),
});