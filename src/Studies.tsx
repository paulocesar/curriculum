import { useEffect, useMemo, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import GitHubIcon from '@mui/icons-material/GitHub';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LangToggle from './LangToggle.tsx';
import { resume } from './resume.ts';
import { RESUME_HREF } from './routes.ts';
import ThemeToggle from './ThemeToggle.tsx';
import TopBar from './TopBar.tsx';
import { activeSectionIndex, GIST_URL, loadStudies, parseSections, type StudyFile } from './studies.ts';
import { ACCENT, CARD_BG, CODE_BG, LINE, PRE_BG, SIDE_BAR, topLinkSx } from './style.ts';
import { useLang } from './useLang.ts';

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; files: StudyFile[]; stale: boolean };

// Height of the sticky selector bar on small screens, so a topic scrolled to
// is not hidden under it. Also the line that decides which topic is "current".
const MOBILE_BAR = 120;
const TOP_ID = 'studies-top';

const markdownStyle = {
  overflowWrap: 'anywhere',
  '& h1': { fontSize: '1.6rem', fontWeight: 600, color: ACCENT, mt: 4, mb: 2, pb: 0.5, borderBottom: `1px solid ${LINE}` },
  '& section:first-of-type h1': { mt: 0 },
  '& h2': { fontSize: '1.25rem', fontWeight: 600, color: ACCENT, mt: 3, mb: 1 },
  '& h3, & h4, & h5, & h6': { fontSize: '1.05rem', fontWeight: 600, mt: 2, mb: 1 },
  '& p, & li': { lineHeight: 1.7 },
  '& code': { fontFamily: 'monospace', fontSize: '0.9em' },
  '& :not(pre) > code': { backgroundColor: CODE_BG, borderRadius: 1, px: 0.5 },
  '& pre': { backgroundColor: PRE_BG, borderRadius: 2, p: 1.5, overflowX: 'auto' },
  '& blockquote': { borderLeft: `3px solid ${SIDE_BAR}`, color: 'text.secondary', m: 0, pl: 2 },
  '& table': { borderCollapse: 'collapse', display: 'block', overflowX: 'auto' },
  '& th, & td': { border: `1px solid ${LINE}`, px: 1, py: 0.5 },
  '& img': { maxWidth: '100%' },
} as const;

