import type { AppLanguage } from '@/domain/types';

export const supportsFilePicker = true;

export async function exportBackupFile(
  content: string,
  filename: string,
  mimeType = 'application/json',
  lang: AppLanguage = 'es'
): Promise<string> {
  const isEn = lang === 'en';
  try {
    const g = globalThis as unknown as {
      document?: {
        createElement: (tag: string) => {
          href: string;
          download: string;
          click: () => void;
        };
      };
      URL?: {
        createObjectURL: (blob: Blob) => string;
        revokeObjectURL: (url: string) => void;
      };
    };
    if (g.document && g.URL && typeof Blob !== 'undefined') {
      const blob = new Blob([content], { type: mimeType });
      const url = g.URL.createObjectURL(blob);
      const a = g.document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      g.URL.revokeObjectURL(url);
      return isEn
        ? `File ${filename} downloaded.`
        : `Archivo ${filename} descargado.`;
    }
  } catch {
    // fallback silencioso
  }
  return isEn
    ? 'File generated; you can copy it below.'
    : 'Archivo generado; puedes copiarlo abajo.';
}

export async function pickBackupJsonFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const g = globalThis as unknown as {
      document?: {
        createElement: (tag: string) => {
          type: string;
          accept: string;
          onchange: (() => void) | null;
          files: { text: () => Promise<string> }[] | null;
          click: () => void;
        };
      };
    };
    if (!g.document) {
      resolve(null);
      return;
    }
    const input = g.document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      void file.text().then(resolve).catch(() => resolve(null));
    };
    input.click();
  });
}
