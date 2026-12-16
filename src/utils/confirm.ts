import { Alert } from 'react-native';
import type { AppLanguage } from '@/domain/types';

export function showAlert(title: string, message: string): void {
  Alert.alert(title, message);
}

export function confirmAction(
  title: string,
  message: string,
  onConfirm: () => void,
  confirmLabel?: string,
  lang: AppLanguage = 'es'
): void {
  const isEn = lang === 'en';
  Alert.alert(title, message, [
    { text: isEn ? 'Cancel' : 'Cancelar', style: 'cancel' },
    {
      text: confirmLabel ?? (isEn ? 'Confirm' : 'Confirmar'),
      style: 'destructive',
      onPress: onConfirm,
    },
  ]);
}
