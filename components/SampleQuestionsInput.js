import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text } from 'react-native';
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

export default function SampleQuestionsInput({
  question,
  setQuestion,
  onAskAI,
  loading = false,
  disabled = false
}) {
  const colors = useThemeColors();
  const inputRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [justSelected, setJustSelected] = useState(false);

  // Only show suggestions when input is focused and there's text
  const handleInputFocus = () => {
    // Do not show suggestions while loading or disabled
    if (loading || disabled) {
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
    
    // Don't show suggestions if we just selected one
    if (justSelected) {
      setJustSelected(false);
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

  return (
    <View style={styles.container(colors)}>
      <View style={styles.inputContainer}>
        {/* DROPDOWN ABOVE INPUT */}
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
        
        <TextInput
          ref={inputRef}
          style={styles.input(colors)}
          placeholder="Ask a BJJ question..."
          placeholderTextColor={colors.secondaryText}
          value={question}
          onChangeText={handleTextChange}
          onFocus={handleInputFocus}
          onBlur={() => setShowSuggestions(false)}
          multiline
          maxLength={500}
          testID="question-input"
        />
      </View>
      
      <TouchableOpacity
        style={[
          styles.askButton(colors),
          (!question.trim() || loading) && styles.askButtonDisabled(colors)
        ]}
        onPress={handleAskAIClick}
        disabled={!question.trim() || loading || disabled}
        testID="ask-button"
      >
        {/* <FontAwesome 
          name={loading ? "spinner" : "send"} 
          size={16} 
          color={colors.background} 
          style={styles.buttonIcon}
        /> */}
        <Text style={styles.askButtonText(colors)}>
          {loading ? 'Asking...' : 'Ask AI'}
        </Text>
      </TouchableOpacity>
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
  }),
  
  inputContainer: {
    position: 'relative',
  },

  backdrop: {
    position: 'absolute',
    top: -1000,
    left: -1000,
    right: -1000,
    bottom: 60,
    zIndex: 1,
  },
  
  input: (colors) => ({
    width: '100%',
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: SPACING.sm,
    backgroundColor: colors.card,
    color: colors.text,
    minHeight: 50,
    maxHeight: 120,
  }),
  
  suggestionsContainer: (colors) => ({
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    position: 'relative',
    zIndex: 2,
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
  
  askButton: (colors) => ({
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 10,
    width: '100%',
  }),
  
  askButtonDisabled: (colors) => ({
    backgroundColor: colors.muted,
  }),
  
  buttonIcon: {
    marginRight: SPACING.sm,
  },
  
  askButtonText: (colors) => ({
    color: colors.background,
    fontWeight: 'bold',
    fontSize: 16,
  }),
});