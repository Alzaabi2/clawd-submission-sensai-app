// components/SavedTechniquesScreen.js
import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { useThemeColors, useThemeSpacing } from '../theme/Colors';

const SavedTechniquesScreen = ({ savedTechniques = [], onDelete, onClearAll, styles }) => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  // const fallbackStyles = StyleSheet.create({
  //   screenWrapper: (colors) => ({
  //     flex: 1,
  //     backgroundColor: colors.background,
  //   })
  // });
  // const _currentStyles = styles || fallbackStyles;

  return (
    <View style={styles.screenWrapper(colors)}>
      <View style={{ alignItems: 'center', paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.text, textAlign: 'center' }}>
          My Saved Techniques
        </Text>
      </View>
      
      {savedTechniques && savedTechniques.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ 
            fontSize: 16, 
            color: colors.secondaryText, 
            textAlign: 'center',
            lineHeight: 22
          }}>
            No techniques saved yet. Save techniques from the Ask AI tab to see them here.
          </Text>
        </View>
      ) : (
        <>
          <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
            <TouchableOpacity
              style={{
                backgroundColor: colors.primary,
                padding: 12,
                borderRadius: 8,
                alignItems: 'center'
              }}
              onPress={onClearAll}
            >
              <Text style={{ color: colors.background, fontWeight: 'bold', fontSize: 16 }}>
                Clear All Techniques
              </Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={savedTechniques || []}
            keyExtractor={(_, index) => index.toString()}
            renderItem={({ item, _index }) => (
              <View style={{
                marginVertical: spacing.small,
                marginHorizontal: 16,
                padding: spacing.medium,
                borderRadius: 12,
                backgroundColor: colors.card
              }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ 
                    fontSize: 16, 
                    fontWeight: 'bold', 
                    color: colors.text, 
                    flex: 1
                  }}>
                    {item.name}
                  </Text>
                  <TouchableOpacity
                    style={{
                      backgroundColor: '#ff4444',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 6
                    }}
                    onPress={() => onDelete(item.name)}
                  >
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
                
                {item.gifUrl && (
                  <Image 
                    source={{ uri: item.gifUrl }} 
                    style={{
                      width: '100%',
                      height: 200,
                      marginTop: spacing.small,
                      borderRadius: 8
                    }} 
                    resizeMode="contain" 
                  />
                )}
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 16 }}
          />
        </>
      )}
    </View>
  );
};

export default SavedTechniquesScreen;