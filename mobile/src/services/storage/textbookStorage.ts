// Textbook Local File System Storage & Offline Caching Engine
// Stores full MoE textbook PDFs locally for instant (0ms) subsequent opening and 100% offline access

import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resolveServerOrigin } from '../api/apiClient';

const TEXTBOOKS_DIR = `${FileSystem.documentDirectory}eduvanta_textbooks/`;
const META_KEY_PREFIX = '@eduvanta_textbook_meta_';

export interface TextbookCacheStatus {
  isCached: boolean;
  localUri: string | null;
  fileSizeBytes: number;
}

class TextbookStorageService {
  private dirEnsured = false;
  private activeDownloads: Record<string, FileSystem.DownloadResumable> = {};

  private async ensureDir() {
    if (this.dirEnsured) return;
    try {
      const info = await FileSystem.getInfoAsync(TEXTBOOKS_DIR);
      if (!info.exists) {
        await FileSystem.makeDirectoryAsync(TEXTBOOKS_DIR, { intermediates: true });
      }
      this.dirEnsured = true;
    } catch (e) {
      console.warn('Failed to ensure textbooks directory:', e);
    }
  }

  private sanitizeId(id: string): string {
    return id.replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  getLocalFilePath(id: string): string {
    return `${TEXTBOOKS_DIR}${this.sanitizeId(id)}.pdf`;
  }

  async getCacheStatus(id: string): Promise<TextbookCacheStatus> {
    await this.ensureDir();
    const filePath = this.getLocalFilePath(id);
    try {
      const info = await FileSystem.getInfoAsync(filePath);
      if (info.exists && (info.size || 0) > 100_000) {
        return {
          isCached: true,
          localUri: info.uri,
          fileSizeBytes: info.size || 0,
        };
      }
    } catch {
      // Ignore
    }
    return {
      isCached: false,
      localUri: null,
      fileSizeBytes: 0,
    };
  }

  async getCachedMetadata<T = any>(id: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(`${META_KEY_PREFIX}${this.sanitizeId(id)}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async saveCachedMetadata(id: string, metadata: any): Promise<void> {
    try {
      await AsyncStorage.setItem(
        `${META_KEY_PREFIX}${this.sanitizeId(id)}`,
        JSON.stringify(metadata)
      );
    } catch {
      // Ignore
    }
  }

  async startDownload(
    id: string,
    remoteUrl: string,
    onProgress?: (percent: number) => void
  ): Promise<string> {
    await this.ensureDir();
    const localPath = this.getLocalFilePath(id);
    const cleanId = this.sanitizeId(id);

    // If already downloading, return existing promise or handle
    if (this.activeDownloads[cleanId]) {
      try {
        const res = await this.activeDownloads[cleanId].downloadAsync();
        delete this.activeDownloads[cleanId];
        return res?.uri || localPath;
      } catch {
        delete this.activeDownloads[cleanId];
      }
    }

    const downloadResumable = FileSystem.createDownloadResumable(
      remoteUrl,
      localPath,
      {},
      (downloadProgress) => {
        const progress =
          downloadProgress.totalBytesWritten /
          (downloadProgress.totalBytesExpectedToWrite || 1);
        const percent = Math.min(100, Math.round(progress * 100));
        if (onProgress) {
          onProgress(percent);
        }
      }
    );

    this.activeDownloads[cleanId] = downloadResumable;

    try {
      const result = await downloadResumable.downloadAsync();
      delete this.activeDownloads[cleanId];
      return result?.uri || localPath;
    } catch (e) {
      delete this.activeDownloads[cleanId];
      throw e;
    }
  }

  async deleteCachedTextbook(id: string): Promise<void> {
    const localPath = this.getLocalFilePath(id);
    try {
      const info = await FileSystem.getInfoAsync(localPath);
      if (info.exists) {
        await FileSystem.deleteAsync(localPath, { idempotent: true });
      }
      await AsyncStorage.removeItem(`${META_KEY_PREFIX}${this.sanitizeId(id)}`);
    } catch (e) {
      console.warn('Failed to delete cached textbook:', e);
    }
  }
}

export const textbookStorage = new TextbookStorageService();
