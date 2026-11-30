import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '../i18n/config';
import { wizard } from '../i18n/wizard';
import {
  budgets,
  companySizes,
  contactChannels,
  countries,
  marketingChannels,
  marketingSpend,
  serviceFromParam,
  serviceIds,
  steps,
  timelines,
  validateStep,
  webFeatures,
  webPageRanges,
  webTypes,
  type LeadDraft,
  type Step,
} from '../lib/lead/schema';
import { summarize } from '../lib/lead/summary';

interface Props {
  locale: Locale;
  privacyHref: string;
  privacyLabel: string;
  email: string;
  calendlyUrl?: string;
  endpoint?: string;
}

const STORAGE_KEY = 'gfse:wizard:v1';

type Saved = { draft: LeadDraft; step: number; startedAt: number };
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string } | { kind: 'done'; id: string };

const emptyDraft = (locale: Locale): LeadDraft => ({ services: [], details: {}, language: locale, channel: 'email' });

const inputClass =
  'mt-2 block w-full rounded-lg border border-white/15 bg-navy/60 px-4 py-3 text-ink placeholder:text-dim focus:border-cyan';

export default function Wizard({ locale, privacyHref, privacyLabel, email, calendlyUrl = '', endpoint = '/api/lead/' }: Props) {
  const t = wizard[locale];
  const [draft, setDraft] = useState<LeadDraft>(() => emptyDraft(locale));
  const [step, setStep] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [restored, setRestored] = useState(false);
  const fax = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const current: Step = steps[step]!;

  // Restore the session (survives reloads) and apply `?service=` pre-selection.
  useEffect(() => {
    let saved: Saved | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Saved | null;
    } catch {
      /* storage blocked or corrupt — start fresh */
    }
    const preset = serviceFromParam(new URLSearchParams(location.search).get('service'));
    if (saved?.draft) {
      const services = saved.draft.services ?? [];
      setDraft(preset && !services.includes(preset) ? { ...saved.draft, services: [...services, preset] } : saved.draft);
      setStep(Math.min(Math.max(saved.step, 0), steps.length - 1));
      setStartedAt(saved.startedAt);
    } else {
      setStartedAt(Date.now());
      if (preset) setDraft((d) => ({ ...d, services: [preset] }));
    }
    setRestored(true);
  }, []);

  // Layout effect: persist synchronously on commit so an immediate reload never loses the last step.
  useLayoutEffect(() => {
    if (!restored || status.kind === 'done') return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, step, startedAt } satisfies Saved));
    } catch {
      /* ignore */
    }
  }, [draft, step, startedAt, restored, status.kind]);

  // Move focus to the new step's heading so keyboard and screen-reader users land in context.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, status.kind]);

  const set = <K extends keyof LeadDraft>(key: K, value: LeadDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setDetail = <K extends keyof LeadDraft['details']>(key: K, value: LeadDraft['details'][K]) =>
    setDraft((d) => ({ ...d, details: { ...d.details, [key]: value } }));

  const goTo = (index: number) => {
    moved.current = true;
    setErrors({});
    setStatus({ kind: 'idle' });
    setStep(index);
  };

  const errorText = (path: string): string | undefined => {
    const code = errors[path];
    if (!code) return undefined;
    if (path === 'email') return t.errors.email;
    if (path === 'consent') return t.errors.consent;
    if (code === 'too_big') return t.errors.tooLong;
    if (code === 'invalid_value' || path === 'services' || path === 'details.webType') return t.errors.choose;
    return t.errors.required;
  };

  const focusFirstError = (found: Record<string, string>) => {
    requestAnimationFrame(() => {
      const first = Object.keys(found)[0];
      if (!first) return;
      const el = document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] textarea`);
      el?.focus();
    });
  };

  const submit = async () => {
    const found = validateStep('summary', { ...draft, locale, startedAt } as LeadDraft);
    if (Object.keys(found).length) {
      // Jump back to the first step that holds an invalid field.
      const owner = steps.findIndex((s) => s !== 'summary' && Object.keys(validateStep(s, draft)).length);
      goTo(owner === -1 ? 0 : owner);
      setErrors(validateStep(steps[owner === -1 ? 0 : owner]!, draft));
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, locale, startedAt, fax: fax.current?.value ?? '' }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string };
      if (!res.ok || !data.ok || !data.id) throw new Error(String(res.status));
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      moved.current = true;
      setStatus({ kind: 'done', id: data.id });
    } catch (err) {
      const offline = err instanceof TypeError;
      setStatus({ kind: 'error', message: offline ? t.errors.network : t.errors.server.replace('{email}', email) });
    }
  };

  const onNext = (e: Event) => {
    e.preventDefault();
    if (current === 'summary') {
      void submit();
      return;
    }
    const found = validateStep(current, draft);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found);
      return;
    }
    goTo(step + 1);
  };

  if (status.kind === 'done') {
    return (
      <section aria-labelledby="wizard-heading" class="max-w-2xl">
        <h2 id="wizard-heading" ref={heading} tabIndex={-1} class="font-display text-3xl font-semibold">
          {t.success.title}
        </h2>
        <p class="mt-4 text-muted">{t.success.text}</p>
        <p class="mt-4 text-sm text-dim">
          {t.success.reference}: <strong class="font-mono text-ink">{status.id}</strong>
        </p>
        <ol class="mt-8 space-y-3">
          {t.success.next.map((line, i) => (
            <li class="flex gap-3">
              <span class="flex size-7 shrink-0 items-center justify-center rounded-full border border-cyan/50 text-sm text-cyan">
                {i + 1}
              </span>
              <span class="pt-0.5">{line}</span>
            </li>
          ))}
        </ol>
        {calendlyUrl && (
          <button
            type="button"
            class="mt-10 rounded-full bg-cyan px-6 py-3 font-medium text-deep transition hover:bg-ink"
            onClick={() => openCalendly(calendlyUrl, draft, status.id)}
          >
            {t.success.book}
          </button>
        )}
      </section>
    );
  }

  const progress = t.progress.replace('{n}', String(step + 1)).replace('{total}', String(steps.length));
  const services = draft.services ?? [];

  return (
    <form onSubmit={onNext} noValidate class="max-w-3xl" aria-labelledby="wizard-heading">
      <div class="mb-8">
        <p class="text-sm text-muted" aria-live="polite">
          {progress}
          <span class="sr-only">: {t.steps[current].title}</span>
        </p>
        <div
          class="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label={progress}
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={step + 1}
        >
          <div class="h-full rounded-full bg-cyan transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
      </div>

      <h2 id="wizard-heading" ref={heading} tabIndex={-1} class="font-display text-2xl font-semibold sm:text-3xl">
        {t.steps[current].title}
      </h2>
      <p class="mt-2 text-muted">{t.steps[current].hint}</p>

      {Object.keys(errors).length > 0 && (
        <p role="alert" class="mt-6 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {t.errors.summary}
        </p>
      )}

      <div class="mt-8 space-y-8">
        {current === 'needs' && (
          <Choice
            name="services"
            multiple
            legend={t.fields.services}
            hideLegend
            error={errorText('services')}
            values={services}
            onChange={(v) => set('services', v as LeadDraft['services'])}
            options={serviceIds.map((id) => ({ value: id, label: t.services[id].label, text: t.services[id].text }))}
            columns
          />
        )}

        {current === 'details' && (
          <>
            {services.includes('web') && (
              <Group title={t.services.web.label}>
                <Choice
                  name="details.webType"
                  legend={t.fields.webType}
                  error={errorText('details.webType')}
                  values={draft.details.webType ? [draft.details.webType] : []}
                  onChange={([v]) => setDetail('webType', v as (typeof webTypes)[number])}
                  options={webTypes.map((v) => ({ value: v, label: t.options.webType[v] }))}
                />
                <Choice
                  name="details.webPages"
                  legend={t.fields.webPages}
                  optional={t.optional}
                  values={draft.details.webPages ? [draft.details.webPages] : []}
                  onChange={([v]) => setDetail('webPages', v as (typeof webPageRanges)[number])}
                  options={webPageRanges.map((v) => ({ value: v, label: t.options.webPages[v] }))}
                />
                <Choice
                  name="details.webFeatures"
                  multiple
                  legend={t.fields.webFeatures}
                  optional={t.optional}
                  values={draft.details.webFeatures ?? []}
                  onChange={(v) => setDetail('webFeatures', v as LeadDraft['details']['webFeatures'])}
                  options={webFeatures.map((v) => ({ value: v, label: t.options.webFeatures[v] }))}
                />
              </Group>
            )}
            {(services.includes('seo') || services.includes('geo')) && (
              <Group title={[services.includes('seo') && t.services.seo.label, services.includes('geo') && t.services.geo.label].filter(Boolean).join(' · ')}>
                <Text name="details.siteUrl" label={t.fields.siteUrl} optional={t.optional} type="url" autoComplete="url" value={draft.details.siteUrl} onInput={(v) => setDetail('siteUrl', v)} />
                <Text name="details.markets" label={t.fields.markets} optional={t.optional} value={draft.details.markets} onInput={(v) => setDetail('markets', v)} />
                <Text name="details.competitors" label={t.fields.competitors} optional={t.optional} value={draft.details.competitors} onInput={(v) => setDetail('competitors', v)} />
              </Group>
            )}
            {services.includes('ai') && (
              <Group title={t.services.ai.label}>
                <Text name="details.aiProcesses" label={t.fields.aiProcesses} optional={t.optional} multiline value={draft.details.aiProcesses} onInput={(v) => setDetail('aiProcesses', v)} />
                <Text name="details.aiTools" label={t.fields.aiTools} optional={t.optional} value={draft.details.aiTools} onInput={(v) => setDetail('aiTools', v)} />
              </Group>
            )}
            {services.includes('marketing') && (
              <Group title={t.services.marketing.label}>
                <Choice
                  name="details.mktChannels"
                  multiple
                  legend={t.fields.mktChannels}
                  optional={t.optional}
                  values={draft.details.mktChannels ?? []}
                  onChange={(v) => setDetail('mktChannels', v as LeadDraft['details']['mktChannels'])}
                  options={marketingChannels.map((v) => ({ value: v, label: t.options.mktChannels[v] }))}
                />
                <Choice
                  name="details.mktSpend"
                  legend={t.fields.mktSpend}
                  optional={t.optional}
                  values={draft.details.mktSpend ? [draft.details.mktSpend] : []}
                  onChange={([v]) => setDetail('mktSpend', v as (typeof marketingSpend)[number])}
                  options={marketingSpend.map((v) => ({ value: v, label: t.options.mktSpend[v] }))}
                />
              </Group>
            )}
            {services.includes('consulting') && (
              <Group title={t.services.consulting.label}>
                <Text name="details.consultingTopic" label={t.fields.consultingTopic} optional={t.optional} multiline value={draft.details.consultingTopic} onInput={(v) => setDetail('consultingTopic', v)} />
              </Group>
            )}
            {services.length === 0 && <p class="text-muted">{t.noDetails}</p>}
          </>
        )}

        {current === 'company' && (
          <>
            <Text name="company" label={t.fields.company} autoComplete="organization" error={errorText('company')} value={draft.company} onInput={(v) => set('company', v)} />
            <Text name="website" label={t.fields.website} optional={t.optional} type="url" autoComplete="url" value={draft.website} onInput={(v) => set('website', v)} />
            <Text name="industry" label={t.fields.industry} optional={t.optional} value={draft.industry} onInput={(v) => set('industry', v)} />
            <Choice
              name="size"
              legend={t.fields.size}
              error={errorText('size')}
              values={draft.size ? [draft.size] : []}
              onChange={([v]) => set('size', v as LeadDraft['size'])}
              options={companySizes.map((v) => ({ value: v, label: t.options.size[v] }))}
            />
            <Choice
              name="country"
              legend={t.fields.country}
              error={errorText('country')}
              values={draft.country ? [draft.country] : []}
              onChange={([v]) => set('country', v as LeadDraft['country'])}
              options={countries.map((v) => ({ value: v, label: t.options.country[v] }))}
            />
          </>
        )}

        {current === 'timeline' && (
          <Choice
            name="timeline"
            legend={t.fields.timeline}
            hideLegend
            error={errorText('timeline')}
            values={draft.timeline ? [draft.timeline] : []}
            onChange={([v]) => set('timeline', v as LeadDraft['timeline'])}
            options={timelines.map((v) => ({ value: v, label: t.options.timeline[v] }))}
          />
        )}

        {current === 'budget' && (
          <>
            <Choice
              name="budget"
              legend={t.fields.budget}
              hideLegend
              error={errorText('budget')}
              values={draft.budget ? [draft.budget] : []}
              onChange={([v]) => set('budget', v as LeadDraft['budget'])}
              options={budgets.map((v) => ({ value: v, label: t.options.budget[v] }))}
            />
            <p class="text-sm text-dim">{t.fields.budgetNote}</p>
          </>
        )}

        {current === 'contact' && (
          <>
            <Text name="name" label={t.fields.name} autoComplete="name" error={errorText('name')} value={draft.name} onInput={(v) => set('name', v)} />
            <Text name="email" label={t.fields.email} type="email" autoComplete="email" error={errorText('email')} value={draft.email} onInput={(v) => set('email', v)} />
            <Text name="phone" label={t.fields.phone} optional={t.optional} type="tel" autoComplete="tel" value={draft.phone} onInput={(v) => set('phone', v)} />
            <Choice
              name="language"
              legend={t.fields.language}
              error={errorText('language')}
              values={draft.language ? [draft.language] : []}
              onChange={([v]) => set('language', v as Locale)}
              options={(['en', 'de', 'es'] as const).map((v) => ({ value: v, label: t.options.language[v] }))}
            />
            <Choice
              name="channel"
              legend={t.fields.channel}
              error={errorText('channel')}
              values={draft.channel ? [draft.channel] : []}
              onChange={([v]) => set('channel', v as LeadDraft['channel'])}
              options={contactChannels.map((v) => ({ value: v, label: t.options.channel[v] }))}
            />
            <Text name="message" label={t.fields.message} optional={t.optional} multiline value={draft.message} onInput={(v) => set('message', v)} />
            <div data-field="consent">
              <label class="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  class="mt-0.5 size-5 shrink-0 accent-cyan"
                  checked={draft.consent === true}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? 'consent-error' : undefined}
                  onChange={(e) => set('consent', (e.currentTarget as HTMLInputElement).checked)}
                />
                <span>
                  {t.fields.consent}{' '}
                  <a href={privacyHref} class="text-cyan underline underline-offset-2" target="_blank" rel="noopener">
                    {privacyLabel}
                  </a>
                </span>
              </label>
              {errors.consent && <FieldError id="consent-error">{errorText('consent')}</FieldError>}
            </div>
          </>
        )}

        {current === 'summary' && (
          <div class="space-y-4">
            {summarize(draft, locale)
              .filter((s) => s.rows.length)
              .map((s) => (
                <section class="rounded-xl border border-white/10 bg-navy/40 p-5" aria-labelledby={`sum-${s.step}`}>
                  <div class="flex items-baseline justify-between gap-4">
                    <h3 id={`sum-${s.step}`} class="font-display font-semibold">
                      {t.steps[s.step].title}
                    </h3>
                    <button
                      type="button"
                      class="text-sm text-cyan underline-offset-2 hover:underline"
                      onClick={() => goTo(steps.indexOf(s.step))}
                      aria-label={`${t.edit}: ${t.steps[s.step].title}`}
                    >
                      {t.edit}
                    </button>
                  </div>
                  <dl class="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    {s.rows.map(([k, v]) => (
                      <>
                        <dt class="text-muted">{k}</dt>
                        <dd class="break-words whitespace-pre-wrap">{v}</dd>
                      </>
                    ))}
                  </dl>
                </section>
              ))}
          </div>
        )}
      </div>

      {/* Honeypot — hidden from people and assistive tech; bots tend to fill every field. */}
      <div aria-hidden="true" class="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Fax <input ref={fax} type="text" name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status.kind === 'error' && (
        <p role="alert" class="mt-8 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {status.message}
        </p>
      )}

      <div class="mt-10 flex flex-wrap items-center gap-4">
        {step > 0 && (
          <button type="button" class="rounded-full border border-white/20 px-6 py-3 transition hover:border-white/40" onClick={() => goTo(step - 1)}>
            {t.back}
          </button>
        )}
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          class="rounded-full bg-cyan px-6 py-3 font-medium text-deep transition hover:bg-ink disabled:opacity-60"
        >
          {current === 'summary' ? (status.kind === 'sending' ? t.submitting : t.submit) : t.next}
        </button>
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <section class="space-y-6 rounded-xl border border-white/10 p-5 sm:p-6">
      <h3 class="font-display text-lg font-semibold text-cyan">{title}</h3>
      {children}
    </section>
  );
}

function FieldError({ id, children }: { id: string; children: ComponentChildren }) {
  return (
    <p id={id} class="mt-2 text-sm text-red-300">
      {children}
    </p>
  );
}

const fieldId = (name: string) => `f-${name.replace(/\./g, '-')}`;

function Label({ text, optional }: { text: string; optional?: string }) {
  return (
    <>
      {text}
      {optional && <span class="ml-2 text-xs text-dim"> ({optional})</span>}
    </>
  );
}

function Text(props: {
  name: string;
  label: string;
  value?: string;
  onInput: (v: string) => void;
  optional?: string;
  error?: string;
  type?: 'text' | 'url' | 'email' | 'tel';
  autoComplete?: string;
  multiline?: boolean;
}) {
  const id = fieldId(props.name);
  const shared = {
    id,
    name: props.name,
    value: props.value ?? '',
    class: inputClass,
    'aria-invalid': props.error ? true : undefined,
    'aria-describedby': props.error ? `${id}-error` : undefined,
    required: !props.optional,
    onInput: (e: Event) => props.onInput((e.currentTarget as HTMLInputElement).value),
  };
  return (
    <div data-field={props.name}>
      <label for={id} class="block font-medium">
        <Label text={props.label} optional={props.optional} />
      </label>
      {props.multiline ? (
        <textarea {...shared} rows={4} />
      ) : (
        // Preact 11 types `type` as a discriminated union; any of the four text-like values is fine here.
        <input {...shared} type={(props.type ?? 'text') as 'text'} autoComplete={props.autoComplete} />
      )}
      {props.error && <FieldError id={`${id}-error`}>{props.error}</FieldError>}
    </div>
  );
}

function Choice(props: {
  name: string;
  legend: string;
  options: { value: string; label: string; text?: string }[];
  values: string[];
  onChange: (values: string[]) => void;
  multiple?: boolean;
  optional?: string;
  error?: string;
  hideLegend?: boolean;
  columns?: boolean;
}) {
  const id = fieldId(props.name);
  const toggle = (value: string, checked: boolean) => {
    if (!props.multiple) return props.onChange([value]);
    props.onChange(checked ? [...props.values, value] : props.values.filter((v) => v !== value));
  };
  return (
    <fieldset data-field={props.name} aria-describedby={props.error ? `${id}-error` : undefined}>
      <legend class={props.hideLegend ? 'sr-only' : 'font-medium'}>
        <Label text={props.legend} optional={props.optional} />
      </legend>
      <div class={['mt-3 grid gap-3', props.columns ? 'sm:grid-cols-2' : 'sm:grid-cols-3'].join(' ')}>
        {props.options.map((o) => {
          const checked = props.values.includes(o.value);
          return (
            <label
              class={[
                'flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cyan',
                checked ? 'border-cyan bg-cyan/10' : 'border-white/15 bg-navy/40 hover:border-white/30',
              ].join(' ')}
            >
              <input
                type={props.multiple ? 'checkbox' : 'radio'}
                name={props.name}
                value={o.value}
                checked={checked}
                aria-invalid={props.error ? true : undefined}
                class="mt-1 size-4 shrink-0 accent-cyan"
                onChange={(e) => toggle(o.value, (e.currentTarget as HTMLInputElement).checked)}
              />
              <span>
                <span class="block font-medium">{o.label}</span>
                {o.text && <span class="mt-1 block text-sm text-muted">{o.text}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {props.error && <FieldError id={`${id}-error`}>{props.error}</FieldError>}
    </fieldset>
  );
}

declare global {
  interface Window {
    Calendly?: { initPopupWidget: (opts: { url: string }) => void };
  }
}

/** Calendly is loaded only on click (PRD §7.6): no third-party JS before user action. */
function openCalendly(base: string, draft: LeadDraft, leadId: string) {
  const url = new URL(base);
  if (draft.name) url.searchParams.set('name', draft.name);
  if (draft.email) url.searchParams.set('email', draft.email);
  url.searchParams.set('utm_source', 'wizard');
  url.searchParams.set('utm_content', leadId);
  const open = () => window.Calendly?.initPopupWidget({ url: url.href });
  if (window.Calendly) return open();
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'https://assets.calendly.com/assets/external/widget.css';
  document.head.append(css);
  const script = document.createElement('script');
  script.src = 'https://assets.calendly.com/assets/external/widget.js';
  script.async = true;
  script.onload = open;
  script.onerror = () => window.open(url.href, '_blank', 'noopener');
  document.head.append(script);
}
