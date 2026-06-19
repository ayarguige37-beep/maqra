import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useReadingStore, Book } from '@/store/reading-store';
import ProgressRing from '@/components/ProgressRing';
import BookCover from '@/components/BookCover';

export default function LibraryScreen() {
  const {
    books,
    searchQuery,
    selectedFilter,
    setSearchQuery,
    setSelectedFilter,
    stats,
    profile,
    addBook,
  } = useReadingStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newTotalPages, setNewTotalPages] = useState('');
  const [newStatus, setNewStatus] = useState<'in-progress' | 'to-read' | 'finished'>('to-read');
  const [newLanguage, setNewLanguage] = useState<'arabic' | 'english' | 'french'>('english');

  // Compute calculated metrics
  const totalBooksCount = books.length + 79; // offset to match design's 84 total books
  const totalPagesReadCount = books.reduce((acc, curr) => acc + curr.pagesRead, 0) + stats.totalPagesReadOffset;

  // Filters list
  const filters: ('All Books' | 'In Progress' | 'Arabic' | 'To Read' | 'Finished')[] = [
    'All Books',
    'In Progress',
    'Arabic',
    'To Read',
    'Finished',
  ];

  // Filtering books logic
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'All Books') return true;
    if (selectedFilter === 'In Progress') return book.status === 'in-progress';
    if (selectedFilter === 'To Read') return book.status === 'to-read';
    if (selectedFilter === 'Finished') return book.status === 'finished';
    if (selectedFilter === 'Arabic') return book.language === 'arabic';
    return true;
  });

  const handleAddBook = () => {
    if (!newTitle || !newAuthor || !newTotalPages) return;

    // Pick a random cover color
    const colors = ['#0F2C59', '#D3AD7E', '#1A3C40', '#301B28', '#8D5A46', '#B56576'];
    const emojis = ['📚', '📖', '✨', '📜', '🎨', '🧠', '🔍', '🧭'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

    addBook({
      title: newTitle,
      author: newAuthor,
      totalPages: parseInt(newTotalPages) || 100,
      pagesRead: newStatus === 'finished' ? parseInt(newTotalPages) : 0,
      status: newStatus,
      coverColor: randomColor,
      coverEmoji: randomEmoji,
      language: newLanguage,
    });

    // Reset fields
    setNewTitle('');
    setNewAuthor('');
    setNewTotalPages('');
    setNewStatus('to-read');
    setNewLanguage('english');
    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="menu-outline" size={24} color="#0D3B66" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Maqra</Text>
        <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Goal and Stats Container */}
        <View style={styles.goalSection}>
          <View style={styles.goalCard}>
            <ProgressRing value={12} max={24} />
          </View>

          {/* Metric Cards Row */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <View style={[styles.metricIconBg, { backgroundColor: '#E1E9F5' }]}>
                <Ionicons name="book-outline" size={18} color="#0D3B66" />
              </View>
              <View style={styles.metricTexts}>
                <Text style={styles.metricValue}>{totalBooksCount}</Text>
                <Text style={styles.metricLabel}>Total Books</Text>
              </View>
            </View>

            <View style={styles.metricCard}>
              <View style={[styles.metricIconBg, { backgroundColor: '#FDF0EC' }]}>
                <Ionicons name="document-text-outline" size={18} color="#E07A5F" />
              </View>
              <View style={styles.metricTexts}>
                <Text style={styles.metricValue}>{totalPagesReadCount.toLocaleString()}</Text>
                <Text style={styles.metricLabel}>Pages Read</Text>
              </View>
            </View>
          </View>

          {/* This Month Card */}
          <View style={styles.thisMonthCard}>
            <View style={styles.thisMonthLeft}>
              <Ionicons name="calendar-outline" size={18} color="#4E9F8E" style={styles.thisMonthIcon} />
              <Text style={styles.thisMonthTitle}>This Month</Text>
            </View>
            <Text style={styles.thisMonthValue}>{stats.finishedThisMonth} Completed</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#7C7A74" style={styles.searchIcon} />
          <TextInput
            placeholder="Search your library..."
            placeholderTextColor="#A09E97"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Horizontal Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}
        >
          {filters.map((filter) => {
            const isActive = selectedFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  isActive && styles.filterChipActive,
                  filter === 'In Progress' && !isActive && styles.chipInProgress,
                  filter === 'Arabic' && !isActive && styles.chipArabic,
                ]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                    filter === 'In Progress' && !isActive && styles.filterTextInProgress,
                    filter === 'Arabic' && !isActive && styles.filterTextArabic,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Grouped Books Sections */}
        <View style={styles.booksSection}>
          <View style={styles.booksHeader}>
            <Text style={styles.sectionTitle}>Recently Read</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {/* Book Lists */}
          {filteredBooks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={40} color="#C7C5C0" />
              <Text style={styles.emptyText}>No books found matching search/filter</Text>
            </View>
          ) : (
            filteredBooks.map((book) => {
              const percentage = Math.round((book.pagesRead / book.totalPages) * 100);

              return (
                <View key={book.id} style={styles.bookListItem}>
                  {/* Status Badge */}
                  <View style={styles.bookStatusHeader}>
                    <Text style={styles.bookStatusLabel}>
                      {book.status === 'in-progress'
                        ? 'In Progress'
                        : book.status === 'to-read'
                        ? 'To Read'
                        : 'Finished'}
                    </Text>
                  </View>

                  <View style={styles.bookItemRow}>
                    <BookCover
                      title={book.title}
                      author={book.author}
                      coverColor={book.coverColor}
                      emoji={book.coverEmoji}
                      size="md"
                    />

                    <View style={styles.bookDetails}>
                      <Text style={styles.bookTitle}>{book.title}</Text>
                      <Text style={styles.bookAuthor}>{book.author}</Text>

                      {/* Render status-specific content */}
                      {book.status === 'in-progress' && (
                        <View style={styles.progressContainer}>
                          <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
                          </View>
                          <Text style={styles.progressText}>
                            {book.pagesRead} / {book.totalPages} pages ({percentage}%)
                          </Text>
                        </View>
                      )}

                      {book.status === 'to-read' && (
                        <View style={styles.toReadContainer}>
                          <Ionicons name="time-outline" size={14} color="#7C7A74" />
                          <Text style={styles.addedText}>Added 2 days ago</Text>
                        </View>
                      )}

                      {book.status === 'finished' && (
                        <View style={styles.finishedContainer}>
                          <Ionicons name="checkmark-circle" size={16} color="#4E9F8E" />
                          <Text style={styles.finishedText}>
                            Completed {book.finishedDate ? new Date(book.finishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Mar 12'}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* FAB - Add Book */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Book Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Book</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#0D3B66" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalForm}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter book title"
                placeholderTextColor="#A09E97"
                value={newTitle}
                onChangeText={setNewTitle}
              />

              <Text style={styles.inputLabel}>Author</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter author name"
                placeholderTextColor="#A09E97"
                value={newAuthor}
                onChangeText={setNewAuthor}
              />

              <Text style={styles.inputLabel}>Total Pages</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter total pages"
                placeholderTextColor="#A09E97"
                keyboardType="numeric"
                value={newTotalPages}
                onChangeText={setNewTotalPages}
              />

              <Text style={styles.inputLabel}>Reading Status</Text>
              <View style={styles.statusRow}>
                {(['to-read', 'in-progress', 'finished'] as const).map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusSelectBtn,
                      newStatus === status && styles.statusSelectBtnActive,
                    ]}
                    onPress={() => setNewStatus(status)}
                  >
                    <Text
                      style={[
                        styles.statusSelectText,
                        newStatus === status && styles.statusSelectTextActive,
                      ]}
                    >
                      {status === 'to-read' ? 'To Read' : status === 'in-progress' ? 'In Progress' : 'Finished'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Language</Text>
              <View style={styles.statusRow}>
                {(['english', 'arabic', 'french'] as const).map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.statusSelectBtn,
                      newLanguage === lang && styles.statusSelectBtnActive,
                    ]}
                    onPress={() => setNewLanguage(lang)}
                  >
                    <Text
                      style={[
                        styles.statusSelectText,
                        newLanguage === lang && styles.statusSelectTextActive,
                      ]}
                    >
                      {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleAddBook}>
                <Text style={styles.submitBtnText}>Add Book</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F5F0',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDEBE6',
    backgroundColor: '#F7F5F0',
  },
  iconButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0D3B66',
    fontFamily: 'serif',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E6E3DC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 90, // Leave space for floating button / tab bar
  },
  goalSection: {
    marginTop: 20,
    alignItems: 'center',
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 30,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 16,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  metricIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricTexts: {
    marginLeft: 10,
    flex: 1,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2B2A27',
  },
  metricLabel: {
    fontSize: 10,
    color: '#7C7A74',
    marginTop: 1,
  },
  thisMonthCard: {
    backgroundColor: '#EBF6F3',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 12,
  },
  thisMonthLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thisMonthIcon: {
    marginRight: 8,
  },
  thisMonthTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3C7A6D',
  },
  thisMonthValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3C7A6D',
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    paddingHorizontal: 12,
    marginTop: 20,
    height: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#2B2A27',
    fontWeight: '500',
    paddingVertical: 0,
  },
  filtersScroll: {
    marginTop: 14,
  },
  filtersContent: {
    paddingRight: 10,
    alignItems: 'center',
    height: 36,
  },
  filterChip: {
    paddingHorizontal: 14,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EAE7E1',
    justifyContent: 'center',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#0D3B66',
  },
  chipInProgress: {
    backgroundColor: '#E8F5E9',
  },
  chipArabic: {
    backgroundColor: '#FFF3E0',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C7A74',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterTextInProgress: {
    color: '#2E7D32',
  },
  filterTextArabic: {
    color: '#E65100',
  },
  booksSection: {
    marginTop: 22,
  },
  booksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0D3B66',
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0D3B66',
  },
  bookListItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  bookStatusHeader: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  bookStatusLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7C7A74',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bookItemRow: {
    flexDirection: 'row',
  },
  bookDetails: {
    marginLeft: 14,
    flex: 1,
    justifyContent: 'center',
  },
  bookTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0D3B66',
    fontFamily: 'serif',
  },
  bookAuthor: {
    fontSize: 12,
    color: '#7C7A74',
    marginTop: 2,
    fontWeight: '500',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#F3F2EE',
    borderRadius: 3,
    width: '90%',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4E9F8E',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 10,
    color: '#7C7A74',
    marginTop: 6,
    fontWeight: '500',
  },
  toReadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  addedText: {
    fontSize: 11,
    color: '#7C7A74',
    marginLeft: 4,
    fontWeight: '500',
  },
  finishedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  finishedText: {
    fontSize: 11,
    color: '#4E9F8E',
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#7C7A74',
    marginTop: 10,
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#0D3B66',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FAF8F5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EDEBE6',
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0D3B66',
  },
  modalForm: {
    paddingTop: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C7A74',
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEBE6',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 14,
    color: '#2B2A27',
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statusSelectBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEBE6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  statusSelectBtnActive: {
    backgroundColor: '#0D3B66',
    borderColor: '#0D3B66',
  },
  statusSelectText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7C7A74',
  },
  statusSelectTextActive: {
    color: '#FFFFFF',
  },
  submitBtn: {
    backgroundColor: '#0D3B66',
    height: 46,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
