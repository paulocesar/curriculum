import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyText } from './clipboard.ts';

const setClipboard = (clipboard: Partial<Clipboard> | undefined) =>
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });

const setExecCommand = (impl: (command: string) => boolean) => {
  const execCommand = vi.fn(impl);
  Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
  return execCommand;
};

afterEach(() => {
  setClipboard(undefined);
  setExecCommand(() => false);
});

describe('copyText', () => {
  it('uses the Clipboard API when it is available', async () => {
    const writeText = vi.fn(async () => {});
    setClipboard({ writeText });
    await expect(copyText('0.75')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('0.75');
  });

  it('falls back to a hidden text field outside HTTPS, where the API is missing', async () => {
    setClipboard(undefined);
    let copied = '';
    const execCommand = setExecCommand(() => {
      copied = (document.activeElement as HTMLTextAreaElement).value;
      return true;
    });
    await expect(copyText('50000')).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(copied).toBe('50000');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('falls back when the Clipboard API refuses', async () => {
    setClipboard({ writeText: vi.fn(async () => Promise.reject(new Error('denied'))) });
    setExecCommand(() => true);
    await expect(copyText('5.00')).resolves.toBe(true);
  });

  it('reports a failure when nothing works', async () => {
    setClipboard(undefined);
    setExecCommand(() => false);
    await expect(copyText('5.00')).resolves.toBe(false);
  });
});
