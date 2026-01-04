# Development Rules & Best Practices

> Guidelines for creating new functions, components, and API calls in the SubmissionSensAI app.

---

## 📦 Imports

### API Base URL

**Always import `API_BASE_URL` directly from `config/env.js`:**

```javascript
// ✅ CORRECT
import { API_BASE_URL } from '../config/env';

// ❌ WRONG - Never import from other components
import { API_BASE_URL } from './ChatHistoryService';
```

### Auth Headers

**Always import `getAuthHeaders` from `utils/auth.js`:**

```javascript
import { getAuthHeaders } from '../utils/auth';
```

---

## 🔐 Authentication

### Making Authenticated API Calls

**Every API call should include auth headers:**

```javascript
// ✅ CORRECT - Always include auth headers
const myApiCall = async (data) => {
    try {
        const authHeaders = await getAuthHeaders();
        
        const response = await fetch(`${API_BASE_URL}/my-endpoint`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders  // Spreads Authorization header if user is logged in
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        return result;
    } catch (err) {
        console.error('API call error:', err);
        throw err;
    }
};
```

### Auth Header Pattern

The `getAuthHeaders()` function returns:
- `{ Authorization: 'Bearer <jwt-token>' }` if user is authenticated
- `{}` empty object if user is not authenticated

This allows endpoints to work for both authenticated and anonymous users.

---

## 🌐 API Call Patterns

### Standard API Call Template

```javascript
import { API_BASE_URL } from '../config/env';
import { getAuthHeaders } from '../utils/auth';

const callMyEndpoint = async (param1, param2) => {
    const url = `${API_BASE_URL}/my-endpoint`;  // Store URL for error logging
    
    try {
        const authHeaders = await getAuthHeaders();
        console.log('callMyEndpoint - URL:', url);  // Debug logging with function name
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders
            },
            body: JSON.stringify({ param1, param2 })
        });

        // CRITICAL: Always check response.ok before parsing JSON
        // Server may return HTML error pages which crash response.json()
        if (!response.ok) {
            console.error('callMyEndpoint error - URL:', url, 'Status:', response.status);
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        
        // Use optional chaining for nested properties
        if (data.success && data.results?.length > 0) {
            return data.results;
        } else {
            return [];
        }
    } catch (err) {
        console.error('callMyEndpoint error:', err, 'URL:', url);
        throw err;
    }
};
```

### Why Check `response.ok` Before `response.json()`

**Servers return HTML error pages for 404/500 errors.** Calling `response.json()` on HTML crashes:

```javascript
// Server returns: <!DOCTYPE html><html>...404 Not Found...</html>
const data = await response.json();  
// ❌ SyntaxError: JSON Parse error: Unexpected character: <
```

**Always check first:**

```javascript
if (!response.ok) {
    // Handle error - don't try to parse
    Alert.alert('Error', `Server error (${response.status})`);
    return;
}
const data = await response.json();  // Safe to parse now
```

### File Upload Pattern (FormData)

**Don't set `Content-Type` header manually for FormData** - fetch sets it automatically with boundary:

```javascript
const uploadFile = async (file) => {
    const url = `${API_BASE_URL}/upload`;
    const authHeaders = await getAuthHeaders();

    const formData = new FormData();
    formData.append('file', {
        uri: file.uri,
        type: 'video/mp4',
        name: 'upload.mp4',
    });

    const response = await fetch(url, {
        method: 'POST',
        body: formData,
        headers: {
            // ❌ DON'T: 'Content-Type': 'multipart/form-data'  
            // Let fetch set it automatically with correct boundary
            ...authHeaders
        },
    });

    if (!response.ok) {
        console.error('uploadFile error:', response.status, 'URL:', url);
        Alert.alert('Error', 'Upload failed');
        return null;
    }

    return await response.json();
};
```

### Error Handling in Components

**Use `Alert.alert()` for user-facing errors, not silent `setError()`:**

```javascript
// ✅ CORRECT - User sees the error with context
} catch (err) {
    console.error("myFunction error:", err);
    Alert.alert('Error', 'Failed to complete action. Please try again.');
}

// ❌ WRONG - Error is silent, user sees nothing
} catch (err) {
    console.error("API error:", err);
    setError("Failed to complete action");  // Never displayed!
}
```

### Early Return Pattern

**Return early on errors instead of deep nesting:**

```javascript
// ✅ CORRECT - Early return, flat structure
const handleAction = async () => {
    if (!response.ok) {
        Alert.alert('Error', 'Request failed');
        return;  // Early exit
    }
    
    const data = await response.json();
    
    if (!data.success) {
        Alert.alert('Error', 'Operation failed');
        return;  // Early exit
    }
    
    // Happy path - no nesting
    setResults(data.results);
};

// ❌ WRONG - Deep nesting
const handleAction = async () => {
    if (response.ok) {
        const data = await response.json();
        if (data.success) {
            if (data.results) {
                setResults(data.results);
            }
        }
    }
};
```

