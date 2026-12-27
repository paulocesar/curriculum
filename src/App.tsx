import { useEffect, type ReactNode } from 'react';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import LangToggle from './LangToggle.tsx';
import ProjectsMenu from './ProjectsMenu.tsx';
import ThemeToggle from './ThemeToggle.tsx';
import TopBar from './TopBar.tsx';
import { contact, resume } from './resume.ts';
import { STUDIES_HREF } from './routes.ts';
import { ACCENT, HEADER_BG, LINE, SIDE_BAR, topLinkSx } from './style.ts';
import { useLang } from './useLang.ts';

// Light gray side bar shared by experience entries and skill groups.
const sideBar = { borderLeft: `3px solid ${SIDE_BAR}`, pl: 2, py: 0.25, breakInside: 'avoid' } as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section" sx={{ mt: 4, breakInside: 'avoid' }}>
      <Typography variant="h6" sx={{ fontWeight: 600, color: ACCENT, letterSpacing: 0.5 }}>
        {title}
      </Typography>
      <Divider sx={{ mb: 2, borderColor: ACCENT, opacity: 0.4 }} />
      {children}
    </Box>
  );
}

function Placeholder({ show, note, children }: { show?: boolean; note: string; children: ReactNode }) {
  if (!show) return <>{children}</>;
  return (
    <Box
      title={note}
      sx={{ border: '1px dashed #c0841a', borderRadius: 2, p: 1.5, position: 'relative' }}
    >
      {children}
      <Typography variant="caption" sx={{ color: '#c0841a', fontStyle: 'italic' }} className="no-print">
        {note}
      </Typography>
    </Box>
  );
}

const headerLink = { color: 'white', textDecorationColor: 'rgba(255,255,255,0.4)' };

