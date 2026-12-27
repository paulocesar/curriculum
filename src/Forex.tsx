import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  ACCOUNT_CURRENCIES,
  applyTemplate,
  calculatePosition,
  DEFAULT_FORM,
  deleteTemplate,
  type ForexForm,
  loadRates,
  loadSelectedTemplate,
  loadTemplates,
  matchTemplate,
  numberForCopy,
  type LotUnit,
  PAIRS,
  type Position,
  type Rates,
  rememberTemplate,
  saveTemplate,
  stepTemplate,
} from './forex.ts';
import CopyButton from './CopyButton.tsx';
import ForexNews from './ForexNews.tsx';
import MarketClock from './MarketClock.tsx';
import PageSection, { PageTitle, SectionNote } from './PageSection.tsx';
import LangToggle from './LangToggle.tsx';
import { resume } from './resume.ts';
import { RESUME_HREF } from './routes.ts';
import ThemeToggle from './ThemeToggle.tsx';
import TimeZonePicker from './TimeZonePicker.tsx';
import TopBar from './TopBar.tsx';
import { ACCENT, fieldSx, frameSx, LINE, PANEL_BG, TOP_HEIGHT, topLinkSx } from './style.ts';
import { useLang } from './useLang.ts';
import { useTimeZone } from './useTimeZone.ts';

type RatesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; date: string; rates: Rates; stale: boolean };

type Outcome = { position: Position; currency: string } | 'invalid' | null;

type NumberField = 'accountSize' | 'riskPercent' | 'stopLossPips';

