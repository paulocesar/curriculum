import { useId } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import {
  arcSpan,
  type Arc,
  dialAngle,
  groupMarkets,
  layoutRings,
  marketArc,
  MARKETS,
  type MarketTime,
  marketStatus,
} from './marketClock.ts';
import { formatTime } from './timeZone.ts';
import { useNow } from './useNow.ts';
import { type Lang, resume } from './resume.ts';
import PageSection, { SectionNote } from './PageSection.tsx';
import { ACCENT, CARD_BG, frameSx, LINE, PANEL_BG, TOP_HEIGHT } from './style.ts';

// Dial geometry, in the units of the viewBox (-SIZE..SIZE).
const SIZE = 300;
const OUTER = 290; // outer edge of the hour band
const FACE = 255; // inner edge of the hour band
const RING_OUTER = 238; // middle of the outermost ring of markets
const RING_STEP = 20;
const RING_WIDTH = 16;
const LABEL_SIZE = 11.5;
const LABEL_SHIFT = LABEL_SIZE * 0.35;

const point = (angle: number, r: number) => {
  const rad = (angle * Math.PI) / 180;
  return { x: r * Math.sin(rad), y: -r * Math.cos(rad) };
};

/** An arc path at radius `r`, clockwise; counterclockwise when `reverse`. */
function arcPath(arc: Arc, r: number, reverse = false) {
  const [from, to] = reverse ? [arc.end, arc.start] : [arc.start, arc.end];
  const a = point(from, r);
  const b = point(to, r);
  const large = arcSpan(arc) > 180 ? 1 : 0;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 ${large} ${reverse ? 0 : 1} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

function Hand({ angle, length, width }: { angle: number; length: number; width: number }) {
  const tip = point(angle, length);
  return <line x1={0} y1={0} x2={tip.x} y2={tip.y} stroke={ACCENT} strokeWidth={width} strokeLinecap="round" />;
}

/** The 24-hour dial: the hours of `timeZone` around, the markets on rings, the hands. */
function Dial({ now, timeZone, label }: { now: Date; timeZone: string; label: string }) {
  const id = useId();
  const rings = layoutRings(MARKETS.map((m) => marketArc(m, now, timeZone)));
  const hour = dialAngle(now, timeZone);
  // The minute hand: the minutes of the zone (some zones are off by half an hour).
  const minuteAngle = ((hour * 4) % 60) * 6;

  return (
    <Box
      component="svg"
      role="img"
      aria-label={label}
      viewBox={`${-SIZE} ${-SIZE} ${SIZE * 2} ${SIZE * 2}`}
      sx={{ display: 'block', width: '100%', maxWidth: 560, mx: 'auto', color: 'text.primary' }}
    >
      <circle r={(OUTER + FACE) / 2} fill="none" stroke={ACCENT} strokeWidth={OUTER - FACE} />
      <circle r={FACE} fill={CARD_BG} />
      {Array.from({ length: 24 }, (_, h) => {
        const p = point(h * 15, (OUTER + FACE) / 2);
        return (
          <text
            key={h}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={CARD_BG}
            fontSize={16}
            fontWeight={600}
          >
            {String(h).padStart(2, '0')}
          </text>
        );
      })}

      {rings.map((ring, i) =>
        ring.map((arc) => {
          const r = RING_OUTER - i * RING_STEP;
          const open = marketStatus(arc.market, now).open;
          const color = open ? ACCENT : LINE;
          const middle = (arc.label.start + arcSpan(arc.label) / 2) % 360;
          // Labels on the lower half run the other way, so they read left to right.
          const reverse = middle > 90 && middle < 270;
          const pathId = `${id}-${arc.market.name.replaceAll(' ', '-')}`;
          // The text path: half a turn centered on the label's session, so a
          // name longer than a short session is still drawn (text past the end
          // of a path is dropped), centered on the bar.
          const textArc = { start: (middle + 270) % 360, end: (middle + 90) % 360 };
          return (
            <g key={arc.market.name} data-market={arc.market.name} data-open={String(open)}>
              {/* The lunch break, as a thin line between the sessions. */}
              <path d={arcPath(arc, r)} fill="none" stroke={color} strokeWidth={2} />
              {arc.sessions.map((s) => (
                <path key={s.start} d={arcPath(s, r)} fill="none" stroke={color} strokeWidth={RING_WIDTH} />
              ))}
              {/* The text sits on its path: the path is moved by half a letter
                  (inward clockwise, outward reversed) so the text is centered on the
                  bar (dominant-baseline is not applied to textPath everywhere). */}
              <path id={pathId} d={arcPath(textArc, reverse ? r + LABEL_SHIFT : r - LABEL_SHIFT, reverse)} fill="none" />
              <text
                fontSize={LABEL_SIZE}
                fontWeight={600}
                // On <text>, not <textPath>: Firefox ignores it there.
                textAnchor="middle"
                fill={open ? CARD_BG : 'currentColor'}
                fillOpacity={open ? 1 : 0.7}
              >
                <textPath href={`#${pathId}`} startOffset="50%">
                  {arc.market.name}
                </textPath>
              </text>
            </g>
          );
        }),
      )}

      <Hand angle={hour} length={150} width={7} />
      <Hand angle={minuteAngle} length={225} width={4} />
      <circle r={9} fill={ACCENT} />
    </Box>
  );
}

function MarketList({ title, items, describe, empty }: {
  title: string;
  items: MarketTime[];
  describe: (item: MarketTime) => string;
  empty: string;
}) {
  const id = useId();
  return (
    <Box role="group" aria-labelledby={id} sx={{ ...frameSx, height: '100%' }}>
      <Typography
        id={id}
        sx={{ fontWeight: 600, backgroundColor: PANEL_BG, minHeight: TOP_HEIGHT, px: 1.5, display: 'flex', alignItems: 'center' }}
      >
        {title}
      </Typography>
      {items.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ px: 1.5, py: 1 }}>
          {empty}
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {items.map((item) => (
            <Box
              component="li"
              key={item.market.name}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 1,
                px: 1.5,
                py: 0.75,
                borderTop: `1px solid ${LINE}`,
                fontSize: '0.875rem',
              }}
            >
              <span>{item.market.name}</span>
              <Box component="span" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                {describe(item)}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

/** Which exchanges open, are open or close soon, and a 24-hour clock of them, in `timeZone`. */
export default function MarketClock({ lang, timeZone }: { lang: Lang; timeZone: string }) {
  const ui = resume[lang].ui;
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
  const now = useNow();
  const groups = groupMarkets(MARKETS, now);

  const time = (item: MarketTime) => formatTime(item.at, timeZone, locale);
  const soon = (item: MarketTime) =>
    ui.marketOpensIn.replace('{time}', time(item)).replace('{minutes}', String(item.minutes));
  const until = (item: MarketTime) => ui.marketCloses.replace('{time}', time(item));

  return (
    <PageSection title={ui.marketsHeading}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <MarketList title={ui.marketsOpeningSoon} items={groups.openingSoon} describe={soon} empty={ui.noMarkets} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <MarketList title={ui.marketsOpen} items={groups.open} describe={until} empty={ui.noMarkets} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <MarketList title={ui.marketsClosingSoon} items={groups.closingSoon} describe={soon} empty={ui.noMarkets} />
        </Grid>
      </Grid>

      <Box sx={{ breakInside: 'avoid', mt: 3 }}>
        <Typography
          data-testid="market-time"
          component="p"
          variant="h4"
          sx={{ textAlign: 'center', fontWeight: 600, color: ACCENT, fontVariantNumeric: 'tabular-nums', mb: 1 }}
        >
          {/* 24-hour, like the dial, whatever the language. */}
          {now.toLocaleTimeString(locale, { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
        </Typography>
        <Dial now={now} timeZone={timeZone} label={ui.marketClockLabel} />
      </Box>

      <Box sx={{ mt: 2 }}>
        <SectionNote>{ui.marketsNote}</SectionNote>
      </Box>
    </PageSection>
  );
}
