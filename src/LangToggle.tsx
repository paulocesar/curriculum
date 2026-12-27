import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import type { Lang } from './resume.ts';
import { TOP_BORDER, TOP_HEIGHT, TOP_HOVER } from './style.ts';

export default function LangToggle({
  lang,
  onChange,
  label,
}: {
  lang: Lang;
  onChange: (lang: Lang) => void;
  label: string;
}) {
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={lang}
      onChange={(_, v: Lang | null) => v && onChange(v)}
      aria-label={label}
      sx={{
        '& .MuiToggleButton-root': { borderColor: TOP_BORDER, height: TOP_HEIGHT },
        // MUI makes the second button's left border transparent, so the
        // selected button's background tints the divider.
        '& .MuiToggleButtonGroup-middleButton, & .MuiToggleButtonGroup-lastButton': {
          borderLeftColor: TOP_BORDER,
        },
        // Same hover as the other top bar buttons. The hovered button is
        // raised so its whole border, divider included, shows the hover color.
        '& .MuiToggleButton-root:hover': { borderColor: TOP_HOVER.borderColor, zIndex: 1 },
        // The selected button keeps its own background.
        '& .MuiToggleButton-root:not(.Mui-selected):hover': { backgroundColor: TOP_HOVER.backgroundColor },
      }}
    >
      <ToggleButton value="pt" aria-label="Português (Brasil)">🇧🇷 PT</ToggleButton>
      <ToggleButton value="en" aria-label="English">🇺🇸 EN</ToggleButton>
    </ToggleButtonGroup>
  );
}
