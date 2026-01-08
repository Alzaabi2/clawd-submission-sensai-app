import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, TextInput, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { Colors, Spacing } from '../theme/Colors'; 

const AGE_OPTIONS = [
  'Under 18',
  '18 - 34',
  '35 - 55',
  'Over 55',
];

const SCREEN_TIME_OPTIONS = [
  'No belt',
  'White belt ⬜⬛⬜⬜⬜',
  'Blue belt 🟦⬛🟦🟦🟦',
  'Purple belt 🟪⬛🟪🟪🟪',
  'Brown belt 🟫⬛🟫🟫🟫',
  'Black belt ⬛🟥⬛⬛⬛',
];

const GOAL_OPTIONS = [
  { label: 'Hobbyist', icon: '🛠️' },
  { label: 'Competitor', icon: '🏆' },
  { label: 'Instructor', icon: '🥋' },
  { label: 'Curious outsider', icon: '🤔' },
];

const OptionButton = ({ label, icon, isSelected, onPress }) => (
  <TouchableOpacity
    style={[
      styles.optionButton,
      isSelected && styles.optionButtonSelected,
    ]}
    onPress={onPress}
  >
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {icon && <Text style={styles.optionIcon}>{icon}</Text>}
      <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
        {label}
      </Text>
    </View>
  </TouchableOpacity>
);

const OnboardingScreen = ({ title, subtitle, children, onContinue, isContinueDisabled, onBack, currentStep, totalSteps, onSkip }) => (
  <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft color={theme.text} size={28} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        <View style={styles.optionsContainer}>
          {children}
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.progressContainer}>
          {Array.from({ length: totalSteps }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                currentStep === index && styles.progressDotActive,
                index > currentStep && styles.progressDotInactive
              ]}
            />
          ))}
        </View>
        <TouchableOpacity
          style={[styles.continueButton, isContinueDisabled && styles.continueButtonDisabled]}
          onPress={onContinue}
          disabled={isContinueDisabled}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  </TouchableWithoutFeedback>
);

export default function OnboardingSequence({ onComplete }) {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    age: null,
    beltLevel: null,
    goals: null,
    weight: '',
    weightUnit: 'lbs',
    flexibility: 5,
    mobility: 5,
    favoriteSubmission: '',
  });

  const totalSteps = 6;

  const updateFormData = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(prev => prev + 1);
    } else {
      // Complete onboarding
      console.log('Onboarding Data:', formData);
      if (onComplete) onComplete(formData);
    }
  };

  const handleSkip = () => {
    if (step < totalSteps - 1) {
      setStep(prev => prev + 1);
    } else {
       // Complete onboarding (skipping validation or data recording for this step implies just moving on)
       // The user said "proceeds to the next screen without recording information".
       // Since formData holds state, we don't need to "erase" it unless we want to, but effectively if they skip, 
       // whatever is currently in the form for that step (likely null/empty) remains. 
       // If it's the last step, we finish.
       console.log('Onboarding Data (Skipped last step):', formData);
       if (onComplete) onComplete(formData);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  const renderAgeScreen = () => (
    <OnboardingScreen
      title="How old are you?"
      subtitle="So we can suggest the best setup for you."
      onContinue={handleNext}
      onSkip={handleSkip}
      isContinueDisabled={!formData.age}
      currentStep={0}
      totalSteps={totalSteps}
    >
      {AGE_OPTIONS.map((option) => (
        <OptionButton
          key={option}
          label={option}
          isSelected={formData.age === option}
          onPress={() => updateFormData('age', option)}
        />
      ))}
    </OnboardingScreen>
  );

  const renderBeltLevelScreen = () => (
    <OnboardingScreen
      title="What belt are you?"
      subtitle="Or, you know... what belt do you say you are?"
      onContinue={handleNext}
      onSkip={handleSkip}
      onBack={handleBack}
      isContinueDisabled={!formData.beltLevel}
      currentStep={1}
      totalSteps={totalSteps}

    >
      {SCREEN_TIME_OPTIONS.map((option) => (
        <OptionButton
          key={option}
          label={option}
          isSelected={formData.beltLevel === option}
          onPress={() => updateFormData('beltLevel', option)}
        />
      ))}
    </OnboardingScreen>
  );

  const renderGoalsScreen = () => (
    <OnboardingScreen
      title="What describes you best?"
      onContinue={handleNext}
      onSkip={handleSkip}
      onBack={handleBack}
      isContinueDisabled={!formData.goals}
      currentStep={2}
      totalSteps={totalSteps}
    >
      {GOAL_OPTIONS.map((option) => (
        <OptionButton
          key={option.label}
          label={option.label}
          icon={option.icon}
          isSelected={formData.goals === option.label}
          onPress={() => updateFormData('goals', option.label)}
        />
      ))}
    </OnboardingScreen>
  );

  const renderWeightScreen = () => (
    <OnboardingScreen
      title="Record your weight"
      subtitle="This will help us tailor the model's responses."
      onContinue={handleNext}
      onSkip={handleSkip}
      onBack={handleBack}
      isContinueDisabled={!formData.weight}
      currentStep={3}
      totalSteps={totalSteps}
    >
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="0"
          placeholderTextColor={theme.secondaryText}
          keyboardType="numeric"
          value={formData.weight}
          onChangeText={(text) => updateFormData('weight', text)}
        />
        <View style={styles.unitToggle}>
          <TouchableOpacity
            style={[styles.unitButton, formData.weightUnit === 'lbs' && styles.unitButtonSelected]}
            onPress={() => updateFormData('weightUnit', 'lbs')}
          >
            <Text style={[styles.unitText, formData.weightUnit === 'lbs' && styles.unitTextSelected]}>lbs</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.unitButton, formData.weightUnit === 'kg' && styles.unitButtonSelected]}
            onPress={() => updateFormData('weightUnit', 'kg')}
          >
            <Text style={[styles.unitText, formData.weightUnit === 'kg' && styles.unitTextSelected]}>kg</Text>
          </TouchableOpacity>
        </View>
      </View>
    </OnboardingScreen>
  );

  const renderFlexibilityScreen = () => (
    <OnboardingScreen
      title="How do you rate your flexibility/mobility?"
      subtitle="Rate yourself from 1 (Stiff Old Man) to 10 (Rubber Guard Master)."
      onContinue={handleNext}
      onSkip={handleSkip}
      onBack={handleBack}
      isContinueDisabled={false}
      currentStep={4}
      totalSteps={totalSteps}
    >
      <View style={styles.sliderContainer}>
        <Text style={styles.sliderLabel}>Flexibility: {formData.flexibility}</Text>
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={1}
          maximumValue={10}
          step={1}
          minimumTrackTintColor={theme.primary}
          maximumTrackTintColor={theme.card}
          thumbTintColor={theme.primary}
          value={formData.flexibility}
          onValueChange={(val) => updateFormData('flexibility', val)}
        />
      </View>
      <View style={[styles.sliderContainer, { marginTop: 30 }]}>
        <Text style={styles.sliderLabel}>Mobility: {formData.mobility}</Text>
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={1}
          maximumValue={10}
          step={1}
          minimumTrackTintColor={theme.primary}
          maximumTrackTintColor={theme.card}
          thumbTintColor={theme.primary}
          value={formData.mobility}
          onValueChange={(val) => updateFormData('mobility', val)}
        />
      </View>
    </OnboardingScreen>
  );

  const renderFavoriteSubmissionScreen = () => (
    <OnboardingScreen
      title="Tell us your favorite submission!"
      subtitle="What's your go-to move?"
      onContinue={handleNext}
      onSkip={handleSkip}
      onBack={handleBack}
      isContinueDisabled={!formData.favoriteSubmission}
      currentStep={5}
      totalSteps={totalSteps}
    >
      <TextInput
        style={[styles.textInput, { textAlign: 'left', paddingHorizontal: 15, flex: 0, width: '100%' }]}
        placeholder="e.g. Triangle Choke"
        placeholderTextColor={theme.secondaryText}
        value={formData.favoriteSubmission}
        onChangeText={(text) => updateFormData('favoriteSubmission', text)}
      />
    </OnboardingScreen>
  );

  switch (step) {
    case 0:
      return renderAgeScreen();
    case 1:
      return renderBeltLevelScreen();
    case 2:
      return renderGoalsScreen();
    case 3:
      return renderWeightScreen();
    case 4:
      return renderFlexibilityScreen();
    case 5:
      return renderFavoriteSubmissionScreen();
    default:
      return null;
  }
}

