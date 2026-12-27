import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  groupByDay,
  type Impact,
  loadNews,
  NEWS_RETRY_MS,
  NEWS_SOURCE_URL,
  NewsNotPublishedError,
  type NewsEvent,
  nextEvent,
} from './forexNews.ts';
import { dayKey, formatTime } from './timeZone.ts';
import { useNow } from './useNow.ts';
import { type Lang, resume } from './resume.ts';
import PageSection, { SectionNote } from './PageSection.tsx';
import { ACCENT, frameSx, IMPACT_COLORS, LINE, PANEL_BG, TOP_HEIGHT } from './style.ts';

type NewsState =
  | { status: 'loading' }
  | { status: 'error' }
  // Not published yet (before the first run of the Action): tried again by itself.
  | { status: 'pending' }
  | { status: 'ready'; events: NewsEvent[]; stale: boolean };

function ImpactIcon({ impact, label }: { impact: Impact; label: string }) {
  return (
    <Box
      role="img"
      aria-label={label}
      title={label}
      sx={{ display: 'inline-block', width: 14, height: 12, borderRadius: '2px', backgroundColor: IMPACT_COLORS[impact] }}
    />
  );
}

/** The week's calendar, one day at a time, at the times of `timeZone`. */
export default function ForexNews({ lang, timeZone }: { lang: Lang; timeZone: string }) {
  const ui = resume[lang].ui;
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
  const now = useNow();
  const [news, setNews] = useState<NewsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  // The day chosen with ‹ ›, in the zone it was chosen in; else (or once the
  // zone changes) today, or the nearest day with events.
  const [chosenDay, setChosenDay] = useState<{ day: string; timeZone: string } | null>(null);
  const day = chosenDay?.timeZone === timeZone ? chosenDay.day : null;
  const setDay = (key: string) => setChosenDay({ day: key, timeZone });

  useEffect(() => {
    let cancelled = false;
    loadNews().then(
      (result) => !cancelled && setNews({ status: 'ready', ...result }),
      (error: unknown) =>
        !cancelled && setNews({ status: error instanceof NewsNotPublishedError ? 'pending' : 'error' }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    if (news.status !== 'pending') return;
    const timer = setTimeout(() => setAttempt((n) => n + 1), NEWS_RETRY_MS);
    return () => clearTimeout(timer);
  }, [news]);

  const days = useMemo(
    () => (news.status === 'ready' ? groupByDay(news.events, timeZone) : []),
    [news, timeZone],
  );
  const today = dayKey(now, timeZone);
  const shownIndex = (() => {
    const chosen = days.findIndex((d) => d.day === day);
    if (chosen >= 0) return chosen;
    const upcoming = days.findIndex((d) => d.day >= today);
    return upcoming >= 0 ? upcoming : days.length - 1;
  })();
  const shown = days[shownIndex];
  const next = news.status === 'ready' ? nextEvent(news.events, now) : undefined;

  const retry = () => {
    setNews({ status: 'loading' });
    setAttempt((n) => n + 1);
  };

  const dayLabel = (key: string) => {
    // Noon UTC of that day, formatted in UTC, is that day wherever the zone.
    const label = new Date(`${key}T12:00:00Z`).toLocaleDateString(locale, {
      timeZone: 'UTC',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    return key === today ? `${ui.today}: ${label}` : label;
  };

  const [before, after] = ui.newsSource.split('{source}');

  return (
    <PageSection title={ui.newsHeading} className="no-print">

      {news.status === 'loading' && (
        <SectionNote>{ui.newsLoading}</SectionNote>
      )}
      {(news.status === 'error' || news.status === 'pending') && (
        <Alert
          severity={news.status === 'error' ? 'error' : 'info'}
          action={
            <Button color="inherit" size="small" onClick={retry}>
              {ui.retry}
            </Button>
          }
        >
          {news.status === 'error' ? ui.newsError : ui.newsPending}
        </Alert>
      )}
      {news.status === 'ready' && (
        <>
          {news.stale && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {ui.newsStale}
            </Alert>
          )}
          {shown ? (
            <Box sx={frameSx}>
              {/* ‹ day › */}
              <Stack
                direction="row"
                sx={{ alignItems: 'center', backgroundColor: PANEL_BG, minHeight: TOP_HEIGHT, px: 0.5 }}
              >
                <IconButton
                  size="small"
                  aria-label={ui.previousDay}
                  disabled={shownIndex === 0}
                  onClick={() => setDay(days[shownIndex - 1].day)}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
                <Typography data-testid="news-day" sx={{ fontWeight: 600, px: 1 }}>
                  {dayLabel(shown.day)}
                </Typography>
                <IconButton
                  size="small"
                  aria-label={ui.nextDay}
                  disabled={shownIndex === days.length - 1}
                  onClick={() => setDay(days[shownIndex + 1].day)}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              </Stack>
              <Box sx={{ overflowX: 'auto' }}>
                <Table
                  size="small"
                  sx={{
                    '& td, & th': { borderColor: LINE, whiteSpace: 'nowrap' },
                    // The frame draws the last line.
                    '& tbody tr:last-of-type td': { borderBottom: 0 },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>{ui.newsTime}</TableCell>
                      <TableCell>{ui.newsCurrency}</TableCell>
                      <TableCell align="center">{ui.newsImpact}</TableCell>
                      <TableCell>{ui.newsEvent}</TableCell>
                      <TableCell align="right">{ui.newsForecast}</TableCell>
                      <TableCell align="right">{ui.newsPrevious}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {shown.events.map((e, i) => {
                      const time = e.impact === 'Holiday' ? ui.allDay : formatTime(e.date, timeZone, locale);
                      // Events at the same time as the one above show no time, as in
                      // most calendars.
                      const above = shown.events[i - 1];
                      const sameTime =
                        above && above.impact !== 'Holiday' && e.impact !== 'Holiday' && above.date === e.date;
                      return (
                        <TableRow key={`${e.date}-${e.country}-${e.title}`}>
                          <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>
                            <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
                              {e === next ? (
                                <PlayArrowIcon
                                  titleAccess={ui.nextEvent}
                                  aria-label={ui.nextEvent}
                                  sx={{ fontSize: 16, color: IMPACT_COLORS.High }}
                                />
                              ) : (
                                <Box sx={{ width: 16 }} />
                              )}
                              {sameTime ? '' : time}
                            </Stack>
                          </TableCell>
                          <TableCell>{e.country}</TableCell>
                          <TableCell align="center">
                            <ImpactIcon impact={e.impact} label={ui.impacts[e.impact]} />
                          </TableCell>
                          <TableCell sx={{ fontWeight: e === next ? 600 : undefined }}>{e.title}</TableCell>
                          <TableCell align="right">{e.forecast}</TableCell>
                          <TableCell align="right">{e.previous}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>
            </Box>
          ) : (
            <SectionNote>{ui.noNewsWeek}</SectionNote>
          )}
        </>
      )}

      <Box sx={{ mt: 2 }}>
        <SectionNote>
          {before}
          <Link href={NEWS_SOURCE_URL} target="_blank" rel="noreferrer" sx={{ color: ACCENT }}>
            Forex Factory
          </Link>
          {after}
        </SectionNote>
      </Box>
    </PageSection>
  );
}
