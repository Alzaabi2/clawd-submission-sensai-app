import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/env';
import { getAuthHeaders } from '../utils/auth';
const SESSION_ID_KEY = 'scoutChatSessionId';

const requestCache = new Map();

export class ScoutCoachService {
  static async getOrCreateSessionId() {
    try {
      let sessionId = await AsyncStorage.getItem(SESSION_ID_KEY);

      if (!sessionId) {
        sessionId = `scout_user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem(SESSION_ID_KEY, sessionId);
      }

      return sessionId;
    } catch (error) {
      console.error('ScoutCoachService: Error creating session ID', error);
      return `scout_user_${Date.now()}`;
    }
  }

  static async askQuestion(question, sessionId) {
    const cacheKey = `${sessionId}-${question}`;
    if (requestCache.has(cacheKey)) {
      return requestCache.get(cacheKey);
    }

    try {
      let onboardingData = null;
      try {
        const storedData = await AsyncStorage.getItem('userOnboardingData');
        if (storedData) {
          onboardingData = JSON.parse(storedData);
        }
      } catch (e) {
        console.error('ScoutCoachService: Error reading onboarding data', e);
      }

      // Get auth headers (includes JWT token if user is authenticated)
      const authHeaders = await getAuthHeaders();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(`${API_BASE_URL}/scout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({
          question,
          sessionId,
          onboardingData,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();

      // Log raw backend response
      console.log('🔵 Scout Backend Response:', JSON.stringify(responseData, null, 2));

      // Handle nested response structure: backend may return { success: true, data: {...} }
      // or just { responseType: ..., answer: ..., ... }
      const actualData = responseData.data || responseData;

      console.log('📊 Response Summary:', {
        responseType: actualData.responseType,
        hasAnswer: !!actualData.answer,
        answerLength: actualData.answer?.length || 0,
        hasCoachingQuestion: !!actualData.coachingQuestion,
        coachingQuestionLength: actualData.coachingQuestion?.length || 0,
        needsClarification: actualData.needsClarification,
        topMatchesCount: Array.isArray(actualData.topMatches) ? actualData.topMatches.length : 0,
        principle: actualData.principle,
        hasMetadata: !!actualData.metadata,
      });

      const result = {
        success: true,
        data: actualData,
      };

      requestCache.set(cacheKey, result);
      setTimeout(() => requestCache.delete(cacheKey), 5 * 60 * 1000);

      return result;
    } catch (error) {
      console.error('ScoutCoachService: Error asking question', error);
      return {
        success: false,
        error: error.message || 'Failed to get coaching response',
      };
    }
  }

  static formatChatMessages(chatResult, question) {
    if (!chatResult.success) {
      console.log('❌ Scout Error Response:', chatResult.error);
      // Return a friendly message instead of showing the error
      return [
        { type: 'user', text: question },
        {
          type: 'ai',
          text: "I'm having trouble with that question right now. Could you try asking it another way?",
          isScoutMode: true,
          responseType: 'error_recovery',
        },
      ];
    }

    const data = chatResult.data || {};
    const responseType = data.responseType || (data.needsClarification ? 'coaching_question' : 'final_answer');

    console.log('🔄 Formatting Scout Messages:', {
      question,
      responseType,
      rawAnswer: data.answer,
      rawCoachingQuestion: data.coachingQuestion,
      hasTopMatches: Array.isArray(data.topMatches) && data.topMatches.length > 0,
    });

    // For coaching questions, keep answer and coachingQuestion separate
    // text will contain the answer (if present), coachingQuestion will be separate
    const isCoachingQuestion = responseType === 'coaching_question';
    const displayText = data.answer || ''; // Always use answer for text field

    const baseAssistantMessage = {
      type: 'ai',
      text: displayText,
      isScoutMode: true,
      responseType,
      principle: data.principle,
      metadata: data.metadata,
      chatHistory: data.chatHistory,
    };

    if (isCoachingQuestion) {
      const formattedMessages = [
        { type: 'user', text: question },
        {
          ...baseAssistantMessage,
          coachingQuestion: data.coachingQuestion || '',
          isClarifying: true,
          gifUrl: null,
          topMatches: [],
        },
      ];
      console.log('✅ Formatted Coaching Question Messages:', JSON.stringify(formattedMessages, null, 2));
      return formattedMessages;
    }

    const formattedMessages = [
      { type: 'user', text: question },
      {
        ...baseAssistantMessage,
        gifUrl: data.gifUrl,
        topMatches: Array.isArray(data.topMatches) ? data.topMatches : [],
        isClarifying: false,
        clarifyingQuestions: [],
        technique: data.metadata?.Technique,
        description: data.metadata?.Description,
        counter: data.metadata?.Counter_for,
        category: data.metadata?.Category,
        keywords: data.metadata?.Keywords,
        counterFor: data.metadata?.Counter_for,
        isCounter: data.metadata?.Is_Counter,
      },
    ];
    console.log('✅ Formatted Final Answer Messages:', JSON.stringify(formattedMessages, null, 2));
    return formattedMessages;
  }

  static async handleAskWithHistory(question, setHistory, setLoading, setError, flatListRef) {
    setLoading(true);
    setError(null);

    try {
      const sessionId = await this.getOrCreateSessionId();
      console.log('🧭 Scout received question:', question, 'for session:', sessionId);

      const chatResult = await this.askQuestion(question, sessionId);
      console.log('📨 Scout chatResult:', JSON.stringify(chatResult, null, 2));

      const messages = this.formatChatMessages(chatResult, question);
      console.log('💬 Scout formatted messages:', JSON.stringify(messages, null, 2));

      setHistory((prev) => [...prev, ...messages]);

      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToEnd({ animated: true });
        }
      }, 400);

      if (!chatResult.success) {
        // Error already formatted as friendly message in formatChatMessages
        // Set friendly message as error so it displays
        const friendlyMessage = "I'm having trouble with that question right now. Could you try asking it another way?";
        setError(friendlyMessage);
        console.log('ScoutCoachService: Error handled with friendly message');
      }
    } catch (error) {
      console.error('ScoutCoachService: handleAskWithHistory error', error);
      const friendlyMessage = "I'm having trouble with that question right now. Could you try asking it another way?";
      // Add friendly message to history
      setHistory((prev) => [
        ...prev,
        { type: 'user', text: question },
        {
          type: 'ai',
          text: friendlyMessage,
          isScoutMode: true,
          responseType: 'error_recovery',
        },
      ]);
      // Set friendly message as error so it displays
      setError(friendlyMessage);
      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToEnd({ animated: true });
        }
      }, 400);
    } finally {
      setLoading(false);
    }
  }
}

export default ScoutCoachService;

