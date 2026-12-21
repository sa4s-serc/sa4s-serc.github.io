import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Check, Copy, Mail } from 'lucide-react';

// Applications go to the group inbox (the address in the footer). Every subject
// starts with SUBJECT_TAG, so a Gmail filter on that text labels them all.
const APPLY_ADDRESS = 'sa4sserc@gmail.com';
const SUBJECT_TAG = '[SA4S Application]';
const MAX_ANSWER = 1500;

const DEGREES = ['Dual degree', 'Single degree (Honours)'] as const;
const BRANCHES = ['CSE', 'CSD', 'ECE', 'ECD', 'LCD', 'LED', 'Other'] as const;

type Degree = (typeof DEGREES)[number];
type Branch = (typeof BRANCHES)[number];

interface Fields {
  name: string;
  roll: string;
  email: string;
  degree: Degree | '';
  branch: Branch | '';
  otherBranch: string;
  whyResearch: string;
  whySA4S: string;
}

const EMPTY: Fields = {
  name: '',
  roll: '',
  email: '',
  degree: '',
  branch: '',
  otherBranch: '',
  whyResearch: '',
  whySA4S: '',
};

const branchLabel = (f: Fields) => (f.branch === 'Other' ? f.otherBranch.trim() || 'Other' : f.branch);

const buildSubject = (f: Fields) =>
  `${SUBJECT_TAG} ${f.name.trim()} (${f.roll.trim()}) | ${f.degree} | ${branchLabel(f)}`;

const buildBody = (f: Fields) =>
  [
    'Hello SA4S team,',
    '',
    'I would like to apply to join the SA4S research group. My details are below.',
    '',
    `Name: ${f.name.trim()}`,
    `Roll number: ${f.roll.trim()}`,
    `Email: ${f.email.trim()}`,
    `Degree: ${f.degree}`,
    `Branch: ${branchLabel(f)}`,
    '',
    'Why do I want to pursue research?',
    f.whyResearch.trim(),
    '',
    'Why SA4S?',
    f.whySA4S.trim(),
    '',
    'Thank you,',
    f.name.trim(),
  ].join('\n');

// the applicant is cc'd so they keep a copy of exactly what they sent
const mailtoUrl = (f: Fields) =>
  `mailto:${APPLY_ADDRESS}?cc=${encodeURIComponent(f.email.trim())}&subject=${encodeURIComponent(
    buildSubject(f),
  )}&body=${encodeURIComponent(buildBody(f))}`;

