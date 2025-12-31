// components/hooks/useDevMode.js - Make sure this file exists and is complete
import { useState } from 'react';

export const useDevMode = () => {
  const [isDevMode, setIsDevMode] = useState(false);
  const [freeResponsesUsed, setFreeResponsesUsed] = useState(0);
  const [showLimitReached, setShowLimitReached] = useState(false);

  const FREE_RESPONSE_LIMIT = 3;

  const toggleDevMode = () => {
    setIsDevMode(!isDevMode);
    if (isDevMode) {
      // When turning OFF dev mode, reset counters
      setFreeResponsesUsed(0);
      setShowLimitReached(false);
      console.log('🔴 Dev mode OFF - Unlimited responses (production ready)');
    } else {
      // When turning ON dev mode, reset counters to start testing
      setFreeResponsesUsed(0);
      setShowLimitReached(false);
      console.log('🟢 Dev mode ON - Limited to 3 responses for testing');
    }
  };

  const incrementResponseCount = () => {
    if (isDevMode) {
      const newCount = freeResponsesUsed + 1;
      console.log(`📊 Dev Mode - Response count incrementing: ${freeResponsesUsed} -> ${newCount}/${FREE_RESPONSE_LIMIT}`);
      
      setFreeResponsesUsed(newCount);
      
      if (newCount >= FREE_RESPONSE_LIMIT) {
        console.log('🚫 Dev Mode - Response limit reached!');
        setShowLimitReached(true);
        return false;
      }
      
      return true;
    } else {
      console.log('✅ Production Mode - Unlimited responses allowed');
      return true;
    }
  };

  const resetResponseCount = () => {
    setFreeResponsesUsed(0);
    setShowLimitReached(false);
    console.log('🔄 Dev Mode - Response count reset to 0');
  };

  const simulatePremiumPurchase = (setIsPremiumUser) => {
    if (setIsPremiumUser) {
      setIsPremiumUser(true);
    }
    setShowLimitReached(false);
    setFreeResponsesUsed(0);
    console.log('🎭 Dev Mode - Simulated premium purchase');
  };

  return {
    isDevMode,
    toggleDevMode,
    freeResponsesUsed,
    FREE_RESPONSE_LIMIT,
    showLimitReached,
    setShowLimitReached,
    incrementResponseCount,
    resetResponseCount,
    simulatePremiumPurchase
  };
};