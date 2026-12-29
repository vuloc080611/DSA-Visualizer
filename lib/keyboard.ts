const TEXT_ENTRY = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
const ACTIVATABLE = 'button, a[href], summary, [role="button"], [role="tab"]';
const OPEN_MODAL = '[role="dialog"][aria-modal="true"]';

/**
 * Page-wide playback shortcuts must stay out of the way of the browser and of focused controls:
 * - Ctrl/⌘/Alt combinations belong to the browser (Ctrl+R, Alt+←).
 * - Typing in a field, or composing Vietnamese with an IME, is not a shortcut.
 * - Space on a focused button or link must activate that control.
 * - An open dialog owns the keyboard.
 */
export function shouldIgnoreShortcut(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.isComposing) return true;
  if (e.ctrlKey || e.metaKey || e.altKey) return true;

  const target = e.target instanceof Element ? e.target : null;
  if (target?.closest(TEXT_ENTRY)) return true;
  if (e.code === "Space" && target?.closest(ACTIVATABLE)) return true;

  return document.querySelector(OPEN_MODAL) !== null;
}
