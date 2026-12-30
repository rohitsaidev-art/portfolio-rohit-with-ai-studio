import { useState } from 'react';
import { playTick } from '../../utils/soundEngine';

export type TestimonialVariant = 'v1' | 'v2' | 'v3' | 'v4';

interface TestimonialShowcaseProps {
  quote: string;
  author: string;
  role: string;
  avatarSrc: string;
  avatarAlt: string;
}

const VARIANT_OPTIONS: { id: TestimonialVariant; label: string; name: string }[] = [
  { id: 'v1', label: 'V1', name: 'Editorial Portrait Split' },
  { id: 'v2', label: 'V2', name: 'Right-Anchored Frame' },
  { id: 'v3', label: 'V3', name: 'Brand Forest Feature' },
  { id: 'v4', label: 'V4', name: 'Pull-Quote & Signature' },
];

export function TestimonialShowcase({
  quote,
  author,
  role,
  avatarSrc,
  avatarAlt,
}: TestimonialShowcaseProps) {
  const [variant, setVariant] = useState<TestimonialVariant>('v1');

  const renderV4 = () => (
    <blockquote>
      <p className="font-display max-w-[38ch] text-[20px] font-normal leading-[1.44] tracking-[-0.02em] text-[var(--apple-label-primary)] sm:text-[25px]">
        “{quote}”
      </p>
      <footer className="mt-6 flex items-center gap-4">
        <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[6px] ring-1 ring-inset ring-black/[0.08] dark:ring-white/[0.1] sm:h-[88px] sm:w-[88px]">
          <img
            src={avatarSrc}
            alt={avatarAlt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-[42%_20%]"
          />
        </div>
        <div>
          <p className="text-[15px] font-medium text-[var(--apple-label-primary)]">
            {author}
          </p>
          <p className="mt-0.5 text-[13.5px] text-[var(--apple-label-tertiary)]">
            {role}
          </p>
        </div>
      </footer>
    </blockquote>
  );

  return (
    <div>
      {/* Mobile (< sm): always use compact V4 layout */}
      <div className="sm:hidden">{renderV4()}</div>

      {/* Tablet / Desktop (sm+): selectable V1-V4 layouts */}
      <div className="hidden sm:block">
      {variant === 'v1' && (
        <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-9">
          <div className="overflow-hidden rounded-[6px] ring-1 ring-inset ring-black/[0.08] dark:ring-white/[0.1]">
            <img
              src={avatarSrc}
              alt={avatarAlt}
              loading="lazy"
              decoding="async"
              className="h-[240px] w-full object-cover object-[42%_20%]"
            />
          </div>
          <blockquote className="flex flex-col justify-between py-0.5">
            <p className="font-display max-w-[38ch] text-[20px] font-normal leading-[1.46] tracking-[-0.018em] text-[var(--apple-label-primary)] sm:text-[22px]">
              “{quote}”
            </p>
            <footer className="mt-5">
              <p className="text-[14.5px] font-medium text-[var(--apple-label-primary)]">
                {author}
              </p>
              <p className="mt-0.5 text-[13px] text-[var(--apple-label-tertiary)]">
                {role}
              </p>
            </footer>
          </blockquote>
        </div>
      )}

      {variant === 'v2' && (
        <div className="grid grid-cols-1 items-stretch gap-7 sm:grid-cols-[minmax(0,1fr)_220px] sm:gap-10">
          <blockquote className="flex flex-col justify-between py-0.5">
            <div>
              <span
                aria-hidden="true"
                className="font-display block text-[36px] leading-none text-[var(--apple-label-tertiary)]"
              >
                “
              </span>
              <p className="mt-1 max-w-[38ch] text-[19px] font-normal leading-[1.54] tracking-[-0.015em] text-[var(--apple-label-primary)] sm:text-[21px]">
                {quote}
              </p>
            </div>
            <footer className="mt-6 border-t border-[var(--apple-separator-subtle)] pt-4">
              <p className="text-[14.5px] font-medium text-[var(--apple-label-primary)]">
                {author}
              </p>
              <p className="mt-0.5 text-[13px] text-[var(--apple-label-tertiary)]">
                {role}
              </p>
            </footer>
          </blockquote>
          <div className="overflow-hidden rounded-[6px] ring-1 ring-inset ring-black/[0.08] dark:ring-white/[0.1]">
            <img
              src={avatarSrc}
              alt={avatarAlt}
              loading="lazy"
              decoding="async"
              className="h-[220px] w-full scale-[1.14] object-cover object-[58%_18%]"
            />
          </div>
        </div>
      )}

      {variant === 'v3' && (
        <div className="grid grid-cols-1 items-stretch gap-6 rounded-[6px] bg-[#0F3D2E] p-6 text-[#FAFAF7] sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8 sm:p-8">
          <div className="overflow-hidden rounded-[6px] ring-1 ring-inset ring-white/15">
            <img
              src={avatarSrc}
              alt={avatarAlt}
              loading="lazy"
              decoding="async"
              className="h-[210px] w-full object-cover object-[42%_20%]"
            />
          </div>
          <blockquote className="flex flex-col justify-between py-0.5">
            <p className="font-display max-w-[38ch] text-[19px] font-normal leading-[1.5] tracking-[-0.016em] text-[#FAFAF7] sm:text-[21px]">
              “{quote}”
            </p>
            <footer className="mt-5">
              <p className="text-[14.5px] font-medium text-[#FAFAF7]">{author}</p>
              <p className="mt-0.5 text-[13px] text-[#9DBF9A]">{role}</p>
            </footer>
          </blockquote>
        </div>
      )}

      {variant === 'v4' && renderV4()}

      {/* Subtle variation selector to review & pick a direction */}
      <div className="mt-5 flex items-center justify-end gap-3 text-[11px] text-[var(--apple-label-tertiary)]">
        <span>{VARIANT_OPTIONS.find((v) => v.id === variant)?.name}</span>
        <div
          role="group"
          aria-label="Testimonial layout style"
          className="inline-flex items-center gap-1 rounded-full border border-[var(--apple-separator-subtle)] px-1.5 py-0.5"
        >
          {VARIANT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                playTick();
                setVariant(opt.id);
              }}
              aria-pressed={variant === opt.id}
              className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] transition-colors duration-150 ${
                variant === opt.id
                  ? 'bg-[var(--apple-label-primary)] font-medium text-[var(--apple-bg)]'
                  : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
