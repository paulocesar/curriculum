// Copying text to the clipboard. The Clipboard API exists only in secure
// contexts (HTTPS or localhost), so plain HTTP, like the dev server opened by
// host name, falls back to selecting a hidden text field and execCommand.

function copyWithTextField(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.focus();
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

/** Copies `text`; resolves to false when the browser would not allow it. */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission refused: try the fallback.
    }
  }
  return copyWithTextField(text);
}
