// Visual Formula, Table & Diagram Crop Strip with Offline Cache + Tap-to-Zoom Modal

import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme';
import { DiagramAsset } from '../../services/api/practiceTypes';
import { useOfflinePracticeStore } from '../../store/useOfflinePracticeStore';

interface DiagramAssetStripProps {
  assets?: DiagramAsset[] | null;
  fallbackImageUrl?: string | null;
  roleFilter?: 'question' | 'explanation' | 'all';
  theme: Theme;
}

interface ResolvedDiagramItem {
  uri: string;
  caption?: string;
  pageNumber?: number;
  role: string;
}

export const DiagramAssetStrip: React.FC<DiagramAssetStripProps> = ({
  assets,
  fallbackImageUrl,
  roleFilter = 'all',
  theme,
}) => {
  const resolveCachedAssetUri = useOfflinePracticeStore((s) => s.resolveCachedAssetUri);
  const [zoomedItem, setZoomedItem] = useState<ResolvedDiagramItem | null>(null);
  const [failedUris, setFailedUris] = useState<Record<string, boolean>>({});

  const items = useMemo(() => {
    const out: ResolvedDiagramItem[] = [];
    const seen = new Set<string>();

    if (Array.isArray(assets)) {
      assets.forEach((a) => {
        if (!a?.url) return;

        const captionLower = typeof a.caption === 'string' ? a.caption.toLowerCase() : '';
        const urlLower = typeof a.url === 'string' ? a.url.toLowerCase() : '';

        const isSolutionAsset =
          a.role === 'solution_sheet' ||
          a.role === 'solution' ||
          a.role === 'explanation' ||
          a.role === 'answer_key' ||
          captionLower.includes('solution') ||
          captionLower.includes('formula derivation') ||
          captionLower.includes('marking key') ||
          captionLower.includes('answer key') ||
          urlLower.includes('/ak_') ||
          urlLower.includes('/sol_');

        const isQuestionSheetCrop =
          a.role === 'question_sheet' ||
          captionLower.includes('original exam paper') ||
          urlLower.includes('/qp_') ||
          urlLower.includes('question_paper');

        // Never leak solution sheets or answer derivations into the question view
        if (roleFilter === 'question' && isSolutionAsset) return;

        // Never display redundant question sheet crops that duplicate digital question text
        if (roleFilter === 'question' && isQuestionSheetCrop) return;

        const normalizedRole = isSolutionAsset ? 'explanation' : 'question';
        if (roleFilter !== 'all' && normalizedRole !== roleFilter) return;

        const uri = resolveCachedAssetUri(a.url);
        if (uri && !seen.has(uri) && !failedUris[uri]) {
          seen.add(uri);

          // Clean up caption to avoid displaying raw exam paper references
          let caption = a.caption;
          if (caption && caption.toLowerCase().includes('original exam paper')) {
            caption = 'Figure / Illustration';
          }

          out.push({
            uri,
            caption,
            pageNumber: a.pageNumber,
            role: normalizedRole,
          });
        }
      });
    }

    if (out.length === 0 && fallbackImageUrl && roleFilter !== 'explanation') {
      const lowerFallback = fallbackImageUrl.toLowerCase();
      const isRedundantScan =
        lowerFallback.includes('/qp_') ||
        lowerFallback.includes('/ak_') ||
        lowerFallback.includes('question_paper') ||
        lowerFallback.includes('solution') ||
        lowerFallback.includes('marking');

      if (!isRedundantScan) {
        const uri = resolveCachedAssetUri(fallbackImageUrl);
        if (uri && !seen.has(uri) && !failedUris[uri]) {
          out.push({
            uri,
            caption: 'Figure / Illustration',
            role: 'question',
          });
        }
      }
    }

    return out;
  }, [assets, fallbackImageUrl, roleFilter, resolveCachedAssetUri, failedUris]);

  if (items.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      {items.map((item, idx) => (
        <Pressable
          key={`${item.uri}-${idx}`}
          style={[
            styles.card,
            {
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
            },
          ]}
          onPress={() => setZoomedItem(item)}
          accessibilityRole="button"
          accessibilityLabel="Zoom diagram or formula crop"
        >
          <View style={styles.imagePaper}>
            <Image
              source={{ uri: item.uri }}
              style={styles.previewImage}
              resizeMode="contain"
              onError={() =>
                setFailedUris((prev) => ({
                  ...prev,
                  [item.uri]: true,
                }))
              }
            />
          </View>

          <View
            style={[
              styles.captionBar,
              { backgroundColor: theme.colors.surfaceSubtle },
            ]}
          >
            <Text
              style={[styles.captionText, { color: theme.colors.textSecondary }]}
              numberOfLines={1}
            >
              {item.caption ||
                (item.pageNumber ? `Original Page ${item.pageNumber}` : 'Tap to zoom figure')}
            </Text>
            <Ionicons name="expand-outline" size={14} color={theme.colors.primary} />
          </View>
        </Pressable>
      ))}

      {/* Fullscreen Zoom Modal */}
      <Modal
        visible={!!zoomedItem}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomedItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {zoomedItem?.caption || 'Diagram & Formula View'}
            </Text>
            <Pressable style={styles.closeBtn} onPress={() => setZoomedItem(null)}>
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            maximumZoomScale={3}
            minimumZoomScale={1}
          >
            {zoomedItem && (
              <View style={styles.zoomPaper}>
                <Image
                  source={{ uri: zoomedItem.uri }}
                  style={styles.zoomImage}
                  resizeMode="contain"
                />
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
    marginVertical: 8,
  },
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
  },
  imagePaper: {
    backgroundColor: '#FFFFFF',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: 150,
  },
  captionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
  },
  captionText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.94)',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  zoomPaper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  zoomImage: {
    width: '100%',
    height: 460,
  },
});
