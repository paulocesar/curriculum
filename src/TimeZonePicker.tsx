import { useMemo, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { type Lang, resume } from './resume.ts';
import { TOP_HEIGHT, topLinkSx } from './style.ts';
import { cityName, formatTime, timeZoneLabel, timeZones } from './timeZone.ts';
import { useNow } from './useNow.ts';

/**
 * "Time zone - 13:02 - São Paulo": the time zone in use, which opens a
 * searchable list of the time zones to choose another.
 */
export default function TimeZonePicker({
  lang,
  timeZone,
  chosen,
  onChange,
}: {
  lang: Lang;
  timeZone: string;
  // Whether the user chose it (else it is the browser's).
  chosen: boolean;
  onChange: (timeZone: string) => void;
}) {
  const ui = resume[lang].ui;
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
  const now = useNow();
  const [picking, setPicking] = useState(false);
  // The search starts empty (the zone in use is the placeholder), so typing
  // searches instead of adding to the zone's name.
  const [query, setQuery] = useState('');

  // The zone in use is always an option, even an alias the list leaves out.
  const options = useMemo(() => {
    const zones = timeZones();
    return zones.includes(timeZone) ? zones : [timeZone, ...zones];
  }, [timeZone]);

  if (picking) {
    return (
      <Autocomplete
        options={options}
        getOptionLabel={(option) => timeZoneLabel(option, now)}
        value={timeZone}
        inputValue={query}
        onInputChange={(_, text, reason) => reason === 'input' && setQuery(text)}
        onChange={(_, option) => {
          setPicking(false);
          if (option !== null) onChange(option);
        }}
        // Escape or leaving the field gives up; choosing closes it above.
        onClose={(_, reason) => (reason === 'escape' || reason === 'blur') && setPicking(false)}
        disableClearable
        openOnFocus
        size="small"
        className="no-print"
        // In the top bar: its height, and room for "America/Argentina/Buenos_Aires (GMT-3)".
        sx={{ width: { xs: '100%', sm: 340 }, '& .MuiInputBase-root': { height: TOP_HEIGHT } }}
        renderInput={(params) => (
          <TextField
            {...params}
            autoFocus
            label={ui.timeZone}
            placeholder={timeZoneLabel(timeZone, now)}
            // The label stays up, above the placeholder.
            slotProps={{ ...params.slotProps, inputLabel: { ...params.slotProps.inputLabel, shrink: true } }}
          />
        )}
      />
    );
  }

  return (
    <Button
      variant="outlined"
      className="no-print"
      onClick={() => {
        setQuery('');
        setPicking(true);
      }}
      title={`${timeZoneLabel(timeZone, now)}${chosen ? '' : ` (${ui.browserShort})`}`}
      sx={{ ...topLinkSx, textTransform: 'none' }}
    >
      {`${ui.timeZone} - ${formatTime(now, timeZone, locale)} - ${cityName(timeZone)}`}
    </Button>
  );
}
