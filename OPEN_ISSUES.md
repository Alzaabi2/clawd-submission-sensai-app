# Open Issues

## 1. Chat Screen Scrollability
**Status:** Open  
**Priority:** High  
**Location:** `components/ChatHomeScreen.js`

**Description:**
The chat interface (activeTab === 'chat') is reported to be non-scrollable or difficult to scroll by the user.
- **Current Architecture:** Single `FlatList` with `StaticGifDisplay` as `ListHeaderComponent` wrapped in `KeyboardAvoidingView`.
- **Symptoms:** User cannot see full history or full chatbot response, likely due to keyboard overlay or container height issues.
- **Hypothesis:** 
    - `KeyboardAvoidingView` behavior on specific iOS versions might be resizing incorrectly.
    - `flex: 1` chain might be broken by parent containers.
    - Floating Input absolute positioning might be obscuring the bottom of the list despite `paddingBottom`.

**Next Steps:**
- Investigate removing `KeyboardAvoidingView` and using `keyboard-aware-scroll-view`.
- Test on different simulator sizes.
- Verify `paddingBottom` logic against the floating input height.
