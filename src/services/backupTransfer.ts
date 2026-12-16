import { Share } from 'react-native';
import type { AppLanguage } from '@/domain/types';

export const supportsFilePicker = false;

export async function exportBackupFile(
  content: string,
  filename: string,
  _mimeType = 'application/json',
  lang: AppLanguage = 'es'
): Promise<string> {
  const isEn = lang === 'en';
  try {
    await Share.share({
      title: filename,
      message: content,
    });
    return isEn
      ? 'File ready to share or copy.'
      : 'Archivo listo para compartir o copiar.';
  } catch {
    return isEn
      ? 'Copy the text manually to save it.'
      : 'Copia el texto manualmente para guardarlo.';
  }
}

export async function pickBackupJsonFile(): Promise<string | null> {
  return null;
}
