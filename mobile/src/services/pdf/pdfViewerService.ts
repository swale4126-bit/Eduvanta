// PDF Viewer & Local Cache Service
// Downloads, caches, and opens authentic MoE PDF Textbooks via native Android PDF Reader (Screenshots 9 & 10)

import { Linking, Alert, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { resolveApiBaseUrl } from '../api/apiClient';

export interface DownloadProgress {
  totalBytesWritten: number;
  totalBytesExpectedToWrite: number;
  percent: number;
}

export const pdfViewerService = {
  /**
   * Get the local file path for a cached textbook
   */
  getLocalPdfUri(identifier: string): string {
    const cleanId = identifier.replace(/^tb-offline-/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    return `${FileSystem.documentDirectory}eduvanta_textbook_${cleanId}.pdf`;
  },

  /**
   * Check if the textbook PDF is already downloaded locally
   */
  async isPdfCached(identifier: string): Promise<boolean> {
    try {
      const localUri = this.getLocalPdfUri(identifier);
      const info = await FileSystem.getInfoAsync(localUri);
      return info.exists && !info.isDirectory && (info.size || 0) > 10000;
    } catch {
      return false;
    }
  },

  /**
   * Get the remote stream URL for the textbook
   */
  getRemoteStreamUrl(identifier: string): string {
    const base = resolveApiBaseUrl();
    const cleanId = identifier.replace(/^tb-offline-/, '').trim();
    return `${base}/textbooks/${cleanId}/file.pdf`;
  },

  /**
   * Directly open the authentic Ethiopian Ministry of Education Textbook PDF
   * Checks local cache first; if not present, downloads with progress and opens in native viewer
   */
  async openTextbook(
    identifier: string,
    title?: string,
    onProgress?: (progress: DownloadProgress) => void
  ): Promise<void> {
    const localUri = this.getLocalPdfUri(identifier);
    const remoteUrl = this.getRemoteStreamUrl(identifier);

    try {
      // 1. If already cached locally, open immediately!
      const cached = await this.isPdfCached(identifier);
      if (cached) {
        await this.launchLocalPdf(localUri);
        return;
      }

      // 2. Download to local storage with progress callback
      let downloadResumable: FileSystem.DownloadResumable | null = null;
      if (onProgress) {
        downloadResumable = FileSystem.createDownloadResumable(
          remoteUrl,
          localUri,
          {},
          (downloadProgress) => {
            const { totalBytesWritten, totalBytesExpectedToWrite } = downloadProgress;
            const percent = totalBytesExpectedToWrite > 0
              ? Math.min(100, Math.round((totalBytesWritten / totalBytesExpectedToWrite) * 100))
              : 0;
            onProgress({ totalBytesWritten, totalBytesExpectedToWrite, percent });
          }
        );
        const result = await downloadResumable.downloadAsync();
        if (result && result.uri) {
          await this.launchLocalPdf(result.uri);
          return;
        }
      } else {
        const result = await FileSystem.downloadAsync(remoteUrl, localUri);
        if (result && result.uri) {
          await this.launchLocalPdf(result.uri);
          return;
        }
      }

      // 3. Fallback to direct stream URL
      await Linking.openURL(remoteUrl);
    } catch (err: any) {
      console.warn('[pdfViewerService] Could not open locally, trying direct stream:', err?.message);
      try {
        await Linking.openURL(remoteUrl);
      } catch (linkingErr: any) {
        Alert.alert(
          title || 'Textbook PDF',
          'Unable to open PDF reader. Please check your network connection or try reloading the textbook.',
          [{ text: 'OK' }]
        );
      }
    }
  },

  /**
   * Launch a local PDF file using Android content:// URI or iOS file:// URL
   */
  async launchLocalPdf(localUri: string): Promise<void> {
    if (Platform.OS === 'android') {
      try {
        const contentUri = await FileSystem.getContentUriAsync(localUri);
        await Linking.openURL(contentUri);
        return;
      } catch (contentErr) {
        console.warn('[pdfViewerService] getContentUriAsync fallback to localUri:', contentErr);
      }
    }
    await Linking.openURL(localUri);
  },
};
