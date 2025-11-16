// components/JournalingScreen.js - Complete rewrite with tabs and storage
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, AppState, ScrollView, FlatList } from 'react-native';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Markdown from 'react-native-markdown-display';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';

import { tabBarStyles } from './HomePage';

const JournalingScreen = () => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  
  // Recording state
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [summary, setSummary] = useState('');
  
  // Tab and storage state
  const [activeTab, setActiveTab] = useState('record'); // 'record' or 'logs'
  const [journalEntries, setJournalEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize component
  useEffect(() => {
    setupAudioSession();
    loadJournalEntries();
    
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription?.remove();
      if (recording) {
        recording.stopAndUnloadAsync();
      }
    };
  }, []);

  // Storage functions
  const saveJournalEntry = async (transcription, summary) => {
    try {
      const entry = {
        id: Date.now().toString(),
        transcription,
        summary,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
      };

      const existingEntries = await AsyncStorage.getItem('journalEntries');
      const entries = existingEntries ? JSON.parse(existingEntries) : [];
      
      entries.unshift(entry); // Add new entry at the beginning
      
      await AsyncStorage.setItem('journalEntries', JSON.stringify(entries));
      setJournalEntries(entries);
      
      console.log('✅ Journal entry saved:', entry.id);
      return entry;
    } catch (error) {
      console.error('❌ Failed to save journal entry:', error);
      throw error;
    }
  };

  const loadJournalEntries = async () => {
    try {
      setIsLoading(true);
      const stored = await AsyncStorage.getItem('journalEntries');
      const entries = stored ? JSON.parse(stored) : [];
      setJournalEntries(entries);
      console.log('📚 Loaded', entries.length, 'journal entries');
    } catch (error) {
      console.error('❌ Failed to load journal entries:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteJournalEntry = async (entryId) => {
    try {
      const updatedEntries = journalEntries.filter(entry => entry.id !== entryId);
      await AsyncStorage.setItem('journalEntries', JSON.stringify(updatedEntries));
      setJournalEntries(updatedEntries);
      console.log('🗑️ Deleted journal entry:', entryId);
    } catch (error) {
      console.error('❌ Failed to delete journal entry:', error);
    }
  };

  // Audio functions (keeping existing ones)
  const setupAudioSession = async () => {
    try {
      console.log('🔧 Setting up audio session...');
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant microphone permission to use voice recording.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
      
      console.log('✅ Audio session configured');
    } catch (error) {
      console.error('❌ Failed to setup audio session:', error);
    }
  };

  const handleAppStateChange = (nextAppState) => {
    if (nextAppState === 'background' && isRecording) {
      stopRecording();
    } else if (nextAppState === 'active') {
      setupAudioSession();
    }
  };

  const startRecording = async () => {
    try {
      if (AppState.currentState !== 'active') {
        Alert.alert('App in background', 'Please bring the app to foreground to start recording.');
        return;
      }

      console.log('🎤 Starting recording...');
      await setupAudioSession();

      const { recording } = await Audio.Recording.createAsync({
        android: {
          extension: '.wav',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_DEFAULT,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_DEFAULT,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_LINEARPCM,
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
      });

      setRecording(recording);
      setIsRecording(true);
      console.log('✅ Recording started');
    } catch (err) {
      console.error('❌ Failed to start recording:', err);
      Alert.alert('Recording Error', 'Failed to start recording.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    
    try {
      console.log('🛑 Stopping recording...');
      setIsRecording(false);
      
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log('📁 Recording saved to:', uri);
      
      await transcribeAudio(uri);
      setRecording(null);
    } catch (error) {
      console.error('❌ Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  const transcribeAudio = async (audioUri) => {
    try {
      setIsTranscribing(true);
      console.log('🔄 === STARTING TRANSCRIPTION ===');

      const fileInfo = await FileSystem.getInfoAsync(audioUri);
      if (!fileInfo.exists) {
        throw new Error('Audio file does not exist');
      }

      const formData = new FormData();
      formData.append('audio', {
        uri: audioUri,
        type: 'audio/wav',
        name: 'recording.wav',
      });

      const response = await fetch('https://subsensai-api.onrender.com/transcribe', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      
      if (result.transcription) {
        console.log('✅ Transcription completed');
        setTranscription(result.transcription);
        setSummary(result.summary || '');
      } else {
        throw new Error(result.error || 'No transcription received');
      }
    } catch (error) {
      console.error('❌ Transcription failed:', error);
      Alert.alert('Transcription Error', `Failed to transcribe audio: ${error.message}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleMicrophonePress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleSaveEntry = async () => {
    try {
      if (!transcription || !summary) {
        Alert.alert('Error', 'No content to save');
        return;
      }

      await saveJournalEntry(transcription, summary);
      Alert.alert('Success', 'Journal entry saved!', [
        {
          text: 'View Logs',
          onPress: () => setActiveTab('logs')
        },
        {
          text: 'New Recording',
          onPress: () => {
            setSummary('');
            setTranscription('');
          }
        }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save journal entry');
    }
  };

  const renderJournalEntry = ({ item }) => (
    <View style={{
      backgroundColor: colors.cardBackground || '#f8f9fa',
      marginHorizontal: spacing.md,
      marginVertical: spacing.sm,
      padding: spacing.lg,
      borderRadius: 12,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    }}>
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
      }}>
        <Text style={{
          fontSize: 16,
          fontWeight: 'bold',
          color: colors.text,
        }}>
          📋 {item.date}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{
            fontSize: 12,
            color: colors.secondaryText,
            marginRight: 10,
          }}>
            {item.time}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                'Delete Entry',
                'Are you sure you want to delete this journal entry?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => deleteJournalEntry(item.id) }
                ]
              );
            }}
          >
            <Text style={{ fontSize: 16, color: '#ff4444' }}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <Markdown style={{
        body: { color: colors.text, fontSize: 14 },
        paragraph: { marginVertical: 2 },
        strong: { fontWeight: 'bold', color: colors.primary },
        heading1: { fontSize: 16, fontWeight: 'bold', marginVertical: 4 },
        heading2: { fontSize: 15, fontWeight: 'bold', marginVertical: 3 },
      }}>
        {item.summary}
      </Markdown>
    </View>
  );

  const RecordTab = () => (
    <ScrollView style={{ flex: 1 }}>
      <View style={{
        flex: 1,
        justifyContent: summary ? 'flex-start' : 'center',
        alignItems: 'center',
        padding: spacing.lg,
        minHeight: 600,
        paddingTop: summary ? 80 : spacing.lg,
      }}>
        
        {/* Header - Hide when summary exists */}
        {!summary && (
          <>
            <Text style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 30,
              textAlign: 'center'
            }}>
              BJJ Journaling
            </Text>
            
            <Text style={{
              fontSize: 16,
              color: colors.secondaryText,
              marginBottom: 40,
              textAlign: 'center'
            }}>
              Record your training sessions and thoughts
            </Text>
          </>
        )}

        {/* Microphone Button - Hide when summary exists */}
        {!summary && (
          <>
            <TouchableOpacity
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: isRecording ? '#ff4444' : colors.primary,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 8,
                transform: [{ scale: isRecording ? 1.1 : 1 }],
                marginBottom: 20,
              }}
              onPress={handleMicrophonePress}
              disabled={isTranscribing}
            >
              <Text style={{ fontSize: 50 }}>
                {isTranscribing ? '⏳' : isRecording ? '🛑' : '🎤'}
              </Text>
            </TouchableOpacity>
            
            <Text style={{
              fontSize: 14,
              color: colors.secondaryText,
              marginBottom: 30,
              textAlign: 'center'
            }}>
              {isTranscribing ? 'Transcribing and analyzing...' : 
               isRecording ? 'Recording... Tap to stop' : 
               'Tap to start voice recording'}
            </Text>
          </>
        )}

        {/* AI Summary Display */}
        {summary && (
          <View style={{
            width: '100%',
            marginBottom: 20,
            padding: 20,
            backgroundColor: colors.cardBackground || '#f8f9fa',
            borderRadius: 12,
            borderLeftWidth: 4,
            borderLeftColor: colors.primary,
          }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}>
              <Text style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: colors.text,
              }}>
                📋 Training Summary
              </Text>
              <TouchableOpacity
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  backgroundColor: colors.primary,
                  borderRadius: 15,
                }}
                onPress={() => {
                  setSummary('');
                  setTranscription('');
                }}
              >
                <Text style={{
                  fontSize: 12,
                  color: 'white',
                  fontWeight: 'bold',
                }}>
                  + New
                </Text>
              </TouchableOpacity>
            </View>
            
            <Markdown style={{
              body: { color: colors.text, fontSize: 16 },
              paragraph: { marginVertical: 4 },
              strong: { fontWeight: 'bold', color: colors.primary },
              em: { fontStyle: 'italic' },
              heading1: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginVertical: 8 },
              heading2: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginVertical: 6 },
              bullet_list: { marginVertical: 4 },
              list_item: { marginVertical: 2 },
            }}>
              {summary}
            </Markdown>
            
            <TouchableOpacity
              style={{
                marginTop: 15,
                paddingVertical: 10,
                paddingHorizontal: 20,
                backgroundColor: colors.primary,
                borderRadius: 8,
                alignSelf: 'center',
              }}
              onPress={handleSaveEntry}
            >
              <Text style={{
                color: 'white',
                fontWeight: 'bold',
                fontSize: 14,
              }}>
                💾 Save Entry
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Raw Transcription */}
        {transcription && (
          <View style={{
            width: '100%',
            padding: 15,
            backgroundColor: colors.cardBackground || '#f5f5f5',
            borderRadius: 8,
            opacity: 0.8,
            borderWidth: 1,
            borderColor: colors.border || '#e0e0e0',
            marginBottom: 20,
          }}>
            <Text style={{
              fontSize: 12,
              fontWeight: 'bold',
              color: colors.secondaryText,
              marginBottom: 8,
            }}>
              🎤 Raw Transcription:
            </Text>
            <Text style={{
              fontSize: 14,
              color: colors.secondaryText,
              lineHeight: 20,
              fontStyle: 'italic',
            }}>
              {transcription}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );

  const LogsTab = () => (
    <View style={{ flex: 1 }}>
      <View style={{
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border || '#e0e0e0',
        backgroundColor: colors.background,
      }}>
        <Text style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: colors.text,
          textAlign: 'center',
        }}>
          Training Journal
        </Text>
        <Text style={{
          fontSize: 14,
          color: colors.secondaryText,
          textAlign: 'center',
          marginTop: 4,
        }}>
          {journalEntries.length} entries
        </Text>
      </View>

      {journalEntries.length === 0 ? (
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: spacing.xl,
        }}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>📝</Text>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            textAlign: 'center',
            marginBottom: 8,
          }}>
            No journal entries yet
          </Text>
          <Text style={{
            fontSize: 14,
            color: colors.secondaryText,
            textAlign: 'center',
            marginBottom: 24,
          }}>
            Switch to Record tab to create your first entry
          </Text>
          <TouchableOpacity
            style={{
              paddingVertical: 12,
              paddingHorizontal: 24,
              backgroundColor: colors.primary,
              borderRadius: 8,
            }}
            onPress={() => setActiveTab('record')}
          >
            <Text style={{
              color: 'white',
              fontWeight: 'bold',
              fontSize: 14,
            }}>
              Start Recording
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={journalEntries}
          renderItem={renderJournalEntry}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: spacing.md }}
          refreshing={isLoading}
          onRefresh={loadJournalEntries}
        />
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Main Content */}
      <View style={{ flex: 1 }}>
        {activeTab === 'record' ? <RecordTab /> : <LogsTab />}
      </View>

      {/* Custom Tab Bar */}
      <View style={tabBarStyles.tabBar(colors)}>
  <TouchableOpacity
    style={[
      tabBarStyles.tabButton(colors),
      activeTab === 'record' ? tabBarStyles.tabButtonActive(colors) : null
    ]}
    onPress={() => setActiveTab('record')}
  >
    <Text style={[
      tabBarStyles.tabText(colors),
      activeTab === 'record' ? tabBarStyles.tabTextActive(colors) : null
    ]}>
      Record
    </Text>
  </TouchableOpacity>
  <TouchableOpacity
    style={[
      tabBarStyles.tabButton(colors),
      activeTab === 'logs' ? tabBarStyles.tabButtonActive(colors) : null
    ]}
    onPress={() => setActiveTab('logs')}
  >
    <Text style={[
      tabBarStyles.tabText(colors),
      activeTab === 'logs' ? tabBarStyles.tabTextActive(colors) : null
    ]}>
      Logs
    </Text>
  </TouchableOpacity>
</View>
    </View>
  );
};

export default JournalingScreen;