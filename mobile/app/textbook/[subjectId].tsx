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
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useThemeStore } from '../../src/store/useThemeStore';
import {
  textbookApi,
  TextbookDetails,
  TextbookBookmark,
  TextbookHighlight,
} from '../../src/services/api/textbookApi';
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

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [textbook, setTextbook] = useState<TextbookDetails | null>(null);

  const [fullscreen, setFullscreen] = useState(false);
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

  const webViewRef = useRef<any>(null);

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
          const data = await textbookApi.fetchTextbookBySubject(subjectId);
          setTextbook(data);
          const initialP = initialPage ? parseInt(initialPage, 10) : data.userProgress?.lastReadPage || 1;
          setCurrentPage(initialP);
          setTotalPages(data.totalPages || 337);

          if (data.userProgress?.preferredTheme && THEME_CONFIGS[data.userProgress.preferredTheme as ReadingTheme]) {
            setReadingTheme(data.userProgress.preferredTheme as ReadingTheme);
          }
          if (data.bookmarks) setBookmarks(data.bookmarks);
          if (data.highlights) setHighlights(data.highlights);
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

  // Toggle Bookmark
  const isCurrentPageBookmarked = bookmarks.some((b) => b.pageNumber === currentPage);
  const handleToggleBookmark = async () => {
    if (!textbook) return;
    const existing = bookmarks.find((b) => b.pageNumber === currentPage);
    if (existing) {
      await textbookApi.deleteBookmark(textbook.id, existing.id);
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
    } else {
      const created = await textbookApi.addBookmark(textbook.id, currentPage, `Page ${currentPage}`);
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

  // Determine PDF Source URL
  const pdfStreamUrl = useMemo(() => {
    if (examId) {
      return textbookApi.getExamPdfStreamUrl(examId, type || 'paper');
    }
    if (textbook) {
      return textbookApi.getPdfStreamUrl(textbook.id);
    }
    return '';
  }, [textbook, examId, type]);

  // URLs for PDF.js engine
  const baseApiUrl = resolveApiBaseUrl();
  const pdfJsScriptUrl = `${baseApiUrl}/static/pdfjs/pdf.min.js`;
  const pdfWorkerScriptUrl = `${baseApiUrl}/static/pdfjs/pdf.worker.min.js`;

  // HTML content for high-fidelity embedded in-app PDF rendering
  const pdfViewerHtml = useMemo(() => {
    const currentFilter = THEME_CONFIGS[readingTheme].filter;
    const currentBg = THEME_CONFIGS[readingTheme].bg;
    const currentText = THEME_CONFIGS[readingTheme].text;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
          <style>
            * {
              box-sizing: border-box;
              -webkit-tap-highlight-color: transparent;
            }
            html, body {
              margin: 0;
              padding: 0;
              width: 100%;
              height: 100%;
              overflow: hidden;
              background-color: ${currentBg};
              color: ${currentText};
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              user-select: none;
              -webkit-user-select: none;
            }
            #viewport {
              width: 100%;
              height: 100%;
              overflow: auto;
              -webkit-overflow-scrolling: touch;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: flex-start;
              padding: 8px;
            }
            #page-wrapper {
              position: relative;
              margin: 4px auto 16px auto;
              box-shadow: 0 4px 18px rgba(0,0,0,0.18);
              border-radius: 4px;
              overflow: hidden;
              background-color: #FFFFFF;
              filter: ${currentFilter};
              transition: filter 0.2s ease;
            }
            canvas {
              display: block;
              width: 100%;
              height: auto;
            }
            #loading-overlay {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              background: rgba(15, 23, 42, 0.88);
              color: #FFFFFF;
              padding: 16px 24px;
              border-radius: 12px;
              text-align: center;
              font-size: 13px;
              font-weight: 600;
              z-index: 100;
              box-shadow: 0 4px 20px rgba(0,0,0,0.25);
            }
            .spinner {
              width: 28px;
              height: 28px;
              border: 3px solid rgba(255,255,255,0.25);
              border-top-color: #38BDF8;
              border-radius: 50%;
              margin: 0 auto 10px auto;
              animation: spin 0.8s linear infinite;
            }
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          </style>
          <script src="${pdfJsScriptUrl}"></script>
        </head>
        <body>
          <div id="viewport">
            <div id="loading-overlay">
              <div class="spinner"></div>
              <div id="loading-text">Loading Page ${currentPage}…</div>
            </div>
            <div id="page-wrapper">
              <canvas id="pdf-canvas"></canvas>
            </div>
          </div>

          <script>
            // Ensure pdfjsLib is loaded with fallback to CDN if local bundle has not finished
            function initEngine() {
              if (typeof pdfjsLib === 'undefined') {
                var s = document.createElement('script');
                s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
                s.onload = onEngineReady;
                document.head.appendChild(s);
              } else {
                onEngineReady();
              }
            }

            let pdfDoc = null;
            let currentPageNum = ${currentPage};
            let currentZoom = ${zoomLevel};
            let rendering = false;
            let pendingPage = null;

            function onEngineReady() {
              pdfjsLib.GlobalWorkerOptions.workerSrc = '${pdfWorkerScriptUrl}';

              // Configure byte-range streaming: only loads bytes for requested page!
              const loadingTask = pdfjsLib.getDocument({
                url: '${pdfStreamUrl}',
                rangeChunkSize: 65536,
                disableAutoFetch: true,
                disableStream: false,
              });

              loadingTask.promise.then(function(doc) {
                pdfDoc = doc;
                window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'DOC_LOADED',
                  totalPages: doc.numPages,
                }));
                renderPage(currentPageNum);
              }).catch(function(err) {
                console.error('[PDF.js Error]', err);
                // Fallback attempt without range
                pdfjsLib.getDocument('${pdfStreamUrl}').promise.then(function(doc) {
                  pdfDoc = doc;
                  renderPage(currentPageNum);
                });
              });
            }

            function renderPage(num) {
              if (!pdfDoc) return;
              if (rendering) {
                pendingPage = num;
                return;
              }

              rendering = true;
              document.getElementById('loading-overlay').style.display = 'block';
              document.getElementById('loading-text').innerText = 'Rendering Page ' + num + '…';

              pdfDoc.getPage(num).then(function(page) {
                const viewport = page.getViewport({ scale: currentZoom * 1.5 });
                const canvas = document.getElementById('pdf-canvas');
                const ctx = canvas.getContext('2d');

                const dpr = window.devicePixelRatio || 1;
                canvas.width = Math.floor(viewport.width * dpr);
                canvas.height = Math.floor(viewport.height * dpr);
                canvas.style.width = Math.floor(viewport.width) + 'px';
                canvas.style.height = Math.floor(viewport.height) + 'px';

                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                const renderContext = {
                  canvasContext: ctx,
                  viewport: viewport,
                };

                const renderTask = page.render(renderContext);
                renderTask.promise.then(function() {
                  rendering = false;
                  document.getElementById('loading-overlay').style.display = 'none';

                  window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'PAGE_RENDERED',
                    page: num,
                    totalPages: pdfDoc.numPages,
                  }));

                  if (pendingPage !== null) {
                    const next = pendingPage;
                    pendingPage = null;
                    renderPage(next);
                  }
                });
              }).catch(function(e) {
                rendering = false;
                document.getElementById('loading-overlay').style.display = 'none';
              });
            }

            // Public API for React Native injection
            window.jumpToPage = function(p) {
              currentPageNum = p;
              renderPage(p);
            };

            window.setZoom = function(z) {
              currentZoom = z;
              renderPage(currentPageNum);
            };

            window.setThemeFilter = function(filterStyle, bgStyle) {
              document.body.style.backgroundColor = bgStyle;
              document.getElementById('page-wrapper').style.filter = filterStyle;
            };

            window.nextPage = function() {
              if (pdfDoc && currentPageNum < pdfDoc.numPages) {
                window.jumpToPage(currentPageNum + 1);
              }
            };

            window.prevPage = function() {
              if (currentPageNum > 1) {
                window.jumpToPage(currentPageNum - 1);
              }
            };

            // Touch gesture handling: swipe to turn page, tap center to toggle controls
            let touchStartX = 0;
            let touchStartY = 0;
            let touchStartTime = 0;

            document.addEventListener('touchstart', function(e) {
              if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                touchStartTime = Date.now();
              }
            }, { passive: true });

            document.addEventListener('touchend', function(e) {
              if (e.changedTouches.length === 1) {
                const dx = e.changedTouches[0].clientX - touchStartX;
                const dy = e.changedTouches[0].clientY - touchStartY;
                const dt = Date.now() - touchStartTime;

                // Horizontal swipe (threshold: 60px)
                if (Math.abs(dx) > 60 && Math.abs(dy) < 60 && dt < 400) {
                  if (dx < 0) {
                    window.nextPage();
                  } else {
                    window.prevPage();
                  }
                  return;
                }

                // Tap (threshold: 15px movement, < 300ms)
                if (Math.abs(dx) < 15 && Math.abs(dy) < 15 && dt < 300) {
                  const width = window.innerWidth;
                  const x = e.changedTouches[0].clientX;
                  if (x < width * 0.22) {
                    window.prevPage();
                  } else if (x > width * 0.78) {
                    window.nextPage();
                  } else {
                    window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
                      type: 'TOGGLE_CONTROLS',
                    }));
                  }
                }
              }
            }, { passive: true });

            initEngine();
          </script>
        </body>
      </html>
    `;
  }, [pdfJsScriptUrl, pdfWorkerScriptUrl, pdfStreamUrl, readingTheme, zoomLevel, currentPage]);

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
        <View style={styles.topHeader}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {textbook.title}
            </Text>
            <Text style={styles.headerSubtitle}>
              {textbook.editionYear} • {totalPages} Pages
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.iconButton} onPress={() => setShowSearch((prev) => !prev)}>
              <Text style={styles.iconText}>🔍</Text>
            </Pressable>

            <Pressable
              style={[styles.iconButton, isCurrentPageBookmarked && styles.iconButtonActive]}
              onPress={handleToggleBookmark}
            >
              <Text style={[styles.iconText, isCurrentPageBookmarked && styles.iconTextActive]}>
                {isCurrentPageBookmarked ? '★' : '☆'}
              </Text>
            </Pressable>

            <Pressable style={styles.iconButton} onPress={() => setShowBookmarks(true)}>
              <Text style={styles.iconText}>📑</Text>
            </Pressable>

            <Pressable style={styles.iconButton} onPress={() => setShowToC(true)}>
              <Text style={styles.iconText}>☰</Text>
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
        {NativeWebView ? (
          <NativeWebView
            ref={webViewRef}
            source={{ html: pdfViewerHtml }}
            style={styles.webView}
            scalesPageToFit={false}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={false}
            onMessage={(event: any) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'TOGGLE_CONTROLS') {
                  setFullscreen((prev) => !prev);
                } else if (data.type === 'PAGE_RENDERED' || data.type === 'PAGE_INFO') {
                  if (data.page) setCurrentPage(data.page);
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
        <View>
          {/* Page Turn & Direct Jump Bar */}
          <View style={styles.controlsBar}>
            {/* Previous Page Button */}
            <Pressable
              style={[styles.pageNavButton, currentPage <= 1 && styles.pageNavDisabled]}
              disabled={currentPage <= 1}
              onPress={() => handlePageChange(currentPage - 1)}
            >
              <Text style={styles.pageNavText}>◀</Text>
            </Pressable>

            {/* Current Page Indicator (Tap to open quick jump modal) */}
            <Pressable
              style={{ paddingHorizontal: 12, paddingVertical: 4, backgroundColor: theme.colors.surface, borderRadius: 6 }}
              onPress={() => {
                setPageJumperInput(String(currentPage));
                setShowPageJumper(true);
              }}
            >
              <Text style={styles.pageIndicatorText}>
                Page {currentPage} of {totalPages} ▾
              </Text>
            </Pressable>

            {/* Next Page Button */}
            <Pressable
              style={[styles.pageNavButton, currentPage >= totalPages && styles.pageNavDisabled]}
              disabled={currentPage >= totalPages}
              onPress={() => handlePageChange(currentPage + 1)}
            >
              <Text style={styles.pageNavText}>▶</Text>
            </Pressable>
          </View>

          {/* Theme Palette & Zoom Bar */}
          <View style={styles.themeSelectorBar}>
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

            {/* Zoom Controls */}
            <View style={styles.zoomControls}>
              <Pressable style={styles.zoomButton} onPress={() => handleZoomChange(-0.15)}>
                <Text style={styles.zoomText}>-</Text>
              </Pressable>
              <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary }}>
                {Math.round(zoomLevel * 100)}%
              </Text>
              <Pressable style={styles.zoomButton} onPress={() => handleZoomChange(0.15)}>
                <Text style={styles.zoomText}>+</Text>
              </Pressable>
            </View>

            {/* Note & Fullscreen Triggers */}
            <Pressable
              style={[styles.iconButton, { marginLeft: 6 }]}
              onPress={() => setShowNoteModal(true)}
            >
              <Text style={{ fontSize: 12 }}>✏️ Note</Text>
            </Pressable>

            <Pressable
              style={[styles.iconButton, { marginLeft: 6 }]}
              onPress={() => setFullscreen(true)}
            >
              <Text style={{ fontSize: 12 }}>⛶ Full</Text>
            </Pressable>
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
                        handlePageChange(unit.startPage);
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
                          handlePageChange(t.page);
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
            <Text style={styles.pageJumperSubtitle}>Enter page number (1 to {totalPages})</Text>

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
                    handlePageChange(p);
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
                      <Text style={styles.drawerItemTitle}>{b.title || `Page ${b.pageNumber}`}</Text>
                      <Text style={{ fontSize: 11, color: theme.colors.textMuted, marginTop: 2 }}>
                        Bookmarked page
                      </Text>
                    </View>
                    <View style={styles.drawerPageBadge}>
                      <Text style={styles.drawerPageBadgeText}>p. {b.pageNumber} →</Text>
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
              <Text style={styles.drawerTitle}>Personal Note for Page {currentPage}</Text>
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
