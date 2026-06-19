import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

interface BookCoverProps {
  title: string;
  author: string;
  coverColor?: string;
  emoji?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function BookCover({
  title,
  author,
  coverColor = '#D3AD7E',
  emoji = '📖',
  size = 'md',
}: BookCoverProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const width = isSm ? 60 : isLg ? 110 : 80;
  const height = isSm ? 90 : isLg ? 165 : 120;
  const fontSizeTitle = isSm ? 8 : isLg ? 13 : 10;
  const fontSizeAuthor = isSm ? 6 : isLg ? 10 : 8;
  const emojiSize = isSm ? 16 : isLg ? 32 : 24;

  return (
    <View style={[styles.container, { width, height, backgroundColor: coverColor }, styles.shadow]}>
      {/* 3D Book Spine Highlight */}
      <View style={styles.spine} />
      
      {/* Cover Content */}
      <View style={styles.content}>
        <Text style={[styles.emoji, { fontSize: emojiSize }]}>{emoji}</Text>
        <View style={styles.textContainer}>
          <Text 
            style={[styles.title, { fontSize: fontSizeTitle }]} 
            numberOfLines={2}
          >
            {title}
          </Text>
          <Text 
            style={[styles.author, { fontSize: fontSizeAuthor }]} 
            numberOfLines={1}
          >
            {author}
          </Text>
        </View>
      </View>
      
      {/* Subtle overlay for paper texture or lighting */}
      <View style={styles.overlay} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  spine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    zIndex: 2,
  },
  content: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  emoji: {
    marginTop: '15%',
  },
  textContainer: {
    alignItems: 'center',
    width: '100%',
    marginBottom: '10%',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: 'serif',
  },
  author: {
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
    textAlign: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    zIndex: 3,
    pointerEvents: 'none',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
});
