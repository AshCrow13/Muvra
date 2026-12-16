interface WebDialogGlobal {
  alert?: (message: string) => void;
  confirm?: (message: string) => boolean;
}

export function showAlert(title: string, message: string): void {
  const g = globalThis as unknown as WebDialogGlobal;
  if (typeof g.alert === 'function') {
    g.alert(`${title}\n\n${message}`);
  }
}

export function confirmAction(
  title: string,
  message: string,
  onConfirm: () => void
): void {
  const g = globalThis as unknown as WebDialogGlobal;
  if (typeof g.confirm === 'function') {
    if (g.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
  } else {
    onConfirm();
  }
}