const gmailUrl = (f: Fields) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(APPLY_ADDRESS)}&cc=${encodeURIComponent(
    f.email.trim(),
  )}&su=${encodeURIComponent(
    buildSubject(f),
  )}&body=${encodeURIComponent(buildBody(f))}`;

// ── small building blocks ─────────────────────────────────────────────────
const inputClass =
  'w-full rounded-lg border border-[#D8D2C4] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1A1710] placeholder:text-[#A39A88] transition-colors duration-150 focus:border-[#2D6A4F] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/20';

const Field = ({
  label,
  htmlFor,
  tag,
  hint,
  error,
  children,
}: {
  label: string;
  tag?: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) => (
  <div>
    <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-[#1A1710]">
        {label}
      </label>
      {tag && (
        <span className="rounded-full border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1D5038]">
          {tag}
        </span>
      )}
    </div>
    {children}
    {error ? (
      <p className="mt-1.5 text-xs text-[#A4452C]">{error}</p>
    ) : hint ? (
      <p className="mt-1.5 text-xs text-[#9A9080]">{hint}</p>
    ) : null}
  </div>
);

const Pill = ({
  name,
  value,
  checked,
  onChange,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
}) => (
  <label
    className={`inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#2D6A4F]/30 ${
      checked
        ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#EDE8DF]'
        : 'border-[#D8D2C4] bg-[#FAF7F2] text-[#5A5040] hover:border-[#2D6A4F]/50 hover:text-[#1A1710]'
    }`}
  >
    <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
    {checked && <Check size={13} strokeWidth={2.5} />}
    {value}
  </label>
);

// ── page ──────────────────────────────────────────────────────────────────
const Apply = () => {
  const [f, setF] = useState<Fields>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setF((prev) => ({ ...prev, [key]: value }));
    setReady(false);
  };

  const errors: Partial<Record<keyof Fields, string>> = {};
  if (!f.name.trim()) errors.name = 'Please enter your name.';
  if (!f.roll.trim()) errors.roll = 'Please enter your roll number.';
  if (!f.email.trim()) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!f.degree) errors.degree = 'Please pick one.';
  if (!f.branch) errors.branch = 'Please pick your branch.';
  if (f.branch === 'Other' && !f.otherBranch.trim()) errors.otherBranch = 'Please mention your branch.';
  if (!f.whyResearch.trim()) errors.whyResearch = 'Please tell us a little about this.';
  if (!f.whySA4S.trim()) errors.whySA4S = 'Please tell us a little about this.';
  const show = (key: keyof Fields) => (submitted ? errors[key] : undefined);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      const first = Object.keys(errors)[0] === 'otherBranch' ? 'branch' : Object.keys(errors)[0];
      document.getElementById(`f-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setReady(true);
    window.location.href = mailtoUrl(f);
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${APPLY_ADDRESS}\nCc: ${f.email.trim()}\nSubject: ${buildSubject(f)}\n\n${buildBody(f)}`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked; the mail buttons still work */
    }
  };


  return (
    <div className="bg-[#FAF7F2]">
      {/* Header */}
      <div className="border-b border-[#1C4030] bg-[#0C2118] py-14 text-center md:py-16">
        <div className="container mx-auto px-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#7FD1A0]">
            Dual degree &amp; Honours students
          </p>
          <h1 className="font-garamond text-4xl leading-tight text-[#EDE8DF] md:text-5xl">Apply to join us</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#8DB8A2] md:text-base">
            Tell us a little about yourself. Submitting opens a pre-filled email to the SA4S team, so all you need to do
            is hit send.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="px-4 py-10 md:py-14">
        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-[#D8D2C4] bg-[#F0EBE1] p-5 sm:p-8"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div id="f-name">
              <Field label="Name" htmlFor="name" error={show('name')}>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={f.name}
                  onChange={(e) => set('name', e.target.value)}
                  className={inputClass}
                  placeholder="Your full name"
                />
              </Field>
            </div>
            <div id="f-roll">
              <Field label="Roll number" htmlFor="roll" error={show('roll')}>
                <input
                  id="roll"
                  type="text"
                  inputMode="numeric"
                  value={f.roll}
                  onChange={(e) => set('roll', e.target.value)}
                  className={inputClass}
                  placeholder="e.g. 2023101001"
                />
              </Field>
            </div>
          </div>

          <div id="f-email">
            <Field
              label="Email"
              htmlFor="email"
              tag="We'll reply here"
              error={show('email')}
              hint="Send the application from this address. It is cc'd on the email, and we will only contact you here."
            >
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={f.email}
                onChange={(e) => set('email', e.target.value)}
                className={inputClass}
                placeholder="you@students.iiit.ac.in"
              />
            </Field>
          </div>

          <div id="f-degree">
            <Field label="Degree" error={show('degree')}>
              <div role="radiogroup" aria-label="Degree" className="flex flex-wrap gap-2">
                {DEGREES.map((d) => (
                  <Pill key={d} name="degree" value={d} checked={f.degree === d} onChange={() => set('degree', d)} />
                ))}
              </div>
            </Field>
          </div>

          <div id="f-branch">
            <Field label="Branch" error={show('branch') ?? show('otherBranch')}>
              <div role="radiogroup" aria-label="Branch" className="flex flex-wrap gap-2">
                {BRANCHES.map((b) => (
                  <Pill key={b} name="branch" value={b} checked={f.branch === b} onChange={() => set('branch', b)} />
                ))}
              </div>
              {f.branch === 'Other' && (
                <input
                  type="text"
                  aria-label="Your branch"
                  autoFocus
                  value={f.otherBranch}
                  onChange={(e) => set('otherBranch', e.target.value)}
                  className={`${inputClass} mt-3`}
                  placeholder="Mention your branch"
                />
              )}
            </Field>
          </div>

          <div id="f-whyResearch">
            <Field
              label="Why do you want to pursue research?"
              htmlFor="whyResearch"
              error={show('whyResearch')}
              hint={`${f.whyResearch.length}/${MAX_ANSWER}`}
            >
              <textarea
                id="whyResearch"
                rows={5}
                maxLength={MAX_ANSWER}
                value={f.whyResearch}
                onChange={(e) => set('whyResearch', e.target.value)}
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </Field>
          </div>

          <div id="f-whySA4S">
            <Field
              label="Why SA4S?"
              htmlFor="whySA4S"
              error={show('whySA4S')}
              hint={`${f.whySA4S.length}/${MAX_ANSWER}`}
            >
              <textarea
                id="whySA4S"
                rows={5}
                maxLength={MAX_ANSWER}
                value={f.whySA4S}
                onChange={(e) => set('whySA4S', e.target.value)}
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </Field>
          </div>

          {/* Disclaimer */}
          <div className="rounded-xl border border-[#2D6A4F]/25 bg-[#2D6A4F]/[0.06] px-4 py-3.5 text-sm leading-relaxed text-[#3A4A3F]">
            <p>
              <span className="font-semibold text-[#1D5038]">Please send the email exactly as it is autofilled.</span>{' '}
              Send it from the email address you entered above, and don't change the recipient or subject line, so your
              application reaches us and doesn't get lost. We will get back to you.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="submit"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2D6A4F] px-6 py-3 text-sm font-medium text-[#EDE8DF] shadow-sm transition-colors duration-200 hover:bg-[#1D5038] sm:w-auto"
            >
              <Mail size={15} />
              Submit application
              <ArrowRight size={13} className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Fallbacks, shown once the mail has been prepared */}
          {ready && (
            <div className="border-t border-[#D8D2C4] pt-5 text-sm text-[#6B6455]">
              <p className="mb-3">
                Your mail app should have opened with everything filled in. If it didn't, use one of these:
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <a
                  href={gmailUrl(f)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2D6A4F] px-5 py-2 text-sm font-medium text-[#2D6A4F] transition-colors duration-150 hover:bg-[#2D6A4F] hover:text-[#EDE8DF]"
                >
                  Open in Gmail
                </a>
                <button
                  type="button"
                  onClick={copyText}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C8C2B6] bg-[#E8E2D8] px-5 py-2 text-sm font-medium text-[#5A5040] transition-colors duration-150 hover:bg-[#DDD7CB]"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy email text'}
                </button>
              </div>
              <p className="mt-3 text-xs text-[#9A9080]">
                If you copy it, send it to{' '}
                <span className="font-mono text-[#5A5040]">{APPLY_ADDRESS}</span> with the subject as copied.
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Apply;
