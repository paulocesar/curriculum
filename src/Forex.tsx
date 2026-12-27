import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  ACCOUNT_CURRENCIES,
  calculatePosition,
  DEFAULT_FORM,
  type ForexForm,
  loadRates,
  loadTemplates,
  numberForCopy,
  type LotUnit,
  PAIRS,
  type Position,
  type Rates,
  saveTemplate,
} from './forex.ts';
import CopyButton from './CopyButton.tsx';
import LangToggle from './LangToggle.tsx';
import { resume } from './resume.ts';
import { RESUME_HREF } from './routes.ts';
import { ACCENT, topLinkSx } from './style.ts';
import { useLang } from './useLang.ts';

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
  const [rates, setRates] = useState<RatesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<ForexForm>(DEFAULT_FORM);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [templates, setTemplates] = useState(() => loadTemplates());
  const [template, setTemplate] = useState('');
  const [saving, setSaving] = useState(false);
  const [templateName, setTemplateName] = useState('');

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

  const set = (key: keyof ForexForm) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const calculate = () => {
    if (rates.status !== 'ready') return;
    const position = calculatePosition(form, rates.rates);
    setOutcome(position ? { position, currency: form.accountCurrency } : 'invalid');
  };

  const reset = () => {
    setForm(DEFAULT_FORM);
    setOutcome(null);
    setTemplate('');
  };

  const chooseTemplate = (name: string) => {
    setTemplate(name);
    setForm(templates[name]);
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
    setTemplate(name);
    closeSaveDialog();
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

  const numberField = (key: NumberField) => (
    <TextField
      fullWidth
      type="number"
      label={labels[key]}
      value={form[key]}
      onChange={set(key)}
      slotProps={{ htmlInput: { min: 0, step: 'any', inputMode: 'decimal' } }}
    />
  );

  return (
    <>
      <Stack direction="row" spacing={1} className="no-print" sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <Button size="small" variant="outlined" href={RESUME_HREF} sx={topLinkSx}>
          {ui.resume}
        </Button>
        <LangToggle lang={lang} onChange={setLang} label={ui.switchTo} />
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 3 }}
      >
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: ACCENT }}>
          {ui.forexHeading}
        </Typography>
        <TextField
          select
          size="small"
          label={ui.selectTemplate}
          value={template}
          onChange={(e) => chooseTemplate(e.target.value)}
          disabled={Object.keys(templates).length === 0}
          sx={{ minWidth: 220 }}
        >
          {Object.keys(templates).map((name) => (
            <MenuItem key={name} value={name}>
              {name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField select fullWidth label={ui.pair} value={form.pair} onChange={set('pair')}>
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
            label={ui.accountCurrency}
            value={form.accountCurrency}
            onChange={set('accountCurrency')}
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
              type="number"
              label={ui.lotSize}
              value={form.lotSize}
              onChange={set('lotSize')}
              slotProps={{ htmlInput: { min: 0, step: 'any', inputMode: 'decimal' } }}
              sx={{ '& fieldset': { borderTopRightRadius: 0, borderBottomRightRadius: 0 } }}
            />
            <TextField
              select
              value={form.lotUnit}
              onChange={set('lotUnit')}
              slotProps={{ htmlInput: { 'aria-label': ui.lotSize } }}
              sx={{ minWidth: 130, ml: '-1px', '& fieldset': { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } }}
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

      <Stack direction="row" spacing={2} className="no-print" sx={{ alignItems: 'center', mt: 3 }}>
        <Button variant="outlined" onClick={() => setSaving(true)} sx={topLinkSx}>
          {ui.saveTemplate}
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={reset} sx={{ color: ACCENT, textDecoration: 'underline' }}>
          {ui.reset}
        </Button>
        <Button
          variant="contained"
          disableElevation
          onClick={calculate}
          disabled={rates.status !== 'ready'}
          sx={{ backgroundColor: ACCENT }}
        >
          {ui.calculate}
        </Button>
      </Stack>

      {outcome === 'invalid' && (
        <Alert severity="warning" sx={{ mt: 3 }}>
          {ui.invalidInput}
        </Alert>
      )}
      {outcome && outcome !== 'invalid' && (
        <Box
          component="dl"
          sx={{
            mt: 3,
            mb: 0,
            px: 2,
            py: 0.5,
            borderRadius: 2,
            backgroundColor: '#f5f5f6',
            breakInside: 'avoid',
            // Label | value | copy button. The button column has a fixed width
            // on every row, even without a button, so the values line up.
            '& > div': {
              display: 'grid',
              gridTemplateColumns: '1fr auto 34px',
              alignItems: 'center',
              columnGap: 1.5,
              minHeight: 44,
            },
            '& > div + div': { borderTop: '1px solid #e4e4e7' },
            '& dt': { color: 'text.secondary' },
            '& dd': { m: 0, fontWeight: 600, textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
            '& dd:last-of-type': { display: 'flex', justifyContent: 'center' },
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

      <Box sx={{ mt: 3 }}>
        {rates.status === 'loading' && (
          <Typography variant="body2" color="text.secondary">
            {ui.ratesLoading}
          </Typography>
        )}
        {rates.status === 'error' && (
          <Alert
            severity="error"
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
            <Typography variant="body2" color="text.secondary">
              {ui.ratesSource.replace('{date}', formatDate(rates.date))}
            </Typography>
          </>
        )}
        <Typography variant="body2" color="text.secondary">
          {ui.disclaimer}
        </Typography>
      </Box>

      <Dialog open={saving} onClose={closeSaveDialog}>
        <DialogTitle>{ui.saveTemplate}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label={ui.templateName}
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && confirmSave()}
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
    </>
  );
}