const theme = Colors.dark;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 10,
    padding: 5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.secondaryText,
    textAlign: 'center',
    marginBottom: 32,
  },
  optionsContainer: {
    width: '100%',
  },
  optionButton: {
    backgroundColor: theme.card,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    backgroundColor: theme.card,
    borderColor: theme.primary,
  },
  optionText: {
    fontSize: 17,
    color: theme.text,
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  optionTextSelected: {
    color: theme.text,
    fontWeight: 'bold',
  },
  optionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  footer: {
    padding: 20,
  },
  continueButton: {
    backgroundColor: theme.primary,
    borderRadius: 30,
    paddingVertical: 18,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: theme.muted,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  skipButton: {
    marginTop: 15,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: theme.primary, // Red color
    textDecorationLine: 'underline',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.primary, // Red base color for all dots
    opacity: 0.3, // Default faded state
  },
  progressDotActive: {
    width: 24, // Elongated active dot
    opacity: 1, // Full visibility
  },
  progressDotInactive: {
    // This style is applied to future dots (index > currentStep)
    // They already have default styling (opacity 0.3), so this is redundant but kept for clarity or specific overrides if needed
    // Actually, let's keep it consistent.
    opacity: 0.3, 
  },
  // New Styles
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: 12,
    padding: 5,
  },
  textInput: {
    flex: 1,
    color: theme.text,
    fontSize: 20,
    padding: 15,
    textAlign: 'center',
    backgroundColor: theme.card,
    borderRadius: 12,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: theme.background,
    borderRadius: 8,
    padding: 4,
    marginRight: 10,
  },
  unitButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  unitButtonSelected: {
    backgroundColor: theme.primary,
  },
  unitText: {
    color: theme.textSecondary,
    fontWeight: '600',
  },
  unitTextSelected: {
    color: '#FFF',
  },
  sliderContainer: {
    width: '100%',
  },
  sliderLabel: {
    color: theme.text,
    fontSize: 16,
    marginBottom: 10,
    fontWeight: '600',
  },
});
