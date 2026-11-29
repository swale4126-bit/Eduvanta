// Dedicated Embedded In-App PDF Textbook Reader Screen
// Implements full-screen, authentic Ethiopian Ministry of Education Textbook reading
// Vector-perfect formula, diagram, table, layout, page navigation, themes, zoom, bookmarks, and ToC

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  StatusBar,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import {
  textbookApi,
  TextbookDetails,
  TextbookBookmark,
  TextbookHighlight,
} from '../../src/services/api/textbookApi';
import { textbookStorage } from '../../src/services/storage/textbookStorage';
import { resolveApiBaseUrl } from '../../src/services/api/apiClient';
import { createTextbookReaderStyles } from './[subjectId].styles';

let NativeWebView: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  NativeWebView = require('react-native-webview').WebView;
} catch {
  NativeWebView = null;
}

type ReadingTheme = 'original' | 'light' | 'sepia' | 'dark';

const THEME_CONFIGS: Record<ReadingTheme, { bg: string; text: string; label: string; dot: string; filter: string }> = {
  original: {
    bg: '#FFFFFF',
    text: '#0F172A',
    label: 'Original',
    dot: '#E2E8F0',
    filter: 'none',
  },
  light: {
    bg: '#F8FAFC',
    text: '#0F172A',
    label: 'Light',
    dot: '#F1F5F9',
    filter: 'brightness(0.98)',
  },
  sepia: {
    bg: '#FBF0D9',
    text: '#433422',
    label: 'Sepia',
    dot: '#F6E0B5',
    filter: 'sepia(0.55) contrast(0.92) brightness(0.96)',
  },
  dark: {
    bg: '#0F172A',
    text: '#F8FAFC',
    label: 'Dark',
    dot: '#1E293B',
    filter: 'invert(0.92) hue-rotate(180deg) brightness(0.95)',
  },
};

