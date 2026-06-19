import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useReadingStore } from '@/store/reading-store';
import BookCover from '@/components/BookCover';

export default function SessionScreen() {
  const {
    books,
    activeSession,
    profile,
    pauseSession,
    resumeSession,
    stopSession,
    resetSession,
    incrementPagesAdded,
    decrementPagesAdded,
  } = useReadingStore();

  const [pulse, setPulse] = useState(true);

  // Sync timer with Zustand store
  useEffect(() => {
    let interval: any = null;
    if (activeSession.isActive && activeSession.isRecording) {
      interval = setInterval(() => {
        // Increment elapsed time directly in store or let local state track it.
        // To avoid excessive store dispatches, we can just update the store's elapsed time.
        // We'll update the store state.
        useReadingStore.setState((state) => ({
          activeSession: {
            ...state.activeSession,
            elapsedTime: state.activeSession.elapsedTime + 1,
          },
        }));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeSession.isActive, activeSession.isRecording]);

  // Pulse effect for "RECORDING" dot
  useEffect(() => {
    const pulseInterval = setInterval(() => {
      setPulse((prev) => !prev);
    }, 800);
    return () => clearInterval(pulseInterval);
  }, []);

  // Format seconds to HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  // Find currently selected book
  const activeBook = books.find((b) => b.id === activeSession.bookId) || books[1]; // default to The Alchemist
  const progressPercentage = Math.round((activeBook.pagesRead / activeBook.totalPages) * 100);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="arrow-back" size={24} color="#0D3B66" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Maqra</Text>
        <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Book Details section */}
        <View style={styles.bookInfoSection}>
          <BookCover
            title={activeBook.title}
            author={activeBook.author}
            coverColor={activeBook.coverColor}
            emoji={activeBook.coverEmoji}
            size="lg"
          />
          <Text style={styles.bookTitle}>{activeBook.title}</Text>
          <Text style={styles.bookAuthor}>{activeBook.author}</Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons key={star} name="star" size={16} color="#EE964B" style={styles.starIcon} />
              ))}
            </View>
            <Text style={styles.ratingText}>{activeBook.rating || '4.9'}</Text>
          </View>
        </View>

        {/* Current Reading card */}
        <View style={styles.readingProgressCard}>
          <View style={styles.progressCardHeader}>
            <Text style={styles.progressCardSub}>CURRENT READING</Text>
            <View style={styles.completedBadge}>
              <Text style={styles.completedBadgeText}>{progressPercentage}% Completed</Text>
            </View>
          </View>
          <Text style={styles.progressPagesText}>
            {activeBook.pagesRead} / {activeBook.totalPages} pages
          </Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressPercentage}%` }]} />
          </View>
        </View>

        {/* Active Session card */}
        <View style={styles.sessionCard}>
          <View style={styles.sessionCardHeader}>
            <Text style={styles.sessionCardTitle}>Session Active</Text>
            <View style={styles.recordingIndicator}>
              <View style={[styles.recordingDot, { opacity: pulse ? 1 : 0.2 }]} />
              <Text style={styles.recordingText}>RECORDING</Text>
            </View>
          </View>

          {/* Timer Display */}
          <Text style={styles.timerText}>{formatTime(activeSession.elapsedTime)}</Text>
          <Text style={styles.focusLabel}>Focusing on "{activeSession.chapter}"</Text>

          {/* Action Controls */}
          <View style={styles.controlsRow}>
            {/* Reset */}
            <TouchableOpacity style={styles.controlIconBtn} onPress={resetSession}>
              <Ionicons name="refresh-outline" size={20} color="#7C7A74" />
            </TouchableOpacity>

            {/* Play/Pause */}
            {activeSession.isRecording ? (
              <TouchableOpacity style={styles.playPauseBtn} onPress={pauseSession}>
                <Ionicons name="pause" size={28} color="#FFFFFF" style={{ marginLeft: 0 }} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.playPauseBtn} onPress={resumeSession}>
                <Ionicons name="play" size={28} color="#FFFFFF" style={{ marginLeft: 3 }} />
              </TouchableOpacity>
            )}

            {/* Stop */}
            <TouchableOpacity style={styles.controlIconBtn} onPress={stopSession}>
              <Ionicons name="square" size={16} color="#7C7A74" />
            </TouchableOpacity>
          </View>

          {/* Separator line */}
          <View style={styles.separator} />

          {/* Bottom modifier row */}
          <View style={styles.modifierRow}>
            {/* Pages Added */}
            <View style={styles.pagesAddedContainer}>
              <Text style={styles.modifierLabel}>Pages Added</Text>
              <View style={styles.counterControl}>
                <TouchableOpacity style={styles.counterBtn} onPress={decrementPagesAdded}>
                  <Ionicons name="remove-circle-outline" size={22} color="#4E9F8E" />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{activeSession.pagesAdded}</Text>
                <TouchableOpacity style={styles.counterBtn} onPress={incrementPagesAdded}>
                  <Ionicons name="add-circle-outline" size={22} color="#4E9F8E" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Status */}
            <View style={styles.statusBadgeContainer}>
              <Text style={styles.modifierLabel}>Status</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusBadgeText}>In Progress</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Small Bottom Cards Row */}
        <View style={styles.bottomStatsRow}>
          {/* Card 1: Speed */}
          <View style={[styles.bottomStatCard, { backgroundColor: '#EBF6F3' }]}>
            <View style={[styles.bottomStatIconBg, { backgroundColor: '#D2ECE5' }]}>
              <Ionicons name="speedometer-outline" size={18} color="#4E9F8E" />
            </View>
            <Text style={styles.bottomStatLabel}>Reading Speed</Text>
            <Text style={[styles.bottomStatValue, { color: '#3C7A6D' }]}>
              {activeSession.readingSpeed} pgs/hr
            </Text>
          </View>

          {/* Card 2: Streak */}
          <View style={[styles.bottomStatCard, { backgroundColor: '#FDF0EC' }]}>
            <View style={[styles.bottomStatIconBg, { backgroundColor: '#FAD9CF' }]}>
              <Ionicons name="flame-outline" size={18} color="#E07A5F" />
            </View>
            <Text style={styles.bottomStatLabel}>Streak</Text>
            <Text style={[styles.bottomStatValue, { color: '#C86246' }]}>12 days</Text>
          </View>
        </View>
      </ScrollView>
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
  bookInfoSection: {
    alignItems: 'center',
    marginTop: 24,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0D3B66',
    fontFamily: 'serif',
    marginTop: 16,
    textAlign: 'center',
  },
  bookAuthor: {
    fontSize: 13,
    color: '#7C7A74',
    marginTop: 4,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  starsRow: {
    flexDirection: 'row',
    marginRight: 6,
  },
  starIcon: {
    marginRight: 1,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7C7A74',
  },
  readingProgressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  progressCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressCardSub: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7C7A74',
    letterSpacing: 0.5,
  },
  completedBadge: {
    backgroundColor: '#E2ECE9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#3C7A6D',
  },
  progressPagesText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0D3B66',
    marginTop: 8,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F3F2EE',
    borderRadius: 4,
    width: '100%',
    marginTop: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4E9F8E',
    borderRadius: 4,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EDEBE6',
  },
  sessionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  sessionCardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C86246',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E07A5F',
    marginRight: 6,
  },
  recordingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#E07A5F',
    letterSpacing: 0.5,
  },
  timerText: {
    fontSize: 38,
    fontWeight: '800',
    color: '#0D3B66',
    marginTop: 16,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    letterSpacing: 1.5,
  },
  focusLabel: {
    fontSize: 12,
    color: '#7C7A74',
    marginTop: 6,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '70%',
    marginTop: 20,
  },
  controlIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  playPauseBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#0D3B66',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  separator: {
    height: 1,
    backgroundColor: '#EDEBE6',
    width: '100%',
    marginVertical: 18,
  },
  modifierRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  pagesAddedContainer: {
    flex: 1.2,
  },
  statusBadgeContainer: {
    flex: 0.8,
    alignItems: 'flex-end',
  },
  modifierLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#7C7A74',
    marginBottom: 6,
  },
  counterControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterBtn: {
    padding: 2,
  },
  counterValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2B2A27',
    marginHorizontal: 10,
  },
  statusBadge: {
    backgroundColor: '#FDF0EC',
    paddingHorizontal: 12,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C86246',
  },
  bottomStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  bottomStatCard: {
    borderRadius: 14,
    padding: 14,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  bottomStatIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  bottomStatLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#7C7A74',
  },
  bottomStatValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
});
