// Complete Textbook Dual-Mode Reader Screen
// Supports Original PDF Mode, Comfortable Reading Mode, 5 Themes, Table of Contents, Bookmarks, and Reading Progress

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  Linking,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useThemeStore } from '../../src/store/useThemeStore';
import {
  textbookApi,
  TextbookDetails,
  TextbookBookmark,
  TextbookHighlight,
} from '../../src/services/api/textbookApi';
import { pdfViewerService } from '../../src/services/pdf/pdfViewerService';
import { createTextbookReaderStyles } from './[subjectId].styles';

let NativeWebView: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  NativeWebView = require('react-native-webview').WebView;
} catch {
  NativeWebView = null;
}

type ReadingTheme = 'original' | 'light' | 'sepia' | 'dark' | 'custom';
type ReadingMode = 'ORIGINAL_PDF' | 'COMFORTABLE';

const THEME_CONFIGS: Record<ReadingTheme, { bg: string; text: string; label: string; dot: string }> = {
  original: { bg: '#FFFFFF', text: '#0F172A', label: 'Original', dot: '#E2E8F0' },
  light: { bg: '#F8FAFC', text: '#0F172A', label: 'Light', dot: '#F1F5F9' },
  sepia: { bg: '#FBF0D9', text: '#433422', label: 'Sepia', dot: '#F6E0B5' },
  dark: { bg: '#0F172A', text: '#F8FAFC', label: 'Dark', dot: '#1E293B' },
  custom: { bg: '#14241F', text: '#E2E8F0', label: 'Forest', dot: '#2D4A3E' },
};