export default function EmbeddedTextbookReaderScreen() {
  const { subjectId, initialPage, examId, type } = useLocalSearchParams<{
    subjectId?: string;
    initialPage?: string;
    examId?: string;
    type?: 'paper' | 'solution';
  }>();

  const { theme } = useThemeStore();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [textbook, setTextbook] = useState<TextbookDetails | null>(null);

  const [fullscreen, setFullscreen] = useState(false);
  const [readingMode, setReadingMode] = useState<'scroll' | 'single'>('scroll');
  const [readingTheme, setReadingTheme] = useState<ReadingTheme>('original');
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [currentPage, setCurrentPage] = useState<number>(initialPage ? parseInt(initialPage, 10) : 1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Modals & Navigation
  const [showToC, setShowToC] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showPageJumper, setShowPageJumper] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageJumperInput, setPageJumperInput] = useState('');
  const [newNoteText, setNewNoteText] = useState('');

  const [bookmarks, setBookmarks] = useState<TextbookBookmark[]>([]);
  const [highlights, setHighlights] = useState<TextbookHighlight[]>([]);
  const [webViewError, setWebViewError] = useState<string | null>(null);
  const [webViewKey, setWebViewKey] = useState<number>(0);

  const webViewRef = useRef<any>(null);
  const scrollSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollSaveTimerRef.current) {
        clearTimeout(scrollSaveTimerRef.current);
      }
    };
  }, []);

  const themeColors = THEME_CONFIGS[readingTheme];
  const styles = useMemo(
    () => createTextbookReaderStyles(theme, themeColors.bg, themeColors.text),
    [theme, themeColors]
  );

  // Load Textbook or Exam PDF Details
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        if (examId) {
          const isSolution = type === 'solution';
          const title = isSolution
            ? 'National Entrance Examination — Verified Solution Booklet'
            : 'National University Entrance Examination — Question Paper';
          setTextbook({
            id: `exam-${examId}`,
            subjectId: examId,
            title,
            gradeLevel: 12,
            totalPages: 48,
            fileSizeBytes: 18500000,
            editionYear: 'Official National Examination Archive (2014–2018 E.C.)',
            tableOfContents: [
              { unitNumber: 1, title: 'Section 1: General Directions & Questions 1–25', startPage: 1 },
              { unitNumber: 2, title: 'Section 2: Questions 26–50', startPage: 14 },
              { unitNumber: 3, title: 'Section 3: Questions 51–75', startPage: 28 },
              { unitNumber: 4, title: 'Section 4: Questions 76–100', startPage: 40 },
            ],
            subject: {
              id: examId,
              name: 'Entrance Examination',
              code: 'EUEE',
              colorHex: '#3B82F6',
              stream: 'GENERAL',
              grade: { level: 12, name: 'Grade 12' },
            },
          });
          setTotalPages(48);
        } else if (subjectId) {
          // 1. Instant Cache Check (0ms cold start)
          const cachedMeta = await textbookStorage.getCachedMetadata<TextbookDetails>(subjectId);
          if (cachedMeta) {
            setTextbook(cachedMeta);
            const fmOffset = cachedMeta.frontMatterPages || 0;
            const initialP = initialPage
              ? parseInt(initialPage, 10) + fmOffset
              : cachedMeta.userProgress?.lastReadPage || 1;
            setCurrentPage(initialP);
            setTotalPages(cachedMeta.totalPages || 337);
            if (cachedMeta.userProgress?.preferredTheme && THEME_CONFIGS[cachedMeta.userProgress.preferredTheme as ReadingTheme]) {
              setReadingTheme(cachedMeta.userProgress.preferredTheme as ReadingTheme);
            }
            if (cachedMeta.bookmarks) setBookmarks(cachedMeta.bookmarks);
            if (cachedMeta.highlights) setHighlights(cachedMeta.highlights);
            setLoading(false);
          }

          // 2. Fetch or update in background / first time
          try {
            const data = await textbookApi.fetchTextbookBySubject(subjectId);
            setTextbook(data);
            await textbookStorage.saveCachedMetadata(subjectId, data);
            const fmOffset = data.frontMatterPages || 0;
            const initialP = initialPage
              ? parseInt(initialPage, 10) + fmOffset
              : data.userProgress?.lastReadPage || 1;
            setCurrentPage(initialP);
            setTotalPages(data.totalPages || 337);

            if (data.userProgress?.preferredTheme && THEME_CONFIGS[data.userProgress.preferredTheme as ReadingTheme]) {
              setReadingTheme(data.userProgress.preferredTheme as ReadingTheme);
            }
            if (data.bookmarks) setBookmarks(data.bookmarks);
            if (data.highlights) setHighlights(data.highlights);
          } catch (fetchErr: any) {
            if (!cachedMeta) {
              throw fetchErr;
            }
          }
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to load textbook');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [subjectId, examId, type, initialPage]);

  // Persist Reading Progress
  const persistProgress = useCallback(
    async (page: number, selectedTheme: ReadingTheme) => {
      if (!textbook) return;
      try {
        await textbookApi.saveProgress(textbook.id, {
          lastReadPage: page,
          preferredTheme: selectedTheme,
          zoomLevel,
        });
      } catch {
        // Silently preserve offline
      }
    },
    [textbook, zoomLevel]
  );

  // Jump to specific page
  const handlePageChange = useCallback(
    (newPage: number) => {
      if (!textbook) return;
      const clamped = Math.max(1, Math.min(newPage, totalPages));
      setCurrentPage(clamped);
      persistProgress(clamped, readingTheme);

      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`
          if (window.jumpToPage) {
            window.jumpToPage(${clamped});
          }
          true;
        `);
      }
    },
    [textbook, totalPages, persistProgress, readingTheme]
  );

  // Zoom controls
  const handleZoomChange = (delta: number) => {
    const nextZoom = Math.max(0.7, Math.min(2.5, Math.round((zoomLevel + delta) * 10) / 10));
    setZoomLevel(nextZoom);
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (window.setZoom) {
          window.setZoom(${nextZoom});
        }
        true;
      `);
    }
  };

  // Theme change
  const handleThemeChange = (newTheme: ReadingTheme) => {
    setReadingTheme(newTheme);
    persistProgress(currentPage, newTheme);
    const filter = THEME_CONFIGS[newTheme].filter;
    const bg = THEME_CONFIGS[newTheme].bg;
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (window.setThemeFilter) {
          window.setThemeFilter('${filter}', '${bg}');
        }
        true;
      `);
    }
  };

  // Switch between vertical continuous scrolling and single-page mode
  const handleReadingModeChange = (nextMode: 'scroll' | 'single') => {
    if (nextMode === readingMode) return;
    setReadingMode(nextMode);
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (window.setReadingMode) {
          window.setReadingMode('${nextMode}');
        }
        true;
      `);
    }
  };

  // Real printed book page mapping (excludes front cover & table of contents pages)
  const frontMatterPages = textbook?.frontMatterPages ?? 0;
  const totalBookPages = totalPages > frontMatterPages ? totalPages - frontMatterPages : Math.max(1, totalPages);
  const toBookPage = (pdfPage: number) => pdfPage - frontMatterPages;
  const toPdfPage = (bookPage: number) => Math.max(1, Math.min(totalPages, bookPage + frontMatterPages));
  const formatPageLabel = (pdfPage: number) => {
    if (frontMatterPages > 0 && pdfPage <= frontMatterPages) {
      return '';
    }
    return `Page ${pdfPage - frontMatterPages} of ${totalBookPages}`;
  };
  const formatShortPageBadge = (pdfPage: number) => {
    if (frontMatterPages > 0 && pdfPage <= frontMatterPages) {
      return '';
    }
    return `Page ${pdfPage - frontMatterPages}`;
  };

  // Toggle Bookmark
  const isCurrentPageBookmarked = bookmarks.some((b) => b.pageNumber === currentPage);
  const handleToggleBookmark = async () => {
    if (!textbook) return;
    const existing = bookmarks.find((b) => b.pageNumber === currentPage);
    if (existing) {
      await textbookApi.deleteBookmark(textbook.id, existing.id);
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
    } else {
      const label = formatShortPageBadge(currentPage);
      const created = await textbookApi.addBookmark(textbook.id, currentPage, label);
      setBookmarks((prev) => [...prev, created]);
    }
  };

  // Add Note
  const handleAddNote = async () => {
    if (!textbook || !newNoteText.trim()) return;
    const created = await textbookApi.addHighlight(textbook.id, {
      pageNumber: currentPage,
      noteText: newNoteText.trim(),
      colorHex: '#FDE047',
    });
    setHighlights((prev) => [...prev, created]);
    setNewNoteText('');
    setShowNoteModal(false);
  };

  // Determine stable Viewer URL (prevents reload when flipping pages/changing theme)
  const baseApiUrl = resolveApiBaseUrl();
  const cleanId = (textbook?.id || subjectId || examId || 'MATH').replace(/^tb-offline-/, '').trim();
  const initialPageRef = useRef<number | null>(null);
  const initialThemeRef = useRef<ReadingTheme | null>(null);
  const initialModeRef = useRef<'scroll' | 'single'>('scroll');
  const initialOffsetRef = useRef<number | null>(null);

  if (!loading && initialPageRef.current === null) {
    initialPageRef.current = currentPage;
    initialThemeRef.current = readingTheme;
    initialOffsetRef.current = frontMatterPages;
  }

  const viewerUrl = useMemo(() => {
    const startP = initialPageRef.current ?? currentPage ?? 1;
    const startT = initialThemeRef.current ?? readingTheme ?? 'original';
    const startM = initialModeRef.current;
    const startO = initialOffsetRef.current ?? frontMatterPages ?? 0;
    return `${baseApiUrl}/textbooks/${cleanId}/viewer?page=${startP}&theme=${startT}&zoom=1.0&mode=${startM}&offset=${startO}`;
  }, [baseApiUrl, cleanId, webViewKey]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 14, color: theme.colors.textSecondary, fontWeight: '700', fontSize: 14 }}>
          Opening Official Ethiopian Textbook…
        </Text>
        <Text style={{ marginTop: 4, color: theme.colors.textMuted, fontSize: 12 }}>
          Preparing Ministry of Education vector pages
        </Text>
      </View>
    );
  }

  if (error || !textbook) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ fontSize: 32, marginBottom: 12 }}>📖</Text>
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.error, textAlign: 'center' }}>
          {error || 'Textbook not available'}
        </Text>
        <Pressable
          style={{ marginTop: 20, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: theme.colors.primary, borderRadius: 8 }}
          onPress={() => router.back()}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>← Return to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden={fullscreen} barStyle={readingTheme === 'dark' ? 'light-content' : 'dark-content'} />

      {/* Top Header Navigation (Hidden in Fullscreen Mode) */}
      {!fullscreen && (
        <View style={[styles.topHeader, { paddingTop: Math.max(insets.top + 6, 36) }]}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {textbook.title}
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {textbook.editionYear} • {totalBookPages} Pages
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={[styles.iconButton, showSearch && styles.iconButtonActive]}
              onPress={() => setShowSearch((prev) => !prev)}
            >
              <Ionicons
                name="search"
                size={20}
                color={showSearch ? '#FFFFFF' : theme.colors.textPrimary}
              />
            </Pressable>

            <Pressable
              style={[styles.iconButton, isCurrentPageBookmarked && styles.iconButtonActive]}
              onPress={handleToggleBookmark}
            >
              <Ionicons
                name={isCurrentPageBookmarked ? 'star' : 'star-outline'}
                size={20}
                color={isCurrentPageBookmarked ? '#FFFFFF' : theme.colors.textPrimary}
              />
            </Pressable>

            <Pressable style={styles.iconButton} onPress={() => setShowBookmarks(true)}>
              <Ionicons name="bookmarks-outline" size={20} color={theme.colors.textPrimary} />
            </Pressable>

            <Pressable style={styles.iconButton} onPress={() => setShowToC(true)}>
              <Ionicons name="list" size={22} color={theme.colors.textPrimary} />
            </Pressable>
          </View>
        </View>
      )}

      {/* Search Input Bar (Expandable) */}
      {!fullscreen && showSearch && (
        <View style={styles.searchBarContainer}>
          <Text style={{ fontSize: 14 }}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search textbook topics, keywords…"
            placeholderTextColor={theme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          <Pressable style={styles.searchCloseBtn} onPress={() => setShowSearch(false)}>
            <Text style={{ color: theme.colors.textSecondary, fontWeight: '700' }}>✕</Text>
          </Pressable>
        </View>
      )}

      {/* Primary In-App PDF Canvas Viewer (100% Full-Screen Authentic Page View) */}
      <View style={styles.viewerArea}>
        {webViewError ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <Text style={{ fontSize: 36, marginBottom: 12 }}>📖</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: themeColors.text, textAlign: 'center', marginBottom: 6 }}>
              Unable to Open Textbook Page
            </Text>
            <Text style={{ fontSize: 12, color: theme.colors.textSecondary, textAlign: 'center', marginBottom: 18 }}>
              {webViewError}
            </Text>
            <Pressable
              style={{
                paddingHorizontal: 22,
                paddingVertical: 12,
                backgroundColor: theme.colors.primary,
                borderRadius: 10,
              }}
              onPress={() => {
                setWebViewError(null);
                setWebViewKey((k) => k + 1);
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>↻ Reload Textbook</Text>
            </Pressable>
          </View>
        ) : NativeWebView ? (
          <NativeWebView
            key={webViewKey}
            ref={webViewRef}
            source={{ uri: viewerUrl }}
            style={styles.webView}
            originWhitelist={['*']}
            allowFileAccess={true}
            mixedContentMode="always"
            scalesPageToFit={true}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            cacheEnabled={true}
            androidLayerType="hardware"
            startInLoadingState={true}
            renderLoading={() => (
              <View style={{ position: 'absolute', inset: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: themeColors.bg }}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{ marginTop: 12, color: themeColors.text, fontWeight: '600', fontSize: 13 }}>
                  Opening Official Ethiopian Textbook…
                </Text>
              </View>
            )}
            onError={(syntheticEvent: any) => {
              const desc = syntheticEvent?.nativeEvent?.description || 'Connection to textbook server failed';
              console.warn('WebView error:', desc);
              setWebViewError(`${desc} (${viewerUrl})`);
            }}
            onHttpError={(syntheticEvent: any) => {
              const code = syntheticEvent?.nativeEvent?.statusCode;
              console.warn('WebView HTTP error:', code);
              if (code && code >= 400) {
                setWebViewError(`HTTP Error ${code} while loading textbook.`);
              }
            }}
            onMessage={(event: any) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'TOGGLE_CONTROLS') {
                  setFullscreen((prev) => !prev);
                } else if (data.type === 'PAGE_RENDERED' || data.type === 'PAGE_INFO') {
                  if (data.page) {
                    setCurrentPage(data.page);
                    if (data.type === 'PAGE_INFO') {
                      if (scrollSaveTimerRef.current) clearTimeout(scrollSaveTimerRef.current);
                      scrollSaveTimerRef.current = setTimeout(() => {
                        persistProgress(data.page, readingTheme);
                      }, 1500);
                    }
                  }
                  if (data.totalPages) setTotalPages(data.totalPages);
                } else if (data.type === 'DOC_LOADED') {
                  if (data.totalPages) setTotalPages(data.totalPages);
                }
              } catch {
                // Ignore raw messages
              }
            }}
          />
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ marginTop: 12, color: themeColors.text }}>Loading in-app textbook engine…</Text>
          </View>
        )}
      </View>

      {/* Bottom Controls Bar (Hidden in Fullscreen Mode) */}
      {!fullscreen && (
        <View
          style={[
            styles.bottomDock,
            {
              paddingBottom:
                Platform.OS === 'android' ? Math.max(insets.bottom + 8, 48) : Math.max(insets.bottom + 8, 16),
            },
          ]}
        >
          {/* Mode Toggle + Page Turn & Direct Jump Bar */}
          <View style={styles.controlsBar}>
            <View style={styles.modeSwitch}>
              <Pressable
                style={[styles.modeOption, readingMode === 'scroll' && styles.modeOptionActive]}
                onPress={() => handleReadingModeChange('scroll')}
              >
                <Text
                  style={[
                    styles.modeOptionText,
                    readingMode === 'scroll' && styles.modeOptionTextActive,
                  ]}
                >
                  Scroll
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modeOption, readingMode === 'single' && styles.modeOptionActive]}
                onPress={() => handleReadingModeChange('single')}
              >
                <Text
                  style={[
                    styles.modeOptionText,
                    readingMode === 'single' && styles.modeOptionTextActive,
                  ]}
                >
                  1-Page
                </Text>
              </Pressable>
            </View>

            <View style={styles.paginationRow}>
              {/* Previous Page Button */}
              <Pressable
                style={[styles.pageNavButton, currentPage <= 1 && styles.pageNavDisabled]}
                disabled={currentPage <= 1}
                onPress={() => handlePageChange(currentPage - 1)}
              >
                <Ionicons name="chevron-back" size={16} color={theme.colors.textPrimary} />
              </Pressable>

              {/* Current Page Indicator (Tap to open quick jump modal) */}
              <Pressable
                style={{ paddingHorizontal: 10, paddingVertical: 5, backgroundColor: theme.colors.surface, borderRadius: 6 }}
                onPress={() => {
                  const bookP = toBookPage(currentPage);
                  setPageJumperInput(bookP > 0 ? String(bookP) : '1');
                  setShowPageJumper(true);
                }}
              >
                <Text style={styles.pageIndicatorText}>
                  {formatPageLabel(currentPage) ? `${formatPageLabel(currentPage)} ▾` : 'Go to Page ▾'}
                </Text>
              </Pressable>

              {/* Next Page Button */}
              <Pressable
                style={[styles.pageNavButton, currentPage >= totalPages && styles.pageNavDisabled]}
                disabled={currentPage >= totalPages}
                onPress={() => handlePageChange(currentPage + 1)}
              >
                <Ionicons name="chevron-forward" size={16} color={theme.colors.textPrimary} />
              </Pressable>
            </View>
          </View>

          {/* Theme Palette, Zoom, Note & Fullscreen Bar */}
          <View style={styles.themeSelectorBar}>
            <View style={styles.themeDotsRow}>
              {(Object.keys(THEME_CONFIGS) as ReadingTheme[]).map((thm) => (
                <Pressable
                  key={thm}
                  style={[
                    styles.themeDot,
                    { backgroundColor: THEME_CONFIGS[thm].dot },
                    readingTheme === thm && styles.themeDotActive,
                  ]}
                  onPress={() => handleThemeChange(thm)}
                />
              ))}
            </View>

            {/* Zoom Controls */}
            <View style={styles.zoomControls}>
              <Pressable style={styles.zoomButton} onPress={() => handleZoomChange(-0.15)}>
                <Text style={styles.zoomText}>-</Text>
              </Pressable>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.textSecondary }}>
                {Math.round(zoomLevel * 100)}%
              </Text>
              <Pressable style={styles.zoomButton} onPress={() => handleZoomChange(0.15)}>
                <Text style={styles.zoomText}>+</Text>
              </Pressable>
            </View>

            {/* Note & Fullscreen Triggers */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Pressable
                style={styles.compactToolButton}
                onPress={() => setShowNoteModal(true)}
              >
                <Ionicons name="create-outline" size={15} color={theme.colors.textPrimary} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.textPrimary }}>Note</Text>
              </Pressable>

              <Pressable
                style={styles.compactToolButton}
                onPress={() => setFullscreen(true)}
              >
                <Ionicons name="expand-outline" size={15} color={theme.colors.textPrimary} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.textPrimary }}>Full</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Table of Contents Drawer Modal (☰) */}
      <Modal visible={showToC} animationType="slide" transparent={true} onRequestClose={() => setShowToC(false)}>
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Table of Contents</Text>
              <Pressable onPress={() => setShowToC(false)}>
                <Text style={styles.drawerCloseText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {textbook.tableOfContents && textbook.tableOfContents.length > 0 ? (
                textbook.tableOfContents.map((unit) => (
                  <View key={unit.unitNumber} style={{ marginBottom: 12 }}>
                    <Pressable
                      style={styles.drawerItem}
                      onPress={() => {
                        setShowToC(false);
                        handlePageChange(toPdfPage(unit.startPage));
                      }}
                    >
                      <View style={styles.drawerItemLeft}>
                        <Text style={styles.drawerItemUnit}>Unit {unit.unitNumber}</Text>
                        <Text style={styles.drawerItemTitle}>{unit.title}</Text>
                      </View>
                      <View style={styles.drawerPageBadge}>
                        <Text style={styles.drawerPageBadgeText}>p. {unit.startPage} →</Text>
                      </View>
                    </Pressable>

                    {/* Sub-topics */}
                    {unit.topics && unit.topics.map((t, tidx) => (
                      <Pressable
                        key={tidx}
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          paddingVertical: 8,
                          paddingLeft: 16,
                          paddingRight: 8,
                          borderBottomWidth: 0.5,
                          borderBottomColor: theme.colors.border,
                        }}
                        onPress={() => {
                          setShowToC(false);
                          handlePageChange(toPdfPage(t.page));
                        }}
                      >
                        <Text style={{ fontSize: 13, color: theme.colors.textSecondary, flex: 1 }}>
                          • {t.title}
                        </Text>
                        <Text style={{ fontSize: 11, color: theme.colors.primary, fontWeight: '700' }}>
                          p. {t.page}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ))
              ) : (
                <Text style={styles.emptyDrawerText}>No Table of Contents available.</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Page Jumper Modal */}
      <Modal visible={showPageJumper} animationType="fade" transparent={true} onRequestClose={() => setShowPageJumper(false)}>
        <View style={styles.drawerOverlay}>
          <View style={styles.pageJumperCard}>
            <Text style={styles.pageJumperTitle}>Jump to Page</Text>
            <Text style={styles.pageJumperSubtitle}>
              Enter book page number (1 to {totalBookPages})
            </Text>

            {frontMatterPages > 0 && (
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
                <Pressable
                  style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, backgroundColor: theme.colors.surfaceSubtle }}
                  onPress={() => {
                    handlePageChange(1);
                    setShowPageJumper(false);
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.textPrimary }}>Cover & ToC</Text>
                </Pressable>
                <Pressable
                  style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, backgroundColor: theme.colors.surfaceSubtle }}
                  onPress={() => {
                    handlePageChange(toPdfPage(1));
                    setShowPageJumper(false);
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.primary }}>Book Page 1</Text>
                </Pressable>
              </View>
            )}

            <TextInput
              style={styles.pageJumperInput}
              keyboardType="number-pad"
              value={pageJumperInput}
              onChangeText={setPageJumperInput}
              autoFocus={true}
              selectTextOnFocus={true}
            />

            <View style={styles.pageJumperActions}>
              <Pressable style={styles.pageJumperBtnCancel} onPress={() => setShowPageJumper(false)}>
                <Text style={{ color: theme.colors.textSecondary, fontWeight: '700' }}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.pageJumperBtnConfirm}
                onPress={() => {
                  const p = parseInt(pageJumperInput, 10);
                  if (!isNaN(p)) {
                    handlePageChange(toPdfPage(p));
                  }
                  setShowPageJumper(false);
                }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Go to Page</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bookmarks Drawer Modal (📑) */}
      <Modal visible={showBookmarks} animationType="slide" transparent={true} onRequestClose={() => setShowBookmarks(false)}>
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Saved Bookmarks ({bookmarks.length})</Text>
              <Pressable onPress={() => setShowBookmarks(false)}>
                <Text style={styles.drawerCloseText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {bookmarks.length > 0 ? (
                bookmarks.map((b) => (
                  <Pressable
                    key={b.id}
                    style={styles.drawerItem}
                    onPress={() => {
                      setShowBookmarks(false);
                      handlePageChange(b.pageNumber);
                    }}
                  >
                    <View style={styles.drawerItemLeft}>
                      <Text style={styles.drawerItemTitle}>{b.title || formatShortPageBadge(b.pageNumber)}</Text>
                      <Text style={{ fontSize: 11, color: theme.colors.textMuted, marginTop: 2 }}>
                        Bookmarked page
                      </Text>
                    </View>
                    <View style={styles.drawerPageBadge}>
                      <Text style={styles.drawerPageBadgeText}>{formatShortPageBadge(b.pageNumber)} →</Text>
                    </View>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.emptyDrawerText}>No bookmarks saved yet. Tap ★ to bookmark any page.</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Personal Note Modal (✏️) */}
      <Modal visible={showNoteModal} animationType="fade" transparent={true} onRequestClose={() => setShowNoteModal(false)}>
        <View style={styles.drawerOverlay}>
          <View style={styles.noteModalCard}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Personal Note for {formatShortPageBadge(currentPage)}</Text>
              <Pressable onPress={() => setShowNoteModal(false)}>
                <Text style={styles.drawerCloseText}>✕</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.noteInput}
              placeholder="Write personal textbook notes, key formulas, or exam tips…"
              placeholderTextColor={theme.colors.textMuted}
              multiline={true}
              numberOfLines={4}
              value={newNoteText}
              onChangeText={setNewNoteText}
            />

            <Pressable style={styles.noteSubmitButton} onPress={handleAddNote}>
              <Text style={styles.noteSubmitText}>Save Note</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
