import React, { useState } from 'react';
import {
  Modal,
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useThemeColors } from '../theme/Colors';
import { SampleQuestionsService } from './SampleQuestionsService';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Define spacing constants locally to avoid theme dependency issues
const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export default function SampleQuestionsModal({ 
  visible, 
  onClose, 
  onSelectQuestion, 
  onEditQuestion, 
  onTypeCustom 
}) {
  const colors = useThemeColors();
  const [sampleQuestions] = useState(() => 
    SampleQuestionsService.getRandomSampleQuestions(3)
  );

  const handleQuestionPress = (question) => {
    onSelectQuestion(question);
  };

  const handleEditPress = (question) => {
    onEditQuestion(question);
  };

  const handleCustomPress = () => {
    onTypeCustom();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay(colors)}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.sampleQuestionsContainer(colors, SPACING)}>
          <View style={styles.sampleQuestionsHeader(colors, SPACING)}>
            <Text style={styles.sampleQuestionsTitle(colors)}>Sample Questions</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeSampleQuestions(colors)}>
              <FontAwesome name="times" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.sampleQuestionsSubtitle(colors)}>
            Choose a question to get started, or type your own:
          </Text>
          
          {sampleQuestions.map((question, index) => (
            <View key={index} style={styles.sampleQuestionItemContainer}>
              <TouchableOpacity
                style={styles.sampleQuestionItem(colors, SPACING)}
                onPress={() => handleQuestionPress(question)}
              >
                <Text style={styles.sampleQuestionText(colors)}>{question}</Text>
                <FontAwesome name="chevron-right" size={16} color={colors.primary} />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.editButton(colors, SPACING)}
                onPress={() => handleEditPress(question)}
              >
                <FontAwesome name="edit" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
          
          <View style={styles.sampleQuestionsActions(colors, SPACING)}>
            <TouchableOpacity
              style={styles.customQuestionButton(colors, SPACING)}
              onPress={handleCustomPress}
            >
              <FontAwesome name="keyboard-o" size={16} color={colors.background} />
              <Text style={styles.customQuestionButtonText(colors)}>Type Your Own</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: (colors) => ({
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  }),
  
  sampleQuestionsContainer: (colors, spacing) => ({
    backgroundColor: colors.card,
    margin: spacing.lg,
    borderRadius: 12,
    padding: spacing.lg,
    maxHeight: screenHeight * 0.7,
    width: screenWidth * 0.9,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  }),
  
  sampleQuestionsHeader: (colors, spacing) => ({
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  }),
  
  sampleQuestionsTitle: (colors) => ({
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  }),
  
  closeSampleQuestions: (colors) => ({
    padding: SPACING.sm,
  }),
  
  sampleQuestionsSubtitle: (colors) => ({
    fontSize: 14,
    color: colors.secondaryText,
    marginBottom: SPACING.md,
    lineHeight: 20,
  }),
  
  sampleQuestionItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  
  sampleQuestionItem: (colors, spacing) => ({
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  }),
  
  sampleQuestionText: (colors) => ({
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginRight: SPACING.sm,
  }),
  
  editButton: (colors, spacing) => ({
    padding: spacing.sm,
    backgroundColor: colors.muted,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
  }),
  
  sampleQuestionsActions: (colors, spacing) => ({
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  }),
  
  customQuestionButton: (colors, spacing) => ({
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: 8,
  }),
  
  customQuestionButtonText: (colors) => ({
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: SPACING.sm,
  }),
});