### Safe Property Access

**Always use optional chaining (`?.`) when accessing API response properties:**

```javascript
// ✅ CORRECT - Safe access
if (data.success && data.matches?.length > 0) {
    setItems(data.matches);
}

// ❌ WRONG - Will crash if matches is undefined
if (data.success && data.matches.length > 0) {
    setItems(data.matches);
}
```

---

## 📁 File Organization

### Component File Structure

```javascript
// 1. React imports
import React, { useState, useEffect } from 'react';
import { View, Text, Alert } from 'react-native';

// 2. Third-party imports
import AsyncStorage from '@react-native-async-storage/async-storage';

// 3. Local component imports
import MyComponent from './MyComponent';

// 4. Config imports (API_BASE_URL, etc.)
import { API_BASE_URL } from '../config/env';

// 5. Utility imports
import { getAuthHeaders } from '../utils/auth';

// 6. Asset imports
import Logo from '../assets/images/logo.png';

// 7. Theme imports
import { THEME } from '../theme/Theme';
```

---

## 🎨 UI Patterns

### Loading States

**Show loading overlay during API calls:**

```javascript
const [loading, setLoading] = useState(false);

const handleAction = async () => {
    setLoading(true);
    try {
        // API call here
    } catch (err) {
        Alert.alert('Error', 'Something went wrong');
    } finally {
        setLoading(false);  // Always in finally block
    }
};
```

### Using Theme Colors

**Always use THEME constants, never hardcoded colors:**

```javascript
// ✅ CORRECT
import { THEME } from '../theme/Theme';

const styles = StyleSheet.create({
    container: {
        backgroundColor: THEME.background,
    },
    text: {
        color: THEME.textPrimary,
    }
});

// ❌ WRONG - Hardcoded colors
const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1A1D2E',
    }
});
```

---

## 🧪 Testing Considerations

### Mocking API Calls

When writing tests, mock the `API_BASE_URL`:

```javascript
jest.mock('../config/env', () => ({
    API_BASE_URL: 'http://localhost:3001'
}));
```

---

## ⚠️ Common Mistakes to Avoid

1. **Don't call `response.json()` without checking `response.ok` first**
   ```javascript
   // ❌ WRONG - Crashes on HTML error pages
   const data = await response.json();
   
   // ✅ CORRECT
   if (!response.ok) {
       Alert.alert('Error', `Server error (${response.status})`);
       return;
   }
   const data = await response.json();
   ```

2. **Don't import `API_BASE_URL` from other components** - Always from `config/env.js`

3. **Don't forget `await` on `getAuthHeaders()`** - It's async!
   ```javascript
   // ❌ WRONG
   const authHeaders = getAuthHeaders();
   
   // ✅ CORRECT
   const authHeaders = await getAuthHeaders();
   ```

4. **Don't log errors without context** - Include URL/function name
   ```javascript
   // ❌ WRONG - Hard to trace
   console.error("Error:", err);
   
   // ✅ CORRECT - Easy to find in logs
   console.error("handleQuickAction error:", err, "URL:", url);
   ```

5. **Don't set Content-Type for FormData uploads** - Let fetch handle it
   ```javascript
   // ❌ WRONG - Breaks multipart boundary
   headers: { 'Content-Type': 'multipart/form-data', ...authHeaders }
   
   // ✅ CORRECT
   headers: { ...authHeaders }
   ```

6. **Don't access properties without optional chaining** - API responses may be incomplete

7. **Don't use `setError()` for user-facing errors** - Use `Alert.alert()` instead

8. **Don't forget to set `loading` to false in `finally`** - Prevents stuck loading states

9. **Don't hardcode URLs** - Always use `API_BASE_URL`

---

## 📋 New Function Checklist

Before submitting code, verify:

- [ ] `API_BASE_URL` imported from `../config/env`
- [ ] `getAuthHeaders` imported from `../utils/auth`
- [ ] Auth headers included in fetch call with spread operator
- [ ] `await` used on `getAuthHeaders()`
- [ ] **`response.ok` checked before `response.json()`**
- [ ] URL stored in variable for error logging
- [ ] Optional chaining (`?.`) used on API response properties
- [ ] Loading state managed with `finally` block
- [ ] User-facing errors use `Alert.alert()`
- [ ] Console errors include function name and URL context
- [ ] Early return pattern used (no deep nesting)
- [ ] Theme colors used instead of hardcoded values

---

## 🔗 Related Files

| File | Purpose |
|------|---------|
| `config/env.js` | Environment configuration (API_BASE_URL, Supabase) |
| `utils/auth.js` | Authentication utilities (getAuthHeaders) |
| `utils/supabase.js` | Supabase client configuration |
| `theme/Theme.js` | Theme constants (colors, spacing) |
| `BACKEND_AUTH_GUIDE.md` | Backend authentication setup |

