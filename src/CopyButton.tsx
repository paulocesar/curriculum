import { useEffect, useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { copyText } from './clipboard.ts';

type CopyState = 'idle' | 'copied' | 'failed';

/** Icon button that copies `text`, with "copied" feedback for 2 seconds. */
export default function CopyButton({
  text,
  label,
  messages,
}: {
  text: string;
  // Accessible name, e.g. "Copy: Lots".
  label: string;
  messages: { copy: string; copied: string; copyFailed: string };
}) {
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const title = { idle: messages.copy, copied: messages.copied, failed: messages.copyFailed }[state];

  return (
    <Tooltip title={title} placement="top">
      <IconButton
        size="small"
        aria-label={label}
        className="no-print"
        onClick={async () => setState((await copyText(text)) ? 'copied' : 'failed')}
        sx={{ color: state === 'copied' ? 'success.main' : 'text.secondary' }}
      >
        {state === 'copied' ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}
