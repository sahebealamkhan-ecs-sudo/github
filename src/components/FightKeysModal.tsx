import React, { useEffect } from 'react';
import { Gamepad2, Keyboard, Swords, Users, X } from 'lucide-react';

interface FightKeysModalProps {
  onClose: () => void;
}

interface KeyRow {
  action: string;
  keys: string[];
  accent?: 'amber' | 'sky' | 'emerald' | 'rose';
}

const SOLO_KEYS: KeyRow[] = [
  { action: 'Move / 2x Tap Dash', keys: ['←', '→'] },
  { action: 'Jump', keys: ['↑'] },
  { action: 'Guard / Block', keys: ['D', '↓'] },
  { action: 'Punch / Light Combo', keys: ['A', 'J'] },
  { action: 'Kick / Heavy Strike', keys: ['W', 'K'] },
  { action: 'Special Move', keys: ['S', 'L'], accent: 'sky' },
  { action: 'Max Power (100% Rage Ultimate)', keys: ['Space', 'U'], accent: 'amber' },
  { action: 'Character Taunt Voice Line', keys: ['T'], accent: 'emerald' },
  { action: 'Pause / Resume Match', keys: ['Esc'] },
];

const SPLIT_P1_KEYS: KeyRow[] = [
  { action: 'Move / 2x Tap Dash', keys: ['A', 'D'] },
  { action: 'Jump', keys: ['W'] },
  { action: 'Guard / Block', keys: ['S'] },
  { action: 'Punch', keys: ['F'] },
  { action: 'Kick', keys: ['G'] },
  { action: 'Special Move', keys: ['H'], accent: 'sky' },
  { action: 'Max Power (100% Ultimate)', keys: ['R'], accent: 'amber' },
  { action: 'Taunt', keys: ['T'], accent: 'emerald' },
];

const SPLIT_P2_KEYS: KeyRow[] = [
  { action: 'Move / 2x Tap Dash', keys: ['←', '→'] },
  { action: 'Jump', keys: ['↑'] },
  { action: 'Guard / Block', keys: ['↓'] },
  { action: 'Punch', keys: ['J', 'Num1'] },
  { action: 'Kick', keys: ['K', 'Num2'] },
  { action: 'Special Move', keys: ['L', 'Num3'], accent: 'sky' },
  { action: 'Max Power (100% Ultimate)', keys: ['Space', 'U', 'Enter', 'Num0'], accent: 'amber' },
  { action: 'Taunt', keys: ['O'], accent: 'emerald' },
];

const JOYSTICK_KEYS: KeyRow[] = [
  { action: 'Move / 2x Tap Dash / Jump', keys: ['Stick', 'D-Pad'] },
  { action: 'Guard / Block', keys: ['○ / B', 'D-Pad ↓'] },
  { action: 'Punch', keys: ['□ / X'] },
  { action: 'Kick', keys: ['△ / Y'] },
  { action: 'Special Move', keys: ['✕ / A'], accent: 'sky' },
  { action: 'Max Power (100% Ultimate)', keys: ['R1', 'R2'], accent: 'amber' },
  { action: 'Taunt / Pause', keys: ['L1 / L2', 'Start'], accent: 'emerald' },
];

function keyBadgeStyle(accent?: KeyRow['accent']): string {
  switch (accent) {
    case 'amber':
      return 'bg-amber-500/15 border-amber-400/50 text-amber-200';
    case 'sky':
      return 'bg-sky-500/15 border-sky-400/50 text-sky-200';
    case 'emerald':
      return 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200';
    case 'rose':
      return 'bg-rose-500/15 border-rose-400/45 text-rose-200';
    default:
      return 'bg-[#090d15] border-white/20 text-slate-100';
  }
}

const KeySectionCard: React.FC<{
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentBorder: string;
  rows: KeyRow[];
}> = ({ title, subtitle, icon, accentBorder, rows }) => (
  <div className={`rounded-xl bg-[#0e1320]/95 border ${accentBorder} p-3.5 flex flex-col gap-2.5`}>
    <div className="flex items-center gap-2 border-b border-white/8 pb-2">
      {icon}
      <div className="min-w-0">
        <h3 className="font-display text-sm tracking-wider uppercase font-bold text-white leading-none">
          {title}
        </h3>
        <p className="text-[10px] font-mono-num text-slate-400 mt-1">{subtitle}</p>
      </div>
    </div>

    <ul className="space-y-1.5">
      {rows.map((row) => (
        <li key={row.action} className="flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-300 truncate">{row.action}</span>
          <div className="flex flex-wrap items-center justify-end gap-1 shrink-0">
            {row.keys.map((k, idx) => (
              <React.Fragment key={k}>
                {idx > 0 && (
                  <span className="text-[9px] text-slate-500 font-mono-num">/</span>
                )}
                <kbd
                  className={`px-1.5 py-0.5 rounded border text-[10px] font-mono-num font-bold whitespace-nowrap ${keyBadgeStyle(
                    row.accent
                  )}`}
                >
                  {k}
                </kbd>
              </React.Fragment>
            ))}
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export const FightKeysModal: React.FC<FightKeysModalProps> = ({ onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Fighting Keys & Controls"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-[#0c101a] border border-white/15 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-[#101625]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/45 flex items-center justify-center shrink-0">
              <Keyboard className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="font-display text-xl tracking-wider uppercase font-extrabold text-white leading-none">
                Fight Keys &amp; Controls
              </h2>
              <p className="text-[11px] font-mono-num text-slate-400 mt-0.5">
                Keyboard &amp; Joystick Controls for 1P Solo and 2P Friend Versus
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fight Keys"
            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <KeySectionCard
            title="1P Solo Mode (vs CPU)"
            subtitle="Also used for P1 when P2 plays on Joystick"
            icon={<Swords className="w-4 h-4 text-amber-400 shrink-0" />}
            accentBorder="border-amber-400/35"
            rows={SOLO_KEYS}
          />

          <KeySectionCard
            title="USB / Bluetooth Joystick"
            subtitle="PlayStation & Xbox Controllers (1P or 2P)"
            icon={<Gamepad2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            accentBorder="border-emerald-400/35"
            rows={JOYSTICK_KEYS}
          />

          <KeySectionCard
            title="2P Split Keyboard — Player 1"
            subtitle="Left-side keys when sharing keyboard with a friend"
            icon={<Users className="w-4 h-4 text-amber-300 shrink-0" />}
            accentBorder="border-amber-400/25"
            rows={SPLIT_P1_KEYS}
          />

          <KeySectionCard
            title="2P Split Keyboard — Player 2"
            subtitle="Right-side / 2nd keyboard keys for your friend"
            icon={<Users className="w-4 h-4 text-sky-400 shrink-0" />}
            accentBorder="border-sky-400/30"
            rows={SPLIT_P2_KEYS}
          />
        </div>

        <div className="px-5 py-2.5 border-t border-white/10 bg-[#0a0e17] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400">
          <span>Tip: Build 100% Rage Meter by attacking or blocking, then unleash Max Power!</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-sm tracking-wider uppercase font-extrabold cursor-pointer transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
