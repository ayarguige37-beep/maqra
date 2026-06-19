import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  Image,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useReadingStore } from '@/store/reading-store';
import BarChart from '@/components/BarChart';
import BookCover from '@/components/BookCover';

export default function StatsScreen() {
  const { books, stats, profile, updateProfileName } = useReadingStore();
  
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [profileName, setProfileName] = useState(profile.name);

  // Filter finished books
  const finishedBooks = books.filter((book) => book.status === 'finished');

  // Total pages read from actual books + offset
  const calculatedTotalPages = books.reduce((acc, curr) => acc + curr.pagesRead, 0) + stats.totalPagesReadOffset;
  const formattedPages = (calculatedTotalPages / 1000).toFixed(1) + 'k';

  // Total hours read from actual books + offset
  const calculatedTotalHours = Math.round(
    books.reduce((acc, curr) => acc + (curr.pagesRead * 0.05), 0) + stats.totalHoursOffset
  );

  const handleSaveProfile = () => {
    if (profileName.trim()) {
      updateProfileName(profileName);
      setEditModalVisible(false);
    }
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
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image source={{ uri: profile.avatarUrl }} style={styles.profileAvatar} />
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileSub}>Reading since {profile.joinedDate}</Text>
          <TouchableOpacity 
            style={styles.editProfileBtn}
            onPress={() => {
              setProfileName(profile.name);
              setEditModalVisible(true);
            }}
          >
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Row of two metrics */}
        <View style={styles.metricsSummaryRow}>
          {/* Card 1: Books Read */}
          <View style={styles.summaryCard}>
            <View style={styles.cardInfoCol}>
              <Text style={styles.summaryValue}>{stats.totalBooksRead}</Text>
              <Text style={styles.summaryLabel}>Books Read</Text>
            </View>
            <View style={styles.badgeContainer}>
              <View style={styles.greenTextBadge}>
                <Text style={styles.greenBadgeText}>+2</Text>
              </View>
            </View>
          </View>

          {/* Card 2: Day Streak */}
          <View style={styles.summaryCard}>
            <View style={styles.cardInfoCol}>
              <Text style={styles.summaryValue}>{stats.streak}</Text>
              <Text style={styles.summaryLabel}>Day Streak</Text>
            </View>
            <View style={styles.badgeContainer}>
              <View style={styles.goldBadge}>
                <Text style={styles.goldBadgeText}>Best</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Landscape Cards Row */}
        <View style={styles.landscapeCardsRow}>
          {/* Blue Card */}
          <View style={[styles.landscapeCard, { backgroundColor: '#0D3B66' }]}>
            <Ionicons name="time" size={24} color="#A7C2D6" style={styles.landscapeCardIcon} />
            <View>
              <Text style={styles.landscapeValue}>{calculatedTotalHours}h</Text>
              <Text style={styles.landscapeLabel}>Reading Time</Text>
            </View>
          </View>

          {/* Brown-Red Card */}
          <View style={[styles.landscapeCard, { backgroundColor: '#8D5A46' }]}>
            <Ionicons name="document-text" size={24} color="#E3BEB1" style={styles.landscapeCardIcon} />
            <View>
              <Text style={styles.landscapeValue}>{formattedPages}</Text>
              <Text style={styles.landscapeLabel}>Total Pages</Text>
            </View>
          </View>
        </View>

        {/* Monthly Activity chart */}
        <View style={styles.chartWrapper}>
          <BarChart />
        </View>

        {/* Reading History */}
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Reading History</Text>
            <TouchableOpacity>
              <Text style={styles.manageText}>Manage</Text>
            </TouchableOpacity>
          </View>

          {finishedBooks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No completed books yet</Text>
            </View>
          ) : (
            finishedBooks.map((book) => {
              const formattedDate = book.finishedDate
                ? new Date(book.finishedDate).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'long',
                  })
                : '12 June';

              return (
                <View key={book.id} style={styles.historyItemCard}>
                  <BookCover
                    title={book.title}
                    author={book.author}
                    coverColor={book.coverColor}
                    emoji={book.coverEmoji}
                    size="sm"
                  />
                  <View style={styles.historyItemDetails}>
                    <Text style={styles.historyItemTitle}>{book.title}</Text>
                    <Text style={styles.historyItemSub}>Finished on {formattedDate}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile Name</Text>
            <TextInput
              style={styles.modalInput}
              value={profileName}
              onChangeText={setProfileName}
              placeholder="Enter your name"
              placeholderTextColor="#A09E97"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]} 
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.saveBtn]} 
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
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
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  profileAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E6E3DC',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0D3B66',
  },
  profileSub: {
    fontSize: 12,
    color: '#7C7A74',
    marginTop: 4,
    fontWeight: '500',
  },
  editProfileBtn: {
    backgroundColor: '#0D3B66',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
  },
  editProfileText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  metricsSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardInfoCol: {
    flex: 1,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2B2A27',
  },
  summaryLabel: {
    fontSize: 10,
    color: '#7C7A74',
    marginTop: 2,
    fontWeight: '600',
  },
  badgeContainer: {
    justifyContent: 'center',
  },
  greenTextBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#E8F5E9',
  },
  greenBadgeText: {
    fontSize: 10,
    color: '#2E7D32',
    fontWeight: '700',
  },
  goldBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#FFF8E1',
    borderWidth: 1,
    borderColor: '#FFD54F',
  },
  goldBadgeText: {
    fontSize: 9,
    color: '#F57F17',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  landscapeCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  landscapeCard: {
    borderRadius: 14,
    padding: 16,
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  landscapeCardIcon: {
    marginRight: 12,
  },
  landscapeValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  landscapeLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
    fontWeight: '500',
  },
  chartWrapper: {
    marginTop: 20,
    width: '100%',
  },
  historySection: {
    marginTop: 24,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0D3B66',
  },
  manageText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4E9F8E',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    color: '#7C7A74',
    fontSize: 12,
  },
  historyItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  historyItemDetails: {
    marginLeft: 12,
    flex: 1,
  },
  historyItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0D3B66',
    fontFamily: 'serif',
  },
  historyItemSub: {
    fontSize: 11,
    color: '#7C7A74',
    marginTop: 4,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#FAF8F5',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0D3B66',
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEBE6',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 14,
    color: '#2B2A27',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalBtn: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  cancelBtn: {
    backgroundColor: '#EAE7E1',
  },
  cancelBtnText: {
    color: '#7C7A74',
    fontWeight: '600',
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: '#0D3B66',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
});