export default function Studies() {
  const [lang, setLang] = useLang();
  const ui = resume[lang].ui;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    document.title = ui.studiesTitle;
  }, [ui.studiesTitle]);

  // Fetched on every visit (and retry) so gist edits show up without a rebuild.
  useEffect(() => {
    let cancelled = false;
    loadStudies().then(
      (result) => !cancelled && setState({ status: 'ready', ...result }),
      () => !cancelled && setState({ status: 'error' }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const files = state.status === 'ready' ? state.files : [];
  const file = files.find((f) => f.name === selected) ?? files[0];
  const sections = useMemo(() => (file ? parseSections(file.content) : []), [file]);
  const topics = sections.filter((s) => s.title !== null);

  // Highlights the topic being read.
  useEffect(() => {
    const ids = sections.filter((s) => s.title !== null).map((s) => s.id);
    const onScroll = () => {
      const tops = ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      setActive(Math.max(0, activeSectionIndex(tops, MOBILE_BAR)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);

  const goToTopic = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectFile = (name: string) => {
    if (name === file?.name) return;
    setSelected(name);
    setActive(0);
    document.getElementById(TOP_ID)?.scrollIntoView({ block: 'start' });
  };

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  };

  return (
    <>
      <TopBar id={TOP_ID}>
        <Button size="small" variant="outlined" href={RESUME_HREF} sx={topLinkSx}>
          {ui.resume}
        </Button>
        <Button
          size="small"
          variant="outlined"
          href={GIST_URL}
          target="_blank"
          rel="noreferrer"
          startIcon={<GitHubIcon />}
          sx={topLinkSx}
        >
          {ui.viewSource}
        </Button>
        <LangToggle lang={lang} onChange={setLang} label={ui.switchTo} />
        <ThemeToggle label={ui.darkTheme} />
      </TopBar>

      <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: ACCENT, mb: 1 }}>
        {ui.studies}
      </Typography>
      <Typography color="text.secondary" sx={{ lineHeight: 1.7, mb: 3 }}>
        {ui.studiesIntro}
      </Typography>

      {state.status === 'loading' && (
        <Stack sx={{ alignItems: 'center', py: 6 }}>
          <CircularProgress aria-label={ui.loading} sx={{ color: ACCENT }} />
        </Stack>
      )}

      {state.status === 'error' && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retry}>
              {ui.retry}
            </Button>
          }
        >
          {ui.loadError}
        </Alert>
      )}

      {state.status === 'ready' && !file && <Typography color="text.secondary">{ui.noStudies}</Typography>}

      {state.status === 'ready' && file && (
        <>
          {state.stale && (
            <Alert severity="warning" className="no-print" sx={{ mb: 2 }}>
              {ui.staleNote}
            </Alert>
          )}

          {/* Small screens: sticky selectors at the top. */}
          <Stack
            direction="row"
            spacing={1}
            className="no-print"
            sx={{
              display: { xs: 'flex', md: 'none' },
              position: 'sticky',
              top: 0,
              zIndex: 1,
              backgroundColor: CARD_BG,
              py: 1.5,
              mb: 2,
              borderBottom: `1px solid ${LINE}`,
            }}
          >
            <TextField
              select
              size="small"
              label={ui.subject}
              value={file.name}
              onChange={(e) => selectFile(e.target.value)}
              sx={{ flex: 1, minWidth: 0 }}
            >
              {files.map((f) => (
                <MenuItem key={f.name} value={f.name}>{f.label}</MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label={ui.topic}
              value={topics[active]?.id ?? ''}
              onChange={(e) => goToTopic(e.target.value)}
              disabled={topics.length === 0}
              sx={{ flex: 1, minWidth: 0 }}
            >
              {topics.map((t, i) => (
                <MenuItem key={t.id} value={t.id}>{`${i + 1}. ${t.title}`}</MenuItem>
              ))}
            </TextField>
          </Stack>

          <Grid container spacing={4}>
            {/* Large screens: sticky index on the side. */}
            <Grid size={{ md: 3 }} className="no-print" sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box
                component="nav"
                aria-label={ui.studiesNav}
                sx={{ position: 'sticky', top: 16, maxHeight: 'calc(100vh - 32px)', overflowY: 'auto' }}
              >
                <List dense disablePadding>
                  {files.map((f) => (
                    <Box key={f.name}>
                      <ListItemButton
                        selected={f.name === file.name}
                        onClick={() => selectFile(f.name)}
                        sx={{ borderRadius: 1 }}
                      >
                        <ListItemText primary={f.label} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
                      </ListItemButton>
                      {f.name === file.name && (
                        <List dense disablePadding>
                          {topics.map((t, i) => (
                            <ListItemButton
                              key={t.id}
                              selected={i === active}
                              onClick={() => goToTopic(t.id)}
                              sx={{ pl: 3, borderRadius: 1 }}
                            >
                              <ListItemText primary={`${i + 1}. ${t.title}`} />
                            </ListItemButton>
                          ))}
                        </List>
                      )}
                    </Box>
                  ))}
                </List>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 9 }} sx={{ ...markdownStyle, '@media print': { width: '100%' } }}>
              {sections.map((s) => (
                <Box
                  component="section"
                  key={s.id}
                  id={s.id}
                  sx={{ scrollMarginTop: { xs: MOBILE_BAR, md: 16 } }}
                >
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: ({ href, children }) => (
                        <Link href={href} target="_blank" rel="noreferrer">{children}</Link>
                      ),
                    }}
                  >
                    {s.content}
                  </Markdown>
                </Box>
              ))}
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}
