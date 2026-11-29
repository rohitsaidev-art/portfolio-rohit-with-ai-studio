import { useId, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { Copier } from '../../copier/Copier';
import { SITE_CONFIG } from '../../data/site';
import { playSuccessChime, playTick } from '../../utils/soundEngine';
import { showToast } from '../../utils/toast';

interface CopierStudioConfig {
  theme: 'light' | 'dark' | 'auto';
  label: string;
  value: string;
  mark: string;
  accent: string;
  keepCopies: boolean;
  sound: boolean;
}

const ACCENT_PRESETS = [
  { id: 'braun-orange', label: 'Braun Orange', color: 'rgb(226, 72, 31)' },
  { id: 'cobalt', label: 'Studio Cobalt', color: 'rgb(0, 113, 227)' },
  { id: 'forest', label: 'Forest Green', color: 'rgb(36, 128, 72)' },
  { id: 'amber', label: 'Warm Amber', color: 'rgb(209, 134, 24)' },
] as const;

const DEFAULT_CONFIG: CopierStudioConfig = {
  theme: 'light',
  label: 'Email',
  value: SITE_CONFIG.email,
  mark: 'JB·01 COPIER',
  accent: 'rgb(226, 72, 31)',
  keepCopies: true,
  sound: true,
};

/**
 * Interactive JB·01 Desk Copier (Printer) specimen for the Component Library
 * and Custom Interactive Components showcase.
 */
export function DeskCopierSpecimen() {
  const [config, setConfig] = useState<CopierStudioConfig>(() => ({ ...DEFAULT_CONFIG }));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const accordionId = useId();
  const triggerId = `${accordionId}-trigger`;
  const panelId = `${accordionId}-panel`;

  const handleCopySlip = (val: string) => {
    playSuccessChime();
    showToast({
      message: `Printed & copied ${val}`,
      tone: 'success',
    });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      playSuccessChime();
      setCopiedJson(true);
      showToast({
        message: 'Copied Desk Copier settings JSON',
        tone: 'success',
      });
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center rounded-[22px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 px-5 py-8">
        <div className="w-full max-w-[360px]">
          <Copier
            theme={config.theme}
            label={config.label}
            value={config.value}
            mark={config.mark}
            light={{ accent: config.accent }}
            dark={{ accent: config.accent }}
            keepCopies={config.keepCopies}
            sound={config.sound}
            onCopy={handleCopySlip}
          />
        </div>
        <p className="mt-4 text-center text-[11.5px] text-[var(--apple-label-tertiary)]">
          Drag or click the original slip into the glass bed, then press START to scan, print &amp; copy to clipboard
        </p>
      </div>

      {/* Progressive Disclosure Accordion */}
      <div className="overflow-hidden rounded-[20px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]">
        <button
          id={triggerId}
          type="button"
          aria-expanded={settingsOpen}
          aria-controls={panelId}
          onClick={() => {
            playTick();
            setSettingsOpen((prev) => !prev);
          }}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--apple-bg-secondary)]/55"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--apple-bg-secondary)] text-[var(--apple-label-secondary)] group-hover:text-[var(--apple-label-primary)]">
              <SlidersHorizontal size={14} strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--apple-label-primary)]">
                Component Settings &amp; Variables
              </p>
              <p className="truncate text-[12px] text-[var(--apple-label-tertiary)]">
                Chassis finish, scanner accent LED, slip label/value, stamp mark &amp; audio cues
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 text-[12px] font-medium text-[var(--apple-label-secondary)]">
            <span className="hidden sm:inline">{settingsOpen ? 'Hide' : 'Configure'}</span>
            <ChevronDown
              size={15}
              strokeWidth={1.9}
              aria-hidden="true"
              className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                settingsOpen ? 'rotate-180 text-[var(--apple-blue)]' : ''
              }`}
            />
          </span>
        </button>

        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          hidden={!settingsOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            settingsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-4 border-t border-[var(--apple-separator-subtle)] p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Chassis Theme (`theme`)
                  </p>
                  <div className="flex gap-1 rounded-[12px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/85 p-1">
                    {(['light', 'dark', 'auto'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          playTick();
                          setConfig((prev) => ({ ...prev, theme: t }));
                        }}
                        className={`flex-1 cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                          config.theme === t
                            ? 'bg-[var(--apple-surface-elevated)] text-[var(--apple-label-primary)] shadow-2xs'
                            : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Scanner &amp; Button Accent (`accent`)
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = config.accent === preset.color;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            playTick();
                            setConfig((prev) => ({ ...prev, accent: preset.color }));
                          }}
                          className={`flex cursor-pointer items-center gap-1.5 rounded-[9px] border px-2 py-1.5 text-[11px] font-medium ${
                            active
                              ? 'border-[var(--apple-blue)] bg-[var(--apple-blue)]/[0.08] text-[var(--apple-label-primary)]'
                              : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 text-[var(--apple-label-secondary)]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: preset.color }}
                          />
                          <span className="truncate">{preset.label.split(' ')[1]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Slip Label (`label`)
                  </label>
                  <input
                    type="text"
                    value={config.label}
                    onChange={(e) => setConfig((prev) => ({ ...prev, label: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/50 px-3 py-1.5 text-[12.5px] text-[var(--apple-label-primary)] outline-none focus:border-[var(--apple-blue)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Copied Value (`value`)
                  </label>
                  <input
                    type="text"
                    value={config.value}
                    onChange={(e) => setConfig((prev) => ({ ...prev, value: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/50 px-3 py-1.5 font-mono text-[12px] text-[var(--apple-label-primary)] outline-none focus:border-[var(--apple-blue)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[var(--apple-label-primary)]">
                    Engraved Mark (`mark`)
                  </label>
                  <input
                    type="text"
                    value={config.mark}
                    onChange={(e) => setConfig((prev) => ({ ...prev, mark: e.target.value }))}
                    className="w-full rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/50 px-3 py-1.5 font-mono text-[12px] text-[var(--apple-label-primary)] outline-none focus:border-[var(--apple-blue)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--apple-separator-subtle)] pt-4">
                <div className="flex flex-wrap items-center gap-4 text-[12px]">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--apple-label-primary)]">
                    <input
                      type="checkbox"
                      checked={config.keepCopies}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, keepCopies: e.target.checked }))
                      }
                      className="accent-[var(--apple-blue)]"
                    />
                    <span>Stack printed copies</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--apple-label-primary)]">
                    <input
                      type="checkbox"
                      checked={config.sound}
                      onChange={(e) => setConfig((prev) => ({ ...prev, sound: e.target.checked }))}
                      className="accent-[var(--apple-blue)]"
                    />
                    <span>Mechanical sound cues</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      setConfig({ ...DEFAULT_CONFIG });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-3 py-1.5 text-[12px] font-medium text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]"
                  >
                    <RotateCcw size={12.5} strokeWidth={1.8} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--apple-blue-fill)] px-3.5 py-1.5 text-[12px] font-medium text-white hover:opacity-92"
                  >
                    {copiedJson ? (
                      <>
                        <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                        <span>Copied JSON</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12.5} strokeWidth={1.85} aria-hidden="true" />
                        <span>Copy Config</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeskCopierSpecimen;
