import { create } from 'zustand';

export interface Book {
  id: string;
  title: string;
  author: string;
  status: 'in-progress' | 'to-read' | 'finished';
  totalPages: number;
  pagesRead: number;
  coverColor: string; // Gradient color or solid color key
  coverEmoji?: string;
  rating?: number;
  addedDate: string;
  finishedDate?: string;
  language?: 'arabic' | 'english' | 'french';
}

export interface ReadingSession {
  isActive: boolean;
  isRecording: boolean;
  elapsedTime: number; // in seconds
  bookId: string;
  chapter: string;
  pagesAdded: number;
  readingSpeed: number; // pages per hour
}

export interface ReadingStats {
  streak: number;
  bestStreak: number;
  totalBooksRead: number;
  goalBooks: number;
  totalPagesReadOffset: number; // virtual offset to match design's 2,410 pages read
  totalHoursOffset: number; // virtual offset to match design's 142h
  finishedThisMonth: number;
}

export interface UserProfile {
  name: string;
  joinedDate: string;
  avatarUrl: string;
}

interface ReadingState {
  books: Book[];
  activeSession: ReadingSession;
  stats: ReadingStats;
  profile: UserProfile;
  searchQuery: string;
  selectedFilter: 'All Books' | 'In Progress' | 'Arabic' | 'To Read' | 'Finished';
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedFilter: (filter: 'All Books' | 'In Progress' | 'Arabic' | 'To Read' | 'Finished') => void;
  
  startSession: (bookId: string) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  stopSession: () => void;
  resetSession: () => void;
  incrementPagesAdded: () => void;
  decrementPagesAdded: () => void;
  
  addBook: (book: Omit<Book, 'id' | 'addedDate'>) => void;
  updateBookProgress: (id: string, pages: number) => void;
  updateProfileName: (name: string) => void;
}