export default function TextbookReaderScreen() {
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

  const [readingMode, setReadingMode] = useState<ReadingMode>('COMFORTABLE');
  const [readingTheme, setReadingTheme] = useState<ReadingTheme>('original');
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [currentPage, setCurrentPage] = useState<number>(initialPage ? parseInt(initialPage, 10) : 1);

  const [showToC, setShowToC] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [bookmarks, setBookmarks] = useState<TextbookBookmark[]>([]);
  const [highlights, setHighlights] = useState<TextbookHighlight[]>([]);
  const [isOpeningNative, setIsOpeningNative] = useState(false);
  const [downloadPercent, setDownloadPercent] = useState(0);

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
          // Exam Booklet PDF mode
          const isSolution = type === 'solution';
          setTextbook({
            id: `exam-${examId}`,
            subjectId: examId,
            title: isSolution
              ? 'National Entrance Examination — Verified Solution Booklet'
              : 'National University Entrance Examination — Question Paper',
            gradeLevel: 12,
            totalPages: 48,
            fileSizeBytes: 18500000,
            editionYear: 'Official National Examination Archive (2014–2018 E.C.)',
            tableOfContents: [
              { unitNumber: 1, title: 'Section 1: General Directions & Questions 1–25', startPage: 1 },
              { unitNumber: 2, title: 'Section 2: Questions 26–50', startPage: 14 },
              { unitNumber: 3, title: 'Section 3: Questions 51–75 & Analytical Explanations', startPage: 28 },
            ],
            subject: {
              id: examId,
              name: 'Entrance Examination',
              code: 'EXAM',
              colorHex: '#6366F1',
              stream: 'GENERAL',
              grade: { level: 12, name: 'Grade 12' },
            },
            userProgress: {
              lastReadPage: 1,
              totalPages: 48,
              percentComplete: 0,
              preferredTheme: 'original',
              zoomLevel: 1.0,
            },
            bookmarks: [],
            highlights: [],
          });
        } else if (subjectId) {
          const data = await textbookApi.fetchTextbookBySubject(subjectId);
          setTextbook(data);
          if (data.userProgress) {
            setCurrentPage(data.userProgress.lastReadPage);
            if (data.userProgress.preferredTheme) {
              setReadingTheme(data.userProgress.preferredTheme as ReadingTheme);
            }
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
  }, [subjectId, examId, type]);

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

  const handlePageChange = (newPage: number) => {
    if (!textbook) return;
    const clamped = Math.max(1, Math.min(newPage, textbook.totalPages));
    setCurrentPage(clamped);
    persistProgress(clamped, readingTheme);

    // Jump PDF via WebView JS injection
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (window.jumpToPage) {
          window.jumpToPage(${clamped});
        }
        true;
      `);
    }
  };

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

  // HTML content for high-fidelity client-side PDF rendering with PDF.js & theme filters
  const pdfViewerHtml = useMemo(() => {
    let filterStyle = 'none';
    if (readingTheme === 'dark') {
      filterStyle = 'invert(0.9) hue-rotate(180deg) brightness(0.95)';
    } else if (readingTheme === 'sepia') {
      filterStyle = 'sepia(0.65) contrast(0.95)';
    } else if (readingTheme === 'custom') {
      filterStyle = 'invert(0.85) sepia(0.5) hue-rotate(90deg)';
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
          <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
          <style>
            body, html {
              margin: 0;
              padding: 0;
              width: 100%;
              min-height: 100%;
              background-color: ${themeColors.bg};
              color: ${themeColors.text};
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }
            #container {
              display: flex;
              flex-direction: column;
              align-items: center;
              padding: 12px 8px;
              box-sizing: border-box;
            }
            #canvas-wrapper {
              width: 100%;
              display: flex;
              justify-content: center;
            }
            canvas {
              max-width: 100%;
              height: auto !important;
              box-shadow: 0 4px 14px rgba(0,0,0,0.2);
              border-radius: 4px;
              filter: ${filterStyle};
            }
            .notice-box {
              margin: 40px 16px;
              padding: 24px;
              background-color: ${readingTheme === 'dark' ? '#1E293B' : '#FFFFFF'};
              border: 1px solid ${readingTheme === 'dark' ? '#334155' : '#E2E8F0'};
              border-radius: 12px;
              text-align: center;
              box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            }
            .notice-btn {
              display: inline-block;
              margin-top: 14px;
              padding: 10px 18px;
              background-color: #2563EB;
              color: #FFFFFF;
              font-weight: 700;
              font-size: 13px;
              border-radius: 8px;
              text-decoration: none;
              cursor: pointer;
            }
          </style>
        </head>
        <body>
          <div id="container">
            <div id="loading" class="notice-box">
              <div style="font-size: 28px; margin-bottom: 8px;">📖</div>
              <div style="font-weight: 700; font-size: 15px; margin-bottom: 4px;">Loading Textbook Page ${currentPage}…</div>
              <div style="font-size: 12px; opacity: 0.75;">Rendering official Ethiopian Ministry of Education curriculum pages</div>
            </div>
            <div id="canvas-wrapper"></div>
          </div>
          <script>
            const pdfUrl = '${pdfStreamUrl}';
            let pdfDoc = null;
            let targetPage = ${currentPage};

            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

            function renderPage(num) {
              if (!pdfDoc) return;
              pdfDoc.getPage(num).then(function(page) {
                const viewport = page.getViewport({ scale: ${zoomLevel} * 1.5 });
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                const wrapper = document.getElementById('canvas-wrapper');
                wrapper.innerHTML = '';
                wrapper.appendChild(canvas);
                document.getElementById('loading').style.display = 'none';

                page.render({ canvasContext: ctx, viewport: viewport });
              }).catch(function(e) {
                showFallback();
              });
            }

            function showFallback() {
              document.getElementById('loading').innerHTML =
                '<div style="font-size: 32px; margin-bottom: 8px;">📚</div>' +
                '<div style="font-weight: 800; font-size: 16px; margin-bottom: 6px;">Authentic Ethiopian Curriculum Textbook</div>' +
                '<div style="font-size: 13px; opacity: 0.85; line-height: 1.4; margin-bottom: 12px;">You can read all chapters, units, formulas, and diagrams right now using the Comfortable Mode!</div>' +
                '<div class="notice-btn" onclick="window.ReactNativeWebView && window.ReactNativeWebView.postMessage(\\'SWITCH_COMFORTABLE\\')">Read in Comfortable Mode →</div>';
              document.getElementById('loading').style.display = 'block';
            }

            let loaded = false;
            setTimeout(function() {
              if (!loaded) {
                showFallback();
              }
            }, 2500);

            pdfjsLib.getDocument(pdfUrl).promise.then(function(pdf) {
              loaded = true;
              pdfDoc = pdf;
              renderPage(targetPage);
            }).catch(function(err) {
              showFallback();
            });

            window.jumpToPage = function(p) {
              targetPage = p;
              renderPage(p);
            };
          </script>
        </body>
      </html>
    `;
  }, [pdfStreamUrl, themeColors.bg, themeColors.text, readingTheme, zoomLevel, currentPage]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 12, color: theme.colors.textSecondary, fontWeight: '600' }}>
          Loading Official Ministry of Education Textbook…
        </Text>
      </View>
    );
  }

  if (error || !textbook) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.error, textAlign: 'center' }}>
          {error || 'Textbook not available'}
        </Text>
        <Pressable
          style={{ marginTop: 16, padding: 12, backgroundColor: theme.colors.primary, borderRadius: 8 }}
          onPress={() => router.back()}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Return to Curriculum</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Header Navigation */}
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
            {textbook.editionYear} • {textbook.totalPages} Pages
          </Text>
        </View>

        <View style={styles.headerActions}>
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

      {/* Direct Open in Native Android PDF Reader Banner */}
      <Pressable
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: isOpeningNative ? '#065F46' : '#1E293B',
          paddingHorizontal: 16,
          paddingVertical: 12,
          marginHorizontal: 12,
          marginTop: 8,
          marginBottom: 6,
          borderRadius: 12,
        }}
        disabled={isOpeningNative}
        onPress={async () => {
          if (!textbook) return;
          setIsOpeningNative(true);
          setDownloadPercent(0);
          try {
            await pdfViewerService.openTextbook(
              textbook.id,
              textbook.title,
              (progress) => setDownloadPercent(progress.percent)
            );
          } finally {
            setIsOpeningNative(false);
            setDownloadPercent(0);
          }
        }}
        accessibilityRole="button"
        accessibilityLabel="Open Original Book in Native PDF Reader"
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <Text style={{ fontSize: 24 }}>📖</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}>
              {isOpeningNative
                ? downloadPercent > 0
                  ? `Downloading Textbook (${downloadPercent}%)…`
                  : 'Opening in PDF Reader…'
                : 'Open Official Book (Original PDF) ↗'}
            </Text>
            <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>
              Full-color Ministry of Education print edition in your PDF viewer app
            </Text>
          </View>
        </View>
        {isOpeningNative ? (
          <ActivityIndicator size="small" color="#38BDF8" />
        ) : (
          <Text style={{ color: '#38BDF8', fontWeight: '800', fontSize: 14 }}>Open ↗</Text>
        )}
      </Pressable>

      {/* Mode & Page Controls Bar */}
      <View style={styles.controlsBar}>
        {/* Mode Switch: Original PDF vs Comfortable Reading */}
        <View style={styles.modeSwitch}>
          <Pressable
            style={[styles.modeOption, readingMode === 'ORIGINAL_PDF' && styles.modeOptionActive]}
            onPress={() => setReadingMode('ORIGINAL_PDF')}
          >
            <Text
              style={[
                styles.modeOptionText,
                readingMode === 'ORIGINAL_PDF' && styles.modeOptionTextActive,
              ]}
            >
              Original PDF
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeOption, readingMode === 'COMFORTABLE' && styles.modeOptionActive]}
            onPress={() => setReadingMode('COMFORTABLE')}
          >
            <Text
              style={[
                styles.modeOptionText,
                readingMode === 'COMFORTABLE' && styles.modeOptionTextActive,
              ]}
            >
              Comfortable
            </Text>
          </Pressable>
        </View>

        {/* Pagination navigator */}
        <View style={styles.paginationRow}>
          <Pressable
            style={[styles.pageNavButton, currentPage <= 1 && styles.pageNavDisabled]}
            disabled={currentPage <= 1}
            onPress={() => handlePageChange(currentPage - 1)}
          >
            <Text style={styles.pageNavText}>◀</Text>
          </Pressable>

          <Text style={styles.pageIndicatorText}>
            Page {currentPage} of {textbook.totalPages}
          </Text>

          <Pressable
            style={[
              styles.pageNavButton,
              currentPage >= textbook.totalPages && styles.pageNavDisabled,
            ]}
            disabled={currentPage >= textbook.totalPages}
            onPress={() => handlePageChange(currentPage + 1)}
          >
            <Text style={styles.pageNavText}>▶</Text>
          </Pressable>
        </View>
      </View>

      {/* Reading Theme Palette Row (Original, Light, Sepia, Dark, Custom) */}
      <View style={styles.themeSelectorBar}>
        {(Object.keys(THEME_CONFIGS) as ReadingTheme[]).map((thm) => (
          <Pressable
            key={thm}
            style={[
              styles.themeDot,
              { backgroundColor: THEME_CONFIGS[thm].dot },
              readingTheme === thm && styles.themeDotActive,
            ]}
            onPress={() => {
              setReadingTheme(thm);
              persistProgress(currentPage, thm);
            }}
          />
        ))}

        {/* Zoom Controls */}
        <View style={styles.zoomControls}>
          <Pressable
            style={styles.zoomButton}
            onPress={() => setZoomLevel((prev) => Math.max(0.8, prev - 0.1))}
          >
            <Text style={styles.zoomText}>-</Text>
          </Pressable>
          <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary }}>
            {Math.round(zoomLevel * 100)}%
          </Text>
          <Pressable
            style={styles.zoomButton}
            onPress={() => setZoomLevel((prev) => Math.min(2.0, prev + 0.1))}
          >
            <Text style={styles.zoomText}>+</Text>
          </Pressable>
        </View>

        {/* Study Notes Trigger */}
        <Pressable
          style={[styles.iconButton, { marginLeft: 8 }]}
          onPress={() => setShowNoteModal(true)}
        >
          <Text style={{ fontSize: 13 }}>✏️ Note</Text>
        </Pressable>
      </View>

      {/* Viewer Area: Dual Modes */}
      {readingMode === 'ORIGINAL_PDF' ? (
        <View style={styles.viewerArea}>
          {NativeWebView ? (
            React.createElement(NativeWebView, {
              ref: webViewRef,
              source: { html: pdfViewerHtml },
              style: styles.webView,
              scalesPageToFit: true,
              javaScriptEnabled: true,
              domStorageEnabled: true,
              startInLoadingState: true,
              onMessage: (event: any) => {
                if (event?.nativeEvent?.data === 'SWITCH_COMFORTABLE') {
                  setReadingMode('COMFORTABLE');
                }
              },
              renderLoading: () => (
                <View
                  style={{
                    ...styles.viewerArea,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <ActivityIndicator size="large" color={theme.colors.primary} />
                  <Text style={{ marginTop: 8, color: theme.colors.textSecondary, fontSize: 12 }}>
                    Rendering authentic textbook pages…
                  </Text>
                </View>
              ),
            })
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: themeColors.bg }}>
              <Text style={{ fontSize: 36, marginBottom: 12 }}>📖</Text>
              <Text style={{ fontSize: 16, fontWeight: '700', color: themeColors.text, textAlign: 'center', marginBottom: 8 }}>
                {textbook.title}
              </Text>
              <Text style={{ fontSize: 13, color: themeColors.text, opacity: 0.8, textAlign: 'center', marginBottom: 20 }}>
                You can read all chapters using the Comfortable Mode below, or open the high-fidelity original PDF directly.
              </Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Pressable
                  style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}
                  onPress={() => setReadingMode('COMFORTABLE')}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Switch to Comfortable Mode</Text>
                </Pressable>
                <Pressable
                  style={{ backgroundColor: theme.colors.surfaceSubtle, borderWidth: 1, borderColor: theme.colors.border, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}
                  onPress={() => Linking.openURL(pdfStreamUrl)}
                >
                  <Text style={{ color: theme.colors.textPrimary, fontWeight: '700', fontSize: 13 }}>Open PDF Directly ↗</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      ) : (
        /* Comfortable Reading Mode (Reflowable Units & Topics) */
        <ScrollView contentContainerStyle={styles.comfortableContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.comfortableTitle}>{textbook.title}</Text>
          <Text style={styles.comfortableMeta}>
            Ethiopian Ministry of Education Approved Curriculum • Grade {textbook.gradeLevel} •{' '}
            {textbook.editionYear}
          </Text>

          {textbook.tableOfContents && textbook.tableOfContents.length > 0 ? (
            textbook.tableOfContents.map((unit) => (
              <View
                key={unit.unitNumber}
                style={[
                  styles.comfortableSectionCard,
                  {
                    backgroundColor:
                      readingTheme === 'dark'
                        ? '#1E293B'
                        : readingTheme === 'sepia'
                        ? '#F6E0B5'
                        : readingTheme === 'custom'
                        ? '#1B332B'
                        : '#FFFFFF',
                    borderColor:
                      readingTheme === 'dark'
                        ? '#334155'
                        : readingTheme === 'sepia'
                        ? '#EAD3A3'
                        : theme.colors.border,
                  },
                ]}
              >
                <View style={styles.comfortableSectionHeader}>
                  <Text
                    style={[
                      styles.comfortableSectionTitle,
                      { color: themeColors.text, fontSize: 16 * zoomLevel },
                    ]}
                  >
                    Unit {unit.unitNumber}: {unit.title}
                  </Text>
                  <Pressable
                    style={styles.comfortablePagePill}
                    onPress={() => {
                      if (textbook) {
                        pdfViewerService.openTextbook(textbook.id, `${textbook.title} - Unit ${unit.unitNumber}`);
                      }
                    }}
                  >
                    <Text style={styles.comfortablePageText}>📖 MoE Book p. {unit.startPage} ↗</Text>
                  </Pressable>
                </View>

                {unit.description ? (
                  <Text
                    style={{
                      fontSize: 13 * zoomLevel,
                      color: themeColors.text,
                      opacity: 0.85,
                      marginBottom: 10,
                      lineHeight: 18 * zoomLevel,
                    }}
                  >
                    {unit.description}
                  </Text>
                ) : null}

                {unit.topics && unit.topics.length > 0 && (
                  <View style={{ marginTop: 6 }}>
                    {unit.topics.map((t, idx) => (
                      <View
                        key={idx}
                        style={{
                          paddingVertical: 10,
                          borderTopWidth: 1,
                          borderTopColor:
                            readingTheme === 'dark'
                              ? 'rgba(255,255,255,0.1)'
                              : 'rgba(0,0,0,0.08)',
                        }}
                      >
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 14 * zoomLevel,
                              fontWeight: '700',
                              color: themeColors.text,
                              flex: 1,
                            }}
                          >
                            {t.title}
                          </Text>
                          <Pressable
                            style={{
                              paddingHorizontal: 8,
                              paddingVertical: 2,
                              borderRadius: 4,
                              backgroundColor: `${theme.colors.primary}20`,
                            }}
                            onPress={() => {
                              if (textbook) {
                                pdfViewerService.openTextbook(textbook.id, `${textbook.title} - ${t.title}`);
                              }
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 11,
                                color: theme.colors.primary,
                                fontWeight: '700',
                              }}
                            >
                              📖 p. {t.page} ↗
                            </Text>
                          </Pressable>
                        </View>

                        {t.description ? (
                          <Text
                            style={{
                              fontSize: 12 * zoomLevel,
                              color: themeColors.text,
                              opacity: 0.8,
                              marginTop: 4,
                              lineHeight: 16 * zoomLevel,
                            }}
                          >
                            {t.description}
                          </Text>
                        ) : null}

                        <Pressable
                          style={{
                            marginTop: 8,
                            alignSelf: 'flex-start',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 4,
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            backgroundColor: theme.colors.primary,
                            borderRadius: 6,
                          }}
                          onPress={() => {
                            router.push(`/lessons/${t.lessonId || t.id}` as any);
                          }}
                        >
                          <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>
                            Read Full Topic Lesson →
                          </Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={{ color: theme.colors.textSecondary, textAlign: 'center', marginTop: 24 }}>
              Unit structure is currently in sync. Switch to Original PDF mode to read complete pages.
            </Text>
          )}
        </ScrollView>
      )}

      {/* Table of Contents Drawer Modal */}
      <Modal visible={showToC} transparent animationType="slide">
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
                  <Pressable
                    key={unit.unitNumber}
                    style={[
                      styles.drawerItem,
                      currentPage >= unit.startPage &&
                        currentPage < unit.startPage + 30 &&
                        styles.drawerItemActive,
                    ]}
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
                      <Text style={styles.drawerPageBadgeText}>Page {unit.startPage}</Text>
                    </View>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.emptyDrawerText}>No Table of Contents indexed</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Bookmarks Drawer Modal */}
      <Modal visible={showBookmarks} transparent animationType="slide">
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>My Bookmarks & Notes ({bookmarks.length})</Text>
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
                      <Text style={styles.drawerItemTitle}>
                        {b.title || `Bookmarked Page ${b.pageNumber}`}
                      </Text>
                      <Text style={{ fontSize: 11, color: theme.colors.textSecondary }}>
                        {new Date(b.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.drawerPageBadge}>
                      <Text style={styles.drawerPageBadgeText}>p. {b.pageNumber} →</Text>
                    </View>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.emptyDrawerText}>
                  No bookmarks yet. Tap the star icon (★) to bookmark your current reading page!
                </Text>
              )}

              {highlights.length > 0 && (
                <View style={{ marginTop: 16 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', marginBottom: 8, color: theme.colors.textPrimary }}>
                    Study Notes ({highlights.length})
                  </Text>
                  {highlights.map((h) => (
                    <View
                      key={h.id}
                      style={{
                        padding: 10,
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderRadius: 8,
                        marginBottom: 6,
                        borderLeftWidth: 3,
                        borderLeftColor: h.colorHex,
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.textPrimary }}>
                        Page {h.pageNumber}
                      </Text>
                      <Text style={{ fontSize: 13, color: theme.colors.textPrimary, marginTop: 2 }}>
                        {h.noteText}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Note Creation Modal */}
      <Modal visible={showNoteModal} transparent animationType="fade">
        <View style={[styles.drawerOverlay, { justifyContent: 'center' }]}>
          <View style={styles.noteModalCard}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 8 }}>
              Add Study Note (Page {currentPage})
            </Text>
            <TextInput
              style={styles.noteInput}
              placeholder="Record formula summary, key definition, or question for review..."
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              value={newNoteText}
              onChangeText={setNewNoteText}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <Pressable
                style={{ padding: 10 }}
                onPress={() => {
                  setNewNoteText('');
                  setShowNoteModal(false);
                }}
              >
                <Text style={{ color: theme.colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.noteSubmitButton} onPress={handleAddNote}>
                <Text style={styles.noteSubmitText}>Save to Workspace</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