function App() {
  const [lang, setLang] = useLang();
  const r = resume[lang];

  useEffect(() => {
    document.title = r.ui.title;
  }, [r.ui.title]);

  return (
    <>
      <TopBar>
        <Button size="small" variant="outlined" href={STUDIES_HREF} sx={topLinkSx}>
          {r.ui.studies}
        </Button>
        <ProjectsMenu label={r.ui.projectsMenu} names={r.ui.projectNames} />
        <Button size="small" variant="outlined" onClick={() => window.print()} sx={topLinkSx}>
          {r.ui.print}
        </Button>
        <LangToggle lang={lang} onChange={setLang} label={r.ui.switchTo} />
        <ThemeToggle label={r.ui.darkTheme} />
      </TopBar>

      <Grid
        container
        spacing={2}
        sx={{ backgroundColor: HEADER_BG, color: 'white', borderRadius: 3, p: 3, alignItems: 'center' }}
      >
        <Grid size={{ xs: 12, sm: 4 }} sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-start' } }}>
          <a href={`https://${contact.github}`} target="_blank" rel="noreferrer">
            <Avatar alt={contact.name} src={contact.avatar} sx={{ width: 160, height: 160 }} />
          </a>
        </Grid>
        <Grid size={{ xs: 12, sm: 8 }} sx={{ textAlign: { xs: 'center', sm: 'right' } }}>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>{contact.name}</Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.85, mb: 1 }}>
            {r.headline} · {r.location}
          </Typography>
          <Stack spacing={0.25}>
            <Link href={`mailto:${contact.email}`} sx={headerLink}>{contact.email}</Link>
            <Link href={`https://${contact.site}`} target="_blank" rel="noreferrer" sx={headerLink}>{contact.site}</Link>
            <Link href={`https://${contact.github}`} target="_blank" rel="noreferrer" sx={headerLink}>{contact.github}</Link>
            <Link href={`https://www.${contact.linkedin}`} target="_blank" rel="noreferrer" sx={headerLink}>{contact.linkedin}</Link>
          </Stack>
        </Grid>
      </Grid>

      <Box sx={{ px: { xs: 1, sm: 3 }, pb: 2 }}>
        <Section title={r.ui.summary}>
          {r.summary.map((p) => (
            <Typography key={p} component="p" sx={{ lineHeight: 1.7, mb: 1.5 }}>{p}</Typography>
          ))}
        </Section>

        <Section title={r.ui.experience}>
          <Stack spacing={2}>
            {r.experience.map((e) => (
              <Placeholder key={e.company + e.role} show={e.placeholder} note={r.ui.placeholderNote}>
                <Box sx={sideBar}>
                  <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <Typography sx={{ fontWeight: 600, lineHeight: 1.4 }}>
                      {e.role}
                      <Box component="span" sx={{ fontWeight: 400, color: 'text.secondary' }}> · {e.company}</Box>
                    </Typography>
                    <Typography variant="body2" sx={{ color: ACCENT, fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {e.period}
                    </Typography>
                  </Stack>
                  {(e.location || e.workMode) && (
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.5 }}>
                      {e.location && (
                        <Typography variant="body2" color="text.secondary">{e.location}</Typography>
                      )}
                      {e.workMode && (
                        <Chip label={e.workMode} size="small" variant="outlined" sx={{ height: 20, fontSize: 12 }} />
                      )}
                    </Stack>
                  )}
                  {e.highlights.length > 0 && (
                    <Box component="ul" sx={{ mt: 0.75, mb: 0, pl: 3 }}>
                      {e.highlights.map((h) => (
                        <Typography component="li" key={h} variant="body2" sx={{ lineHeight: 1.7 }}>{h}</Typography>
                      ))}
                    </Box>
                  )}
                </Box>
              </Placeholder>
            ))}
          </Stack>
        </Section>

        <Section title={r.ui.skills}>
          <Stack spacing={2}>
            {r.skills.map((s) => (
              <Box key={s.group} sx={sideBar}>
                <Typography sx={{ fontWeight: 600, lineHeight: 1.4 }}>{s.group}</Typography>
                <Stack spacing={1} sx={{ mt: 0.75 }}>
                  {s.levels.map((l) => (
                    <Grid container key={l.level} spacing={1} sx={{ alignItems: 'baseline' }}>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <Typography variant="body2" sx={{ color: ACCENT, fontWeight: 500 }}>{l.level}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 9 }} sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                        {l.items.map((i) => <Chip key={i} label={i} size="small" variant="outlined" />)}
                      </Grid>
                    </Grid>
                  ))}
                </Stack>
              </Box>
            ))}
          </Stack>
          <Box component="dl" sx={{ mt: 2, mb: 0, breakInside: 'avoid' }}>
            {r.skillLevels.map((l) => (
              <Typography key={l.level} component="div" variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                <Box component="dt" sx={{ display: 'inline', fontWeight: 600, color: ACCENT }}>{l.level}</Box>
                {': '}
                <Box component="dd" sx={{ display: 'inline', m: 0 }}>{l.note}</Box>
              </Typography>
            ))}
          </Box>
        </Section>

        <Section title={r.ui.projects}>
          <Grid container spacing={2}>
            {r.projects.map((p) => (
              <Grid key={p.name} size={{ xs: 12, sm: 6 }}>
                <Box sx={{ border: `1px solid ${LINE}`, borderRadius: 2, p: 1.5, height: '100%' }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link href={p.url} target="_blank" rel="noreferrer" sx={{ fontWeight: 600, color: ACCENT }}>
                      {p.name}
                    </Link>
                    <Chip label={p.tech} size="small" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{p.description}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Section>

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 7 }}>
            <Section title={r.ui.education}>
              {r.education.map((e) => (
                <Placeholder key={e.institution + e.degree} show={e.placeholder} note={r.ui.placeholderNote}>
                  <Typography sx={{ fontWeight: 600 }}>{e.degree}</Typography>
                  <Typography variant="body2" color="text.secondary">{e.institution} · {e.period}</Typography>
                </Placeholder>
              ))}
            </Section>
          </Grid>
          <Grid size={{ xs: 12, sm: 5 }}>
            <Section title={r.ui.languages}>
              {r.languages.map((l) => (
                <Stack key={l.name} direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{l.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{l.level}</Typography>
                </Stack>
              ))}
            </Section>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default App;
