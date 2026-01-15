import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Dimensions } from 'react-native';
import { Trash2, Bookmark } from 'lucide-react-native';
import { THEME } from '../theme/Theme';

const { width } = Dimensions.get('window');

const SavedTechniquesScreen = ({ savedTechniques, onTechniquePress, onDelete }) => {
  if (!savedTechniques || savedTechniques.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Bookmark size={48} color={THEME.textSecondary} />
        </View>
        <Text style={styles.emptyTitle}>No Saved Techniques</Text>
        <Text style={styles.emptySubtitle}>
          Tap the bookmark icon on any technique{'\n'}to save it for later.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.headerTitle}>Saved Library</Text>
      <View style={styles.grid}>
        {savedTechniques.map((tech, index) => (
          <View key={index} style={styles.cardContainer}>
            <TouchableOpacity
              style={styles.card}
              onPress={() => onTechniquePress(tech.gifUrl)}
            >
              <Image source={{ uri: tech.gifUrl }} style={styles.image} resizeMode="cover" />
              <View style={styles.cardOverlay}>
                <Text style={styles.cardTitle} numberOfLines={2}>{tech.name}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => onDelete(tech.gifUrl)}
            >
              <Trash2 size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 100, // Space for bottom nav
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: THEME.textPrimary,
    marginBottom: 24,
    marginTop: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: THEME.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardContainer: {
    width: (width - 52) / 2, // 2 columns with padding and gap
    marginBottom: 12,
  },
  card: {
    backgroundColor: THEME.cardBackground,
    borderRadius: 16,
    overflow: 'hidden',
    height: 160,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 12,
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default SavedTechniquesScreen;