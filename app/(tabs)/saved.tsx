// Saved Papers screen - displays all papers that were swiped right
import {
    FlatList,
    Linking,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import Colors from '../../constants/Colors';
import { useSavedPapers } from '../../contexts/SavedPapersContext';
import { Paper } from '../../types/Paper';

export default function SavedPapersScreen() {
  const colors = Colors;
  const { savedPapers, removePaper } = useSavedPapers();

  const openLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open link:', err));
  };

  const renderPaperItem = ({ item }: { item: Paper }) => (
    <View style={[styles.paperItem, { backgroundColor: colors.card }]}>
      {/* Header with category and date */}
      <View style={styles.itemHeader}>
        <View style={styles.categoryContainer}>
          <Text style={styles.categoryIcon}>📄</Text>
          <Text style={[styles.categoryText, { color: colors.text }]}>{item.category}</Text>
        </View>
        <Text style={[styles.dateText, { color: colors.textSecondary }]}>
          {item.published.toLocaleDateString()}
        </Text>
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {item.title}
      </Text>

      {/* Authors */}
      <Text style={[styles.authors, { color: colors.textSecondary }]} numberOfLines={1}>
        {item.authors.slice(0, 3).join(', ')}
        {item.authors.length > 3 ? ` +${item.authors.length - 3} more` : ''}
      </Text>

      {/* Claude Summary or Abstract */}
      <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={3}>
        {item.claudeSummary || item.summary}
      </Text>

      {/* Categories */}
      <View style={styles.tagsContainer}>
        {item.categories.slice(0, 3).map((cat, index) => (
          <View key={index} style={[styles.tag, { backgroundColor: colors.tint + '20' }]}>
            <Text style={[styles.tagText, { color: colors.tint }]}>{cat}</Text>
          </View>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.tint }]}
          onPress={() => openLink(item.link)}
        >
          <Text style={styles.actionButtonText}>View on arXiv</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.tint, opacity: 0.8 }]}
          onPress={() => openLink(item.pdfLink)}
        >
          <Text style={styles.actionButtonText}>📥 PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.removeButton, { backgroundColor: '#ff4444' }]}
          onPress={() => removePaper(item.id)}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Saved Papers
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          {savedPapers.length} {savedPapers.length === 1 ? 'paper' : 'papers'} saved
        </Text>
      </View>

      {/* Papers List */}
      {savedPapers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyIcon, { color: colors.text }]}>📚</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No Saved Papers
          </Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Swipe right on papers you want to save for later
          </Text>
        </View>
      ) : (
        <FlatList
          data={savedPapers}
          renderItem={renderPaperItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 34,
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
  },
  paperItem: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 22,
  },
  authors: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    opacity: 0.8,
  },
  summary: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
    opacity: 0.8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  removeButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
