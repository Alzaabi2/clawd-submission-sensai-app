import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';

export default function FormattedText({ text, style, colors }) {
  if (!text) return null;

  // Function to parse and format the text
  const parseText = (inputText) => {
    const parts = [];
    
    // Regular expressions for different formatting patterns
    const patterns = [
      { regex: /\*\*(.*?)\*\*/g, type: 'bold' },      // **bold text**
      { regex: /\*(.*?)\*/g, type: 'italic' },        // *italic text*
      { regex: /`(.*?)`/g, type: 'code' },            // `code text`
    ];

    // Find all matches and their positions
    const matches = [];
    patterns.forEach(pattern => {
      // Reset regex lastIndex to avoid issues
      pattern.regex.lastIndex = 0;
      let match;
      while ((match = pattern.regex.exec(inputText)) !== null) {
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          type: pattern.type,
          content: match[1],
          fullMatch: match[0]
        });
      }
    });

    // Sort matches by position
    matches.sort((a, b) => a.start - b.start);

    // Remove overlapping matches (keep the first one)
    const filteredMatches = [];
    let lastEnd = 0;
    matches.forEach(match => {
      if (match.start >= lastEnd) {
        filteredMatches.push(match);
        lastEnd = match.end;
      }
    });

    // Build the formatted text parts
    let lastIndex = 0;
    filteredMatches.forEach(match => {
      // Add text before the match
      if (match.start > lastIndex) {
        const beforeText = inputText.slice(lastIndex, match.start);
        if (beforeText) {
          parts.push({ type: 'text', content: beforeText });
        }
      }

      // Add the formatted match
      parts.push({ type: match.type, content: match.content });

      lastIndex = match.end;
    });

    // Add remaining text
    if (lastIndex < inputText.length) {
      const remainingText = inputText.slice(lastIndex);
      if (remainingText) {
        parts.push({ type: 'text', content: remainingText });
      }
    }

    // If no matches found, return the original text
    if (parts.length === 0) {
      parts.push({ type: 'text', content: inputText });
    }

    return parts;
  };

  const renderFormattedText = (parts) => {
    return parts.map((part, index) => {
      switch (part.type) {
        case 'bold':
          return (
            <Text key={index} style={[styles.bold, { color: colors?.text }]}>
              {part.content}
            </Text>
          );
        case 'italic':
          return (
            <Text key={index} style={[styles.italic, { color: colors?.text }]}>
              {part.content}
            </Text>
          );
        case 'code':
          return (
            <Text key={index} style={[styles.code, { color: colors?.text, backgroundColor: colors?.card }]}>
              {part.content}
            </Text>
          );
        default:
          return (
            <Text key={index} style={{ color: colors?.text }}>
              {part.content}
            </Text>
          );
      }
    });
  };

  const parsedParts = parseText(text);
  
  return (
    <Text style={[styles.base, style]}>
      {renderFormattedText(parsedParts)}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontSize: 16,
    lineHeight: 24,
  },
  bold: {
    fontWeight: 'bold',
  },
  italic: {
    fontStyle: 'italic',
  },
  code: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
