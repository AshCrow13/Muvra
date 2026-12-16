import { Share } from 'react-native';

export const supportsFilePicker = false;

export async function exportBackupFile(
  content: string,
  filename: string,
  _mimeType = 'application/json'
): Promise<string> {
  try {
    await Share.share({
      title: filename,
      message: content,
    });
    return 'Archivo listo para compartir o copiar.';
  } catch {
    return 'Copia el texto manualmente para guardarlo.';
  }
}

export async function pickBackupJsonFile(): Promise<string | null> {
  return null;
}
