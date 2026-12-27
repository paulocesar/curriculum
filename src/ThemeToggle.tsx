import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import Button from '@mui/material/Button';
import { TOP_HEIGHT, topLinkSx } from './style.ts';
import { useThemeMode } from './useThemeMode.ts';

/** Top bar button that turns the dark theme on and off (pressed = dark). */
export default function ThemeToggle({ label }: { label: string }) {
  const { mode, setMode } = useThemeMode();
  const dark = mode === 'dark';
  return (
    <Button
      size="small"
      variant="outlined"
      className="no-print"
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={() => setMode(dark ? 'light' : 'dark')}
      sx={{ ...topLinkSx, minWidth: TOP_HEIGHT, px: 0 }}
    >
      {dark ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
    </Button>
  );
}