export const useReadingStore = create<ReadingState>((set) => ({
  books: [
    {
      id: '1',
      title: 'مقدمة ابن خلدون',
      author: 'ابن خلدون',
      status: 'in-progress',
      totalPages: 400,
      pagesRead: 180,
      coverColor: '#0F2C59',
      coverEmoji: '📜',
      addedDate: '2026-06-10',
      language: 'arabic'
    },
    {
      id: '2',
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      status: 'in-progress',
      totalPages: 300,
      pagesRead: 150,
      coverColor: '#D3AD7E',
      coverEmoji: '✨',
      rating: 4.9,
      addedDate: '2026-06-17',
      language: 'english'
    },
    {
      id: '3',
      title: 'Le Petit Prince',
      author: 'Antoine de Saint-Exupéry',
      status: 'finished',
      totalPages: 110,
      pagesRead: 110,
      coverColor: '#1A3C40',
      coverEmoji: '👑',
      rating: 4.8,
      addedDate: '2026-05-15',
      finishedDate: '2026-06-12',
      language: 'french'
    },
    {
      id: '4',
      title: 'Tales of the Alhambra',
      author: 'Washington Irving',
      status: 'finished',
      totalPages: 320,
      pagesRead: 320,
      coverColor: '#301B28',
      coverEmoji: '🏰',
      addedDate: '2026-04-10',
      finishedDate: '2026-06-05',
      language: 'english'
    },
    {
      id: '5',
      title: 'Desert Divers',
      author: 'Sven Lindqvist',
      status: 'finished',
      totalPages: 240,
      pagesRead: 240,
      coverColor: '#8D5A46',
      coverEmoji: '🐪',
      addedDate: '2026-03-01',
      finishedDate: '2026-05-28',
      language: 'english'
    }
  ],
  activeSession: {
    isActive: true,
    isRecording: true,
    elapsedTime: 2797, // 46 minutes and 37 seconds
    bookId: '2', // The Alchemist
    chapter: 'Part II: The Desert',
    pagesAdded: 12,
    readingSpeed: 42
  },
  stats: {
    streak: 12,
    bestStreak: 15,
    totalBooksRead: 24,
    goalBooks: 24,
    totalPagesReadOffset: 1610, // Added to local pages read (800) to get 2,410 total
    totalHoursOffset: 140, // Added to local hours to get 142h
    finishedThisMonth: 3
  },
  profile: {
    name: 'Amine Mansouri',
    joinedDate: 'January 2023',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?fit=crop&w=150&h=150'
  },
  searchQuery: '',
  selectedFilter: 'All Books',

  setSearchQuery: (query) => set({ searchQuery: query }),
  
  setSelectedFilter: (filter) => set({ selectedFilter: filter }),

  startSession: (bookId) => set((state) => ({
    activeSession: {
      ...state.activeSession,
      bookId,
      isActive: true,
      isRecording: true,
      elapsedTime: 0,
      pagesAdded: 0
    }
  })),

  pauseSession: () => set((state) => ({
    activeSession: {
      ...state.activeSession,
      isRecording: false
    }
  })),

  resumeSession: () => set((state) => ({
    activeSession: {
      ...state.activeSession,
      isRecording: true
    }
  })),

  resetSession: () => set((state) => ({
    activeSession: {
      ...state.activeSession,
      elapsedTime: 0,
      pagesAdded: 0
    }
  })),

  stopSession: () => set((state) => {
    const { bookId, pagesAdded, elapsedTime } = state.activeSession;
    const books = state.books.map((book) => {
      if (book.id === bookId) {
        const newPagesRead = Math.min(book.totalPages, book.pagesRead + pagesAdded);
        const newStatus = newPagesRead === book.totalPages ? 'finished' : book.status;
        const finishedDate = newStatus === 'finished' ? new Date().toISOString().split('T')[0] : book.finishedDate;
        return {
          ...book,
          pagesRead: newPagesRead,
          status: newStatus as 'in-progress' | 'to-read' | 'finished',
          finishedDate
        };
      }
      return book;
    });

    // Check if the current book transitioned to finished
    const wasFinished = state.books.find(b => b.id === bookId)?.status === 'finished';
    const isNowFinished = books.find(b => b.id === bookId)?.status === 'finished';
    const finishedIncrement = (!wasFinished && isNowFinished) ? 1 : 0;

    return {
      books,
      activeSession: {
        ...state.activeSession,
        isActive: false,
        isRecording: false,
        elapsedTime: 0,
        pagesAdded: 0
      },
      stats: {
        ...state.stats,
        totalBooksRead: state.stats.totalBooksRead + finishedIncrement,
        finishedThisMonth: state.stats.finishedThisMonth + finishedIncrement
      }
    };
  }),

  incrementPagesAdded: () => set((state) => ({
    activeSession: {
      ...state.activeSession,
      pagesAdded: state.activeSession.pagesAdded + 1
    }
  })),

  decrementPagesAdded: () => set((state) => ({
    activeSession: {
      ...state.activeSession,
      pagesAdded: Math.max(0, state.activeSession.pagesAdded - 1)
    }
  })),

  addBook: (newBookData) => set((state) => {
    const newBook: Book = {
      ...newBookData,
      id: Math.random().toString(36).substring(2, 9),
      addedDate: new Date().toISOString().split('T')[0]
    };
    return {
      books: [...state.books, newBook]
    };
  }),

  updateBookProgress: (id, pages) => set((state) => {
    const books = state.books.map((book) => {
      if (book.id === id) {
        const newPagesRead = Math.min(book.totalPages, pages);
        const newStatus = newPagesRead === book.totalPages ? 'finished' : book.status;
        const finishedDate = newStatus === 'finished' ? new Date().toISOString().split('T')[0] : book.finishedDate;
        return {
          ...book,
          pagesRead: newPagesRead,
          status: newStatus as 'in-progress' | 'to-read' | 'finished',
          finishedDate
        };
      }
      return book;
    });
    return { books };
  }),

  updateProfileName: (name) => set((state) => ({
    profile: {
      ...state.profile,
      name
    }
  }))
}));
