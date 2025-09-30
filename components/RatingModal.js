import React, { useState } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const RatingModal = ({ visible, onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState(''); 
  
  const colors = useThemeColors();
  const spacing = useThemeSpacing();

  const handleSubmit = () => {
    onSubmit(rating);
    setRating(0); // Reset rating
    setFeedback('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View style={styles.modalPositioner}>
          <View style={styles.modalContent(colors, spacing)}>
            {/* Close button */}
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={onClose}
            >
              <Text style={styles.closeButtonText(colors)}>✕</Text>
            </TouchableOpacity>
            
            <ScrollView 
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              horizontal={false}
              showsHorizontalScrollIndicator={false}
            >
              <Text style={styles.title(colors)}>How have the responses been?</Text>
              <Text style={styles.subtitle(colors)}>
                Please rate the quality of the last 2 responses
              </Text>
              
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <Text style={styles.star(colors, star <= rating)}>
                      ★
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                style={styles.feedbackInput(colors, spacing)}
                placeholder="Any additional feedback? (optional)"
                placeholderTextColor={colors.secondaryText}
                value={feedback}
                onChangeText={setFeedback}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
              
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.button(colors, spacing, 'skip')}
                  onPress={onClose}
                >
                  <Text style={styles.buttonText(colors, 'skip')}>Skip</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.button(colors, spacing, 'submit')}
                  onPress={handleSubmit}
                  disabled={rating === 0}
                >
                  <Text style={styles.buttonText(colors, 'submit')}>Submit</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalPositioner: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 0.5,
  },
  modalContent: (colors, spacing) => ({
    width: screenWidth * 0.85,
    // maxHeight: screenHeight * 0.7,
    backgroundColor: colors.background,
    borderRadius: spacing.md,
    paddingTop: spacing.md, // Add padding just at the top
    paddingHorizontal: spacing.md,
    paddingBottom: 1, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    position: 'relative', // Fixed typo from 'realative'
  }),
  scrollContent: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 15,
    // flexGrow: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeButtonText: (colors) => ({
    color: colors.secondaryText,
    fontSize: 18,
    fontWeight: 'bold',
  }),
  title: (colors) => ({
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 10,
  }),
  subtitle: (colors) => ({
    fontSize: 16,
    color: colors.secondaryText,
    marginBottom: 24,
    textAlign: 'center',
  }),
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 16,
  },
  starButton: {
    padding: 8,
  },
  star: (colors, selected) => ({
    fontSize: 40,
    color: selected ? '#FFD700' : colors.muted,
    marginHorizontal: 4,
  }),
  feedbackInput: (colors, spacing) => ({
    width: 275,
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: spacing.sm,
    padding: 5,
    marginTop: 16,
    marginBottom: 1,
    color: colors.text,
    textAlignVertical: 'top',
    minHeight: 80,
  }),
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '95%',
    marginTop: 24,
  },
  button: (colors, spacing, type) => ({
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: type === 'submit' ? colors.primary : 'transparent',
    borderRadius: spacing.sm,
    minWidth: 100,
    alignItems: 'center',
  }),
  buttonText: (colors, type) => ({
    color: type === 'submit' ? '#FFF' : colors.secondaryText,
    fontSize: 16,
    fontWeight: '600',
  }),
});

export default RatingModal;