export default function Forex() {
  const [lang, setLang] = useLang();
  const ui = resume[lang].ui;
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
  // Shared by whatever on the page shows times (for now the calendar).
  const [timeZone, timeZoneChosen, chooseTimeZone] = useTimeZone();
  const [rates, setRates] = useState<RatesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  // The template chosen last time, if any, fills the form and puts the focus
  // on the stop loss: only the pips are left to type before pressing Enter.
  const [remembered] = useState(() => loadSelectedTemplate());
  const [form, setForm] = useState<ForexForm>(() =>
    remembered ? applyTemplate(DEFAULT_FORM, remembered.values) : DEFAULT_FORM,
  );
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [templates, setTemplates] = useState(() => loadTemplates());
  const [template, setTemplate] = useState(remembered?.name ?? '');
  const stopLossRef = useRef<HTMLInputElement>(null);
  // Bumped to move the focus to the stop loss once the page has rendered the
  // template's values (on load with a remembered template, and on switching).
  const [focusStopLoss, setFocusStopLoss] = useState(remembered ? 1 : 0);
  const [saving, setSaving] = useState(false);
  const [templateName, setTemplateName] = useState('');
  // Whether a dialog is closing after a save or a delete, rather than a
  // cancel: then the focus goes to the stop loss instead of back to the button
  // that opened it.
  const [confirmed, setConfirmed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!focusStopLoss) return;
    stopLossRef.current?.focus();
    // Typing replaces the template's value instead of adding to it.
    stopLossRef.current?.select();
  }, [focusStopLoss]);

  useEffect(() => {
    document.title = ui.forexTitle;
  }, [ui.forexTitle]);

  useEffect(() => {
    let cancelled = false;
    loadRates().then(
      (result) => !cancelled && setRates({ status: 'ready', ...result }),
      () => !cancelled && setRates({ status: 'error' }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  /** Shows (and remembers for the next visit) a template, or none with ''. */
  const selectTemplate = (name: string) => {
    setTemplate(name);
    rememberTemplate(name || null);
  };

  // Changing anything but the stop loss selects the template that matches
  // the fields, or none.
  const set = (key: keyof ForexForm) => (e: { target: { value: string } }) => {
    const next = { ...form, [key]: e.target.value };
    setForm(next);
    if (key !== 'stopLossPips') selectTemplate(matchTemplate(next, templates, template));
  };

  const calculate = (e: FormEvent) => {
    e.preventDefault();
    if (rates.status !== 'ready') return;
    const position = calculatePosition(form, rates.rates);
    setOutcome(position ? { position, currency: form.accountCurrency } : 'invalid');
  };

  const reset = () => {
    setForm(DEFAULT_FORM);
    setOutcome(null);
    selectTemplate('');
  };

  const chooseTemplate = (name: string) => {
    selectTemplate(name);
    setForm((f) => applyTemplate(f, templates[name]));
    setFocusStopLoss((n) => n + 1);
    setOutcome(null);
  };

  const closeSaveDialog = () => {
    setSaving(false);
    setTemplateName('');
  };

  const confirmSave = () => {
    const name = templateName.trim();
    if (!name) return;
    saveTemplate(name, form);
    setTemplates(loadTemplates());
    selectTemplate(name);
    setConfirmed(true);
    closeSaveDialog();
  };

  const confirmDelete = () => {
    deleteTemplate(template);
    setTemplates(loadTemplates());
    selectTemplate('');
    setConfirmed(true);
    setDeleting(false);
  };

  // Once the dialog has finished closing, as the focus would otherwise be
  // given back to the button while it fades out.
  const afterDialog = () => {
    if (!confirmed) return;
    setConfirmed(false);
    setFocusStopLoss((n) => n + 1);
  };

  const retry = () => {
    setRates({ status: 'loading' });
    setAttempt((n) => n + 1);
  };

  const formatDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, { timeZone: 'UTC' });
  const decimals = (value: number) =>
    value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const labels: Record<NumberField, string> = {
    accountSize: ui.accountSize,
    riskPercent: ui.riskRatio,
    stopLossPips: ui.stopLoss,
  };

  // ↑ / ↓ in a number field switch to the previous / next template instead of
  // stepping the number. Fields with a list keep their own arrow keys.
  const switchTemplateOnArrow = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
    const names = Object.keys(templates);
    if (names.length === 0) return;
    e.preventDefault();
    chooseTemplate(stepTemplate(names, template, e.key === 'ArrowDown' ? 1 : -1));
  };

  const numberField = (key: NumberField) => (
    <TextField
      fullWidth
      size="small"
      type="number"
      label={labels[key]}
      value={form[key]}
      onChange={set(key)}
      onKeyDown={switchTemplateOnArrow}
      slotProps={{ htmlInput: { min: 0, step: 'any', inputMode: 'decimal' } }}
      inputRef={key === 'stopLossPips' ? stopLossRef : undefined}
      sx={fieldSx}
    />
  );

  return (
    <>
      <TopBar
        start={
          <>
            <PageTitle>{ui.projectNames.forex}</PageTitle>
            <TimeZonePicker lang={lang} timeZone={timeZone} chosen={timeZoneChosen} onChange={chooseTimeZone} />
          </>
        }
      >
        <Button size="small" variant="outlined" href={RESUME_HREF} sx={topLinkSx}>
          {ui.resume}
        </Button>
        <LangToggle lang={lang} onChange={setLang} label={ui.switchTo} />
        <ThemeToggle label={ui.darkTheme} />
      </TopBar>

      <PageSection title={ui.forexHeading}>
        {/* Templates, on the same grid as the fields: choose one in the first
            column; save the fields as one, or delete the chosen one, in the second. */}
        <Grid container spacing={2} className="no-print" sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              size="small"
              label={ui.selectTemplate}
              value={template}
              onChange={(e) => chooseTemplate(e.target.value)}
              // The menu would otherwise hand the focus back to this select when
              // it closes; a guard so the stop loss keeps it after the close
              // animation in real browsers (jsdom passes either way).
              slotProps={{ select: { MenuProps: { disableRestoreFocus: true } } }}
              disabled={Object.keys(templates).length === 0}
              sx={fieldSx}
            >
              {Object.keys(templates).map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack direction="row" spacing={2}>
              <Button type="button" variant="outlined" onClick={() => setSaving(true)} sx={topLinkSx}>
                {ui.saveTemplate}
              </Button>
              <Button
                type="button"
                variant="outlined"
                onClick={() => setDeleting(true)}
                disabled={!template}
                sx={topLinkSx}
              >
                {ui.deleteTemplate}
              </Button>
            </Stack>
          </Grid>
        </Grid>

        {/* A form so that Enter in any number field calculates. */}
        <Box component="form" noValidate onSubmit={calculate}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={ui.pair}
                value={form.pair}
                onChange={set('pair')}
                sx={fieldSx}
              >
                {PAIRS.map((pair) => (
                  <MenuItem key={pair} value={pair}>
                    {pair}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={ui.accountCurrency}
                value={form.accountCurrency}
                onChange={set('accountCurrency')}
                sx={fieldSx}
              >
                {ACCOUNT_CURRENCIES.map((currency) => (
                  <MenuItem key={currency} value={currency}>
                    {currency}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{numberField('accountSize')}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{numberField('riskPercent')}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{numberField('stopLossPips')}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack direction="row">
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label={ui.lotSize}
                  value={form.lotSize}
                  onChange={set('lotSize')}
                  onKeyDown={switchTemplateOnArrow}
                  slotProps={{ htmlInput: { min: 0, step: 'any', inputMode: 'decimal' } }}
                  sx={{ ...fieldSx, '& fieldset': { borderTopRightRadius: 0, borderBottomRightRadius: 0 } }}
                />
                <TextField
                  select
                  size="small"
                  value={form.lotUnit}
                  onChange={set('lotUnit')}
                  slotProps={{ htmlInput: { 'aria-label': ui.lotSize } }}
                  sx={{
                    ...fieldSx,
                    minWidth: 130,
                    ml: '-1px',
                    '& fieldset': { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
                  }}
                >
                  {(['lots', 'units'] as LotUnit[]).map((unit) => (
                    <MenuItem key={unit} value={unit}>
                      {ui.lotUnits[unit]}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
            </Grid>
          </Grid>

          {/* Calculate and reset on the left, the keyboard tip on the right. */}
          <Stack
            direction="row"
            className="no-print"
            useFlexGap
            sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1, mt: 2 }}
          >
            <Button
              variant="contained"
              disableElevation
              type="submit"
              disabled={rates.status !== 'ready'}
              sx={{ backgroundColor: ACCENT, height: TOP_HEIGHT }}
            >
              {ui.calculate}
            </Button>
            <Button
              type="button"
              onClick={reset}
              sx={{ color: ACCENT, textDecoration: 'underline', height: TOP_HEIGHT }}
            >
              {ui.reset}
            </Button>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ ml: { sm: 'auto' }, width: { xs: '100%', sm: 'auto' } }}
            >
              {ui.keysHint}
            </Typography>
          </Stack>
        </Box>

        {outcome === 'invalid' && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {ui.invalidInput}
          </Alert>
        )}
        {outcome && outcome !== 'invalid' && (
          <Box
            component="dl"
            sx={{
              ...frameSx,
              backgroundColor: PANEL_BG,
              mt: 2,
              mb: 0,
              display: 'grid',
              // One row of five on wide screens; two columns on phones, with
              // the amount at risk across the top.
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(5, 1fr)' },
              breakInside: 'avoid',
              // Each item: the label on top, the value and its copy button below.
              '& > div': {
                display: 'grid',
                gridTemplateAreas: '"label label" "value copy"',
                gridTemplateColumns: '1fr auto',
                // A label on two lines pushes the label row, not the value:
                // the values stay on one line across the items.
                gridTemplateRows: '1fr auto',
                alignItems: 'center',
                columnGap: 0.5,
                px: 1.5,
                py: 1,
                borderTop: { xs: `1px solid ${LINE}`, sm: 'none' },
              },
              '& > div:first-of-type': { gridColumn: { xs: '1 / -1', sm: 'auto' }, borderTop: 'none' },
              // Lines between the items: every one on wide screens; on phones
              // only before the right column (items 3 and 5).
              '& > div:nth-of-type(n+2)': { borderLeft: { xs: 'none', sm: `1px solid ${LINE}` } },
              '& > div:nth-of-type(2n+3)': { borderLeft: `1px solid ${LINE}` },
              '& dt': { gridArea: 'label', alignSelf: 'start', color: 'text.secondary', fontSize: '0.8125rem', lineHeight: 1.3 },
              '& dd': { m: 0 },
              '& dd:first-of-type': {
                gridArea: 'value',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              },
              '& dd:last-of-type': { gridArea: 'copy', display: 'flex', minHeight: 30 },
            }}
          >
            {[
              {
                label: ui.amountAtRisk,
                value: outcome.position.amountAtRisk.toLocaleString(locale, {
                  style: 'currency',
                  currency: outcome.currency,
                }),
              },
              {
                label: ui.positionUnits,
                value: outcome.position.units.toLocaleString(locale, { maximumFractionDigits: 0 }),
                copy: numberForCopy(outcome.position.units, 0),
              },
              { label: ui.lots, value: decimals(outcome.position.lots), copy: numberForCopy(outcome.position.lots, 2) },
              {
                label: ui.miniLots,
                value: decimals(outcome.position.miniLots),
                copy: numberForCopy(outcome.position.miniLots, 2),
              },
              {
                label: ui.microLots,
                value: decimals(outcome.position.microLots),
                copy: numberForCopy(outcome.position.microLots, 2),
              },
            ].map(({ label, value, copy }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
                <dd aria-hidden={copy === undefined || undefined}>
                  {copy !== undefined && <CopyButton text={copy} label={`${ui.copy}: ${label}`} messages={ui} />}
                </dd>
              </div>
            ))}
          </Box>
        )}

        <Box sx={{ mt: 2 }}>
          {rates.status === 'loading' && <SectionNote>{ui.ratesLoading}</SectionNote>}
          {rates.status === 'error' && (
            <Alert
              severity="error"
              sx={{ mb: 1 }}
              action={
                <Button color="inherit" size="small" onClick={retry}>
                  {ui.retry}
                </Button>
              }
            >
              {ui.ratesError}
            </Alert>
          )}
          {rates.status === 'ready' && (
            <>
              {rates.stale && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  {ui.ratesStale}
                </Alert>
              )}
              <SectionNote>{ui.ratesSource.replace('{date}', formatDate(rates.date))}</SectionNote>
            </>
          )}
          <SectionNote>{ui.disclaimer}</SectionNote>
        </Box>
      </PageSection>

      <ForexNews lang={lang} timeZone={timeZone} />
      <MarketClock lang={lang} timeZone={timeZone} />

      <Dialog
        open={saving}
        onClose={closeSaveDialog}
        disableRestoreFocus={confirmed}
        slotProps={{ transition: { onExited: afterDialog } }}
      >
        <DialogTitle>{ui.saveTemplate}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label={ui.templateName}
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              // Otherwise the Enter goes on to the "Save template" button,
              // focused again as the dialog closes, and reopens the dialog.
              e.preventDefault();
              confirmSave();
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeSaveDialog} sx={{ color: ACCENT }}>
            {ui.cancel}
          </Button>
          <Button onClick={confirmSave} disabled={!templateName.trim()} sx={{ color: ACCENT }}>
            {ui.save}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleting}
        onClose={() => setDeleting(false)}
        disableRestoreFocus={confirmed}
        slotProps={{ transition: { onExited: afterDialog } }}
      >
        <DialogTitle>{ui.deleteTemplate}</DialogTitle>
        <DialogContent>
          <DialogContentText>{ui.deleteTemplateConfirm.replace('{name}', template)}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(false)} sx={{ color: ACCENT }}>
            {ui.cancel}
          </Button>
          <Button onClick={confirmDelete} sx={{ color: ACCENT }}>
            {ui.delete}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
