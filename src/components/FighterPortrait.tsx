import React from 'react';
import { FighterProfile, GokuForm, TeamCategory } from '../game/roster';

export const ZeroFighterLogo: React.FC<{ className?: string }> = ({
  className = 'w-[340px] md:w-[460px] h-auto',
}) => (
  <svg
    viewBox="0 0 540 124"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Zero Fighter"
  >
    <defs>
      <linearGradient id="zfWordGrad" x1="0" y1="14" x2="0" y2="104" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="58%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
      <linearGradient id="zfZeroGrad" x1="0" y1="12" x2="180" y2="104" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="48%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#DC2626" />
      </linearGradient>
      <linearGradient id="zfSlashGrad" x1="12" y1="96" x2="528" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.18" />
      </linearGradient>
    </defs>

    {/* Katana / Comet Energy Slash */}
    <path d="M6 100L532 22L516 34L22 106Z" fill="url(#zfSlashGrad)" opacity="0.92" />
    <path d="M20 112L340 94L325 100L34 116Z" fill="#F59E0B" opacity="0.45" />

    <g transform="skewX(-8) translate(16, 0)">
      {/* ZERO */}
      <text
        x="8"
        y="92"
        fontFamily="'Big Shoulders Display', sans-serif"
        fontWeight="900"
        fontSize="94"
        letterSpacing="3"
        fill="#090B10"
        stroke="#090B10"
        strokeWidth="12"
        strokeLinejoin="round"
      >
        ZERO
      </text>
      <text
        x="8"
        y="92"
        fontFamily="'Big Shoulders Display', sans-serif"
        fontWeight="900"
        fontSize="94"
        letterSpacing="3"
        fill="url(#zfZeroGrad)"
      >
        ZERO
      </text>

      {/* FIGHTER */}
      <text
        x="210"
        y="92"
        fontFamily="'Big Shoulders Display', sans-serif"
        fontWeight="900"
        fontSize="94"
        letterSpacing="3"
        fill="#090B10"
        stroke="#090B10"
        strokeWidth="12"
        strokeLinejoin="round"
      >
        FIGHTER
      </text>
      <text
        x="210"
        y="92"
        fontFamily="'Big Shoulders Display', sans-serif"
        fontWeight="900"
        fontSize="94"
        letterSpacing="3"
        fill="url(#zfWordGrad)"
      >
        FIGHTER
      </text>
    </g>
  </svg>
);

export const TeamEmblem: React.FC<{ team: TeamCategory; className?: string }> = ({
  team,
  className = 'w-5 h-5',
}) => {
  if (team === 'HERO') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2L19 5.5V12C19 16.8 15.9 20.6 12 22C8.1 20.6 5 16.8 5 12V5.5L12 2Z"
          stroke="#38BDF8"
          strokeWidth="1.8"
          fill="#0284C7"
          fillOpacity="0.22"
        />
        <path
          d="M12 6.5L13.7 10.1L17.6 10.6L14.7 13.3L15.4 17.2L12 15.3L8.6 17.2L9.3 13.3L6.4 10.6L10.3 10.1L12 6.5Z"
          fill="#7DD3FC"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2L20 7L17.5 19.5L12 22L6.5 19.5L4 7L12 2Z"
        stroke="#FB7185"
        strokeWidth="1.8"
        fill="#BE123C"
        fillOpacity="0.25"
      />
      <path
        d="M8.5 10L12 13L15.5 10M9 15.5L12 17.5L15.5 15.5"
        stroke="#FDA4AF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const FighterPortrait: React.FC<{
  fighter: FighterProfile;
  className?: string;
  gokuForm?: GokuForm;
}> = ({
  fighter,
  className = 'w-20 h-20',
  gokuForm = 'ssj1',
}) => {
  const { id, palette, team } = fighter;
  const isGokuInfinity = id === 'goku' && gokuForm === 'infinity';
  const isGokuSsj2 = id === 'goku' && gokuForm === 'ssj2';
  const bgStart = isGokuInfinity ? '#081529' : team === 'HERO' ? '#0c192c' : '#240c16';
  const bgEnd = '#0b0e14';
  const auraColor = isGokuInfinity ? '#38bdf8' : isGokuSsj2 ? '#fde047' : palette.aura;
  const accentColor = isGokuInfinity ? '#e2e8f0' : palette.accent;
  const gradSuffix = id === 'goku' ? `${id}-${gokuForm}` : id;

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={fighter.name}>
      <defs>
        <linearGradient id={`pbg-${gradSuffix}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bgStart} />
          <stop offset="100%" stopColor={bgEnd} />
        </linearGradient>
        <radialGradient id={`paura-${gradSuffix}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={auraColor} stopOpacity="0.48" />
          <stop offset="100%" stopColor={auraColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="120" height="120" fill={`url(#pbg-${gradSuffix})`} />
      <circle cx="60" cy="54" r="52" fill={`url(#paura-${gradSuffix})`} />

      <path d="M0 95 L120 72" stroke={accentColor} strokeOpacity="0.25" strokeWidth="2" />
      <path d="M0 108 L120 88" stroke={auraColor} strokeOpacity="0.2" strokeWidth="1.5" />

      {/* Shoulders & outfit */}
      <path d="M18 120 C24 88, 96 88, 102 120 Z" fill={palette.primary} />
      <path d="M44 92 L60 114 L76 92 Z" fill={palette.secondary} />

      {/* Neck */}
      <rect x="51" y="74" width="18" height="22" rx="6" fill={palette.skin} />

      {/* Head */}
      <path d="M36 48 C36 28, 84 28, 84 48 C84 70, 72 82, 60 83 C48 82, 36 70, 36 48 Z" fill={palette.skin} />

      {id === 'goku' && gokuForm === 'infinity' && (
        <g>
          {/* Infinity Mode cosmic silver-cyan aura & halo */}
          <ellipse cx="60" cy="54" rx="46" ry="38" fill="none" stroke="#7dd3fc" strokeOpacity="0.45" strokeWidth="1.8" />
          <path
            d="M20 98 Q14 52 32 22 L44 34 L60 4 L76 34 L88 22 Q106 52 100 98 Z"
            fill="#38bdf8"
            opacity="0.24"
          />
          {/* Deep blue Turtle Hermit undershirt collar & orange gi */}
          <path d="M22 120 L34 86 L86 86 L98 120 Z" fill="#ea580c" />
          <path d="M40 86 L60 112 L80 86 L72 82 L48 82 Z" fill="#1d4ed8" />
          {/* Silver-white glowing Infinity hair */}
          <path
            d="M32 50 L12 37 L31 31 L16 14 L40 23 L45 4 L58 20 L75 5 L78 23 L104 15 L88 32 L108 41 L86 50 L82 35 L60 31 L38 35 Z"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M39 40 L26 23 L46 27 L54 11 L62 26 L78 13 L82 30 L95 24 L83 41 L74 34 L64 46 L60 33 L52 47 L46 34 Z"
            fill="#ffffff"
          />
          {/* Silver-white forehead locks */}
          <path d="M44 35 L40 50 L50 38 Z" fill="#f8fafc" />
          <path d="M62 33 L60 49 L68 36 Z" fill="#f8fafc" />
          <path d="M74 35 L78 49 L70 38 Z" fill="#f8fafc" />
          {/* Stardust sparks */}
          <circle cx="22" cy="54" r="1.8" fill="#e2e8f0" />
          <circle cx="96" cy="50" r="1.8" fill="#7dd3fc" />
          <circle cx="30" cy="18" r="1.5" fill="#7dd3fc" />
          <circle cx="90" cy="18" r="1.5" fill="#e2e8f0" />
          {/* Silver eyebrows & serene glowing silver-cyan Infinity eyes */}
          <path d="M41 49 L56 53" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M79 49 L64 53" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M43 54 L55 56 L53 60 L44 58 Z" fill="#f8fafc" />
          <circle cx="50" cy="56.8" r="2.5" fill="#38bdf8" />
          <circle cx="50" cy="56.8" r="1.6" fill="#e2e8f0" />
          <circle cx="50" cy="56.8" r="0.8" fill="#090b10" />
          <path d="M77 54 L65 56 L67 60 L76 58 Z" fill="#f8fafc" />
          <circle cx="70" cy="56.8" r="2.5" fill="#38bdf8" />
          <circle cx="70" cy="56.8" r="1.6" fill="#e2e8f0" />
          <circle cx="70" cy="56.8" r="0.8" fill="#090b10" />
          <path d="M53 71 Q60 74 68 70" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'goku' && gokuForm === 'ssj2' && (
        <g>
          {/* Super Saiyan 2 surging golden aura + crackling bio-electric lightning */}
          <path
            d="M21 98 Q14 52 32 22 L44 34 L60 4 L76 34 L88 22 Q106 52 99 98 Z"
            fill="#fde047"
            opacity="0.34"
          />
          {/* Deep blue Turtle Hermit undershirt collar & orange gi */}
          <path d="M22 120 L34 86 L86 86 L98 120 Z" fill="#ea580c" />
          <path d="M40 86 L60 112 L80 86 L72 82 L48 82 Z" fill="#1d4ed8" />
          {/* Taller, sharper SSJ2 golden spikes */}
          <path
            d="M31 50 L9 34 L29 29 L13 11 L39 21 L44 2 L58 19 L76 3 L80 21 L107 11 L90 30 L111 39 L87 50 L82 35 L60 31 L38 35 Z"
            fill="#fde047"
            stroke="#a16207"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M39 40 L25 20 L46 26 L54 9 L62 25 L79 11 L83 29 L97 22 L83 41 L74 34 L64 46 L60 33 L52 47 L46 34 Z"
            fill="#fef08a"
          />
          {/* Swept SSJ2 twin bangs */}
          <path d="M45 34 L38 51 L51 37 Z" fill="#fef9c3" />
          <path d="M73 34 L80 51 L69 37 Z" fill="#fef9c3" />
          {/* Bio-electric cyan-white lightning arcs */}
          <path d="M18 46 L26 38 L22 30 L32 24" stroke="#7dd3fc" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M102 44 L93 36 L98 28 L88 22" stroke="#7dd3fc" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 14 L52 8 L58 14" stroke="#e0f2fe" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          {/* Sharp SSJ2 golden eyebrows & electric teal eyes */}
          <path d="M41 49 L56 53" stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M79 49 L64 53" stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M43 54 L55 56 L53 60 L44 58 Z" fill="#f8fafc" />
          <circle cx="50" cy="56.8" r="2.4" fill="#06b6d4" />
          <circle cx="50" cy="56.8" r="1" fill="#090b10" />
          <path d="M77 54 L65 56 L67 60 L76 58 Z" fill="#f8fafc" />
          <circle cx="70" cy="56.8" r="2.4" fill="#06b6d4" />
          <circle cx="70" cy="56.8" r="1" fill="#090b10" />
          <path d="M53 71 Q60 75 68 70" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'goku' && gokuForm === 'ssj1' && (
        <g>
          {/* Super Saiyan 1 golden ki aura flare behind head */}
          <path
            d="M24 98 Q18 54 34 26 L44 36 L60 8 L76 36 L86 26 Q102 54 96 98 Z"
            fill="#fde047"
            opacity="0.28"
          />
          {/* Deep blue Turtle Hermit undershirt collar & orange gi */}
          <path d="M22 120 L34 86 L86 86 L98 120 Z" fill="#ea580c" />
          <path d="M40 86 L60 112 L80 86 L72 82 L48 82 Z" fill="#1d4ed8" />
          {/* Iconic Super Saiyan 1 layered golden spiky hair + forehead bangs */}
          <path
            d="M32 50 L12 38 L31 32 L16 16 L40 24 L45 5 L58 21 L75 6 L78 24 L104 16 L88 33 L108 42 L86 50 L82 36 L60 32 L38 36 Z"
            fill="#facc15"
            stroke="#a16207"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M39 40 L26 24 L46 28 L54 12 L62 27 L78 14 L82 31 L95 25 L83 41 L74 34 L64 46 L60 33 L52 47 L46 34 Z"
            fill="#fde047"
          />
          {/* Forehead SSJ1 locks */}
          <path d="M44 35 L40 50 L50 38 Z" fill="#fef08a" />
          <path d="M62 33 L60 49 L68 36 Z" fill="#fef08a" />
          <path d="M74 35 L78 49 L70 38 Z" fill="#fef08a" />
          {/* Golden SSJ1 eyebrows & sharp teal-emerald Super Saiyan eyes */}
          <path d="M41 49 L56 53" stroke="#ca8a04" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M79 49 L64 53" stroke="#ca8a04" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M43 54 L55 56 L53 60 L44 58 Z" fill="#f8fafc" />
          <circle cx="50" cy="56.8" r="2.4" fill="#14b8a6" />
          <circle cx="50" cy="56.8" r="1" fill="#090b10" />
          <path d="M77 54 L65 56 L67 60 L76 58 Z" fill="#f8fafc" />
          <circle cx="70" cy="56.8" r="2.4" fill="#14b8a6" />
          <circle cx="70" cy="56.8" r="1" fill="#090b10" />
          <path d="M53 71 Q60 75 68 70" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'gojo' && (
        <g>
          <path
            d="M34 46 L26 24 L42 30 L50 10 L62 24 L74 9 L80 28 L94 24 L86 46 L76 34 L60 32 L44 34 Z"
            fill={palette.hair}
          />
          <path d="M35 46 Q60 43 85 46 L84 61 Q60 58 36 61 Z" fill="#090b10" />
          <path d="M40 52 Q60 50 80 52" stroke="#60a5fa" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
          <path d="M53 71 Q61 75 69 69" stroke="#475569" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M38 92 L46 82 L74 82 L82 92 Z" fill="#181c28" />
        </g>
      )}

      {id === 'yuji' && (
        <g>
          <path d="M32 95 Q60 108 88 95 L82 84 Q60 94 38 84 Z" fill="#dc2626" />
          <path d="M35 50 L37 36 L83 36 L85 50 L80 42 L40 42 Z" fill="#1e293b" />
          <path
            d="M33 44 L28 28 L44 30 L52 14 L63 26 L75 15 L82 30 L92 29 L86 44 L74 36 L60 34 L46 36 Z"
            fill={palette.hair}
          />
          <path d="M44 54 L55 56 L53 60 L45 58 Z" fill="#1e293b" />
          <path d="M76 54 L65 56 L67 60 L75 58 Z" fill="#1e293b" />
          <line x1="47" y1="62" x2="52" y2="62" stroke="#7f1d1d" strokeWidth="1.5" />
          <line x1="68" y1="62" x2="73" y2="62" stroke="#7f1d1d" strokeWidth="1.5" />
          <path d="M54 72 L66 72" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'zoro' && (
        <g>
          {/* Spiky moss-green hair (One Piece Zoro) */}
          <path
            d="M34 48 L26 30 L42 32 L50 14 L60 26 L72 14 L80 30 L94 30 L86 48 L76 35 L60 33 L44 35 Z"
            fill="#22c55e"
          />
          {/* Left eye scar & intense right eye */}
          <line x1="49" y1="45" x2="49" y2="64" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M44 55 L54 55" stroke="#1e293b" strokeWidth="2" />
          <path d="M76 54 L65 56 L67 59 L75 58 Z" fill="#0f172a" />
          {/* Three golden earrings on left ear */}
          <circle cx="34" cy="61" r="1.8" fill="#facc15" />
          <circle cx="34" cy="65" r="1.8" fill="#facc15" />
          <circle cx="34" cy="69" r="1.8" fill="#facc15" />
          {/* Katana hilt hint */}
          <path d="M53 71 Q60 74 68 70" stroke="#7c2d12" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'naruto' && (
        <g>
          {/* Spiky golden blonde hair */}
          <path
            d="M33 46 L20 34 L38 30 L32 14 L52 24 L60 10 L70 24 L88 14 L82 30 L98 34 L87 46 L76 34 L44 34 Z"
            fill="#facc15"
          />
          {/* Leaf village headband */}
          <rect x="35" y="37" width="50" height="10" rx="2" fill="#18181b" />
          <rect x="47" y="38" width="26" height="8" rx="1.5" fill="#cbd5e1" />
          {/* Eyes & whisker marks */}
          <circle cx="49" cy="56" r="3" fill="#0284c7" />
          <circle cx="71" cy="56" r="3" fill="#0284c7" />
          <path d="M39 62 L46 63 M39 66 L46 66 M74 63 L81 62 M74 66 L81 66" stroke="#9a3412" strokeWidth="1.4" />
          <path d="M52 72 Q60 77 68 72" stroke="#7c2d12" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'tanjiro' && (
        <g>
          {/* Green-black checkered haori hint */}
          <rect x="26" y="96" width="16" height="24" fill="#111827" />
          <rect x="78" y="96" width="16" height="24" fill="#111827" />
          {/* Burgundy spiky hair */}
          <path
            d="M34 50 L25 32 L40 30 L48 14 L62 24 L74 14 L84 30 L94 34 L86 50 L74 36 L60 34 L46 36 Z"
            fill="#7f1d1d"
          />
          {/* Forehead scar */}
          <path d="M40 39 L47 42 L44 47 L50 48" stroke="#b91c1c" strokeWidth="2.4" fill="none" />
          {/* Hanafuda earrings */}
          <rect x="31" y="62" width="5" height="11" rx="1" fill="#f8fafc" stroke="#dc2626" strokeWidth="1" />
          <rect x="84" y="62" width="5" height="11" rx="1" fill="#f8fafc" stroke="#dc2626" strokeWidth="1" />
          <circle cx="49" cy="56" r="3" fill="#7f1d1d" />
          <circle cx="71" cy="56" r="3" fill="#7f1d1d" />
          <path d="M54 72 L66 72" stroke="#7c2d12" strokeWidth="2" />
        </g>
      )}

      {id === 'madara' && (
        <g>
          {/* Gunbai war fan peeking over right shoulder */}
          <line x1="86" y1="88" x2="104" y2="26" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <circle cx="99" cy="36" r="14" fill="#e7dcc8" stroke="#991b1b" strokeWidth="2.5" />
          <circle cx="95" cy="33" r="2.2" fill="#dc2626" />
          <circle cx="103" cy="38" r="2.2" fill="#dc2626" />
          {/* Signature wild long Uchiha mane */}
          <path
            d="M30 96 L18 56 L26 22 L44 26 L60 8 L76 26 L94 22 L102 56 L90 96 L82 46 L72 34 L60 36 L48 34 L38 46 Z"
            fill={palette.hair}
          />
          {/* Layered Sengoku crimson samurai armor plates */}
          <path d="M16 118 L24 90 L48 96 L42 118 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="1.8" />
          <path d="M104 118 L96 90 L72 96 L78 118 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="1.8" />
          <path d="M42 118 L46 95 L74 95 L78 118 Z" fill="#1e1b4b" stroke="#450a0a" strokeWidth="1.4" />
          {/* Rinnegan + Eternal Mangekyo glow */}
          <circle cx="49" cy="56" r="4.2" fill="#818cf8" />
          <circle cx="49" cy="56" r="2.6" fill="#dc2626" />
          <circle cx="49" cy="56" r="1.2" fill="#090b10" />
          <circle cx="71" cy="56" r="4.2" fill="#818cf8" />
          <circle cx="71" cy="56" r="2.6" fill="#dc2626" />
          <circle cx="71" cy="56" r="1.2" fill="#090b10" />
          <path d="M53 72 Q60 70 67 72" stroke="#450a0a" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'itachi' && (
        <g>
          {/* Akatsuki high collar with red cloud hint */}
          <path d="M32 98 L40 78 L80 78 L88 98 Z" fill="#11131a" stroke="#dc2626" strokeWidth="1.5" />
          {/* Dark hair framing face + slashed Leaf headband */}
          <path d="M34 84 L30 42 L44 22 L76 22 L90 42 L86 84 L80 46 L40 46 Z" fill="#0f1117" />
          <rect x="35" y="36" width="50" height="9" fill="#1e293b" />
          <rect x="47" y="37" width="26" height="7" fill="#94a3b8" />
          <line x1="48" y1="40.5" x2="72" y2="40.5" stroke="#0f172a" strokeWidth="1.6" />
          {/* Tear troughs & Mangekyo Sharingan */}
          <line x1="49" y1="60" x2="46" y2="68" stroke="#64748b" strokeWidth="1.4" />
          <line x1="71" y1="60" x2="74" y2="68" stroke="#64748b" strokeWidth="1.4" />
          <circle cx="49" cy="55" r="3.4" fill="#dc2626" />
          <circle cx="49" cy="55" r="1.3" fill="#090b10" />
          <circle cx="71" cy="55" r="3.4" fill="#dc2626" />
          <circle cx="71" cy="55" r="1.3" fill="#090b10" />
          <path d="M54 73 L66 73" stroke="#475569" strokeWidth="1.8" />
        </g>
      )}

      {id === 'shisui' && (
        <g>
          {/* Short messy Uchiha spiky hair */}
          <path
            d="M34 48 L24 30 L42 26 L52 12 L64 22 L76 14 L84 28 L96 32 L86 48 L76 36 L44 36 Z"
            fill="#111318"
          />
          {/* High Uchiha dark collar */}
          <path d="M36 94 L42 80 L78 80 L84 94 Z" fill="#1e293b" />
          {/* Crimson Sharingan with emerald glow ring */}
          <circle cx="49" cy="55" r="3.6" fill="#dc2626" stroke="#22c55e" strokeWidth="0.9" />
          <circle cx="49" cy="55" r="1.3" fill="#090b10" />
          <circle cx="71" cy="55" r="3.6" fill="#dc2626" stroke="#22c55e" strokeWidth="0.9" />
          <circle cx="71" cy="55" r="1.3" fill="#090b10" />
          <path d="M53 71 Q60 74 67 71" stroke="#475569" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'obito' && (
        <g>
          {/* High Akatsuki collar */}
          <path d="M30 98 L38 76 L82 76 L90 98 Z" fill="#11131d" stroke="#dc2626" strokeWidth="1.6" />
          {/* Spiky dark Uchiha hair */}
          <path
            d="M34 46 L22 30 L40 24 L52 10 L64 22 L78 12 L86 28 L98 34 L86 50 L74 36 L44 36 Z"
            fill="#0f1117"
          />
          {/* Iconic Orange Spiral Kamui Mask */}
          <path
            d="M36 48 C36 28, 84 28, 84 48 C84 70, 72 82, 60 83 C48 82, 36 70, 36 48 Z"
            fill="#ea580c"
          />
          {/* Kamui Vortex Spiral Lines converging into right-eye cutout */}
          <path
            d="M68 55 C68 48, 56 44, 48 52 C40 60, 48 76, 66 76 C80 76, 84 58, 76 42 C68 30, 46 32, 39 46"
            stroke="#090b10"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
          {/* Single Mask Eye Cutout with Glowing Crimson Sharingan */}
          <ellipse cx="69" cy="55" rx="7" ry="5" fill="#090b10" />
          <circle cx="69" cy="55" r="3.2" fill="#dc2626" />
          <circle cx="69" cy="55" r="1.2" fill="#090b10" />
        </g>
      )}

      {id === 'muzan' && (
        <g>
          {/* Muzan iconic white fedora hat with crimson band */}
          <path d="M22 40 L98 40 L84 20 L36 20 Z" fill="#f8fafc" />
          <rect x="34" y="34" width="52" height="5" fill="#991b1b" />
          {/* Dark wavy hair beneath hat */}
          <path d="M34 40 L30 62 L38 56 L38 40 Z M86 40 L90 62 L82 56 L82 40 Z" fill="#09090b" />
          {/* Crimson demon cat-slit eyes */}
          <circle cx="49" cy="55" r="3.5" fill="#e11d48" />
          <rect x="48.3" y="52.5" width="1.4" height="5" fill="#090b10" />
          <circle cx="71" cy="55" r="3.5" fill="#e11d48" />
          <rect x="70.3" y="52.5" width="1.4" height="5" fill="#090b10" />
          <path d="M53 72 Q60 75 67 70" stroke="#7f1d1d" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'sukuna' && (
        <g>
          <path
            d="M35 46 L28 26 L46 28 L56 12 L68 25 L82 16 L88 32 L85 46 L74 33 L60 31 L46 33 Z"
            fill={palette.hair}
          />
          <path d="M44 37 L53 41 M76 37 L67 41" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M38 56 L44 59 M82 56 L76 59" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="60" y1="45" x2="60" y2="56" stroke="#0f172a" strokeWidth="2" />
          <path d="M44 53 L55 55 L53 58 L45 57 Z" fill="#e11d48" />
          <path d="M76 53 L65 55 L67 58 L75 57 Z" fill="#e11d48" />
          <path d="M50 70 Q60 76 70 68" stroke="#0f172a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'frieza' && (
        <g>
          <path d="M40 42 C42 22, 78 22, 80 42 C72 36, 48 36, 40 42 Z" fill="#7e22ce" />
          <ellipse cx="60" cy="33" rx="14" ry="7" fill="#a855f7" opacity="0.55" />
          <rect x="31" y="49" width="6" height="14" rx="3" fill="#6b21a8" />
          <rect x="83" y="49" width="6" height="14" rx="3" fill="#6b21a8" />
          <path d="M45 54 L55 56 L53 59 L46 58 Z" fill="#dc2626" />
          <path d="M75 54 L65 56 L67 59 L74 58 Z" fill="#dc2626" />
          <line x1="48" y1="62" x2="48" y2="74" stroke="#64748b" strokeWidth="1.5" />
          <line x1="72" y1="62" x2="72" y2="74" stroke="#64748b" strokeWidth="1.5" />
          <path d="M54 72 Q60 75 66 71" stroke="#4c1d95" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'jinwoo' && (
        <g>
          {/* Rising purple-black Shadow Monarch flames behind head */}
          <path d="M18 96 Q24 54 38 42 Q30 70 34 96 Z" fill="#7c3aed" opacity="0.65" />
          <path d="M102 96 Q96 54 82 42 Q90 70 86 96 Z" fill="#7c3aed" opacity="0.65" />
          {/* Sleek dark layered hair */}
          <path
            d="M34 50 L28 30 L44 26 L56 14 L68 24 L82 22 L90 36 L86 52 L74 36 L60 34 L44 38 Z"
            fill="#090b10"
          />
          {/* High dark hunter coat collar */}
          <path d="M32 96 L42 78 L78 78 L88 96 Z" fill="#0f1320" stroke="#7c3aed" strokeWidth="1.5" />
          {/* Glowing electric-blue Shadow Monarch eyes */}
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#38bdf8" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#38bdf8" />
          <path d="M54 72 Q60 74 66 71" stroke="#475569" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'beru' && (
        <g>
          {/* Chitinous Ant King crown & antennae */}
          <path d="M38 36 L24 14 L46 28 Z M82 36 L96 14 L74 28 Z" fill="#312e81" />
          <path d="M34 50 C34 26, 86 26, 86 50 L80 76 L60 84 L40 76 Z" fill="#1e1b2e" stroke="#6d28d9" strokeWidth="1.5" />
          {/* Glowing cyan predator eyes */}
          <path d="M42 52 L55 56 L51 60 L43 57 Z" fill="#22d3ee" />
          <path d="M78 52 L65 56 L69 60 L77 57 Z" fill="#22d3ee" />
          {/* Mandible jaws */}
          <path d="M46 70 L54 78 L60 72 L66 78 L74 70" stroke="#a78bfa" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
        </g>
      )}

      {id === 'jotaro' && (
        <g>
          {/* High black school coat collar + gold chain */}
          <path d="M28 100 L38 78 L82 78 L92 100 Z" fill="#111827" stroke="#eab308" strokeWidth="1.5" />
          <path d="M36 96 Q44 106 52 96" stroke="#facc15" strokeWidth="2.4" fill="none" />
          {/* Iconic Jotaro peaked cap torn into hair */}
          <path d="M30 44 L36 22 L84 22 L90 44 Z" fill="#0f172a" />
          <path d="M24 44 Q60 36 94 46 L86 50 Q60 44 26 49 Z" fill="#1e293b" />
          <rect x="52" y="27" width="12" height="10" rx="2" fill="#facc15" />
          <circle cx="71" cy="32" r="3.5" fill="#eab308" />
          {/* Sharp JoJo jawline shading & intense eyes */}
          <path d="M43 54 L55 55 L53 59 L44 58 Z" fill="#0f172a" />
          <path d="M77 54 L65 55 L67 59 L76 58 Z" fill="#0f172a" />
          <circle cx="49" cy="56.5" r="1.5" fill="#38bdf8" />
          <circle cx="71" cy="56.5" r="1.5" fill="#38bdf8" />
          <path d="M53 72 L67 72" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'giorno' && (
        <g>
          {/* Magenta Golden Wind jacket with heart cutout & gold trim */}
          <path d="M26 102 L40 82 L60 98 L80 82 L94 102 Z" fill="#be185d" stroke="#facc15" strokeWidth="1.8" />
          {/* Iconic 3 blonde hair donuts across forehead */}
          <circle cx="44" cy="34" r="9" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" />
          <circle cx="44" cy="34" r="3.5" fill="#713f12" />
          <circle cx="60" cy="31" r="9.5" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" />
          <circle cx="60" cy="31" r="3.6" fill="#713f12" />
          <circle cx="76" cy="34" r="9" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" />
          <circle cx="76" cy="34" r="3.5" fill="#713f12" />
          {/* Flowing golden side locks */}
          <path d="M34 40 L30 66 L38 58 Z M86 40 L90 66 L82 58 Z" fill="#facc15" />
          {/* Calm emerald-cyan eyes */}
          <path d="M44 55 L55 56 L53 59 L45 58 Z" fill="#0284c7" />
          <path d="M76 55 L65 56 L67 59 L75 58 Z" fill="#0284c7" />
          <path d="M54 71 Q60 74 66 71" stroke="#9a3412" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'dio' && (
        <g>
          {/* Golden DIO jacket collar */}
          <path d="M24 104 L38 80 L60 94 L82 80 L96 104 Z" fill="#ca8a04" stroke="#16a34a" strokeWidth="1.6" />
          {/* Spiky golden blonde vampire hair */}
          <path
            d="M32 52 L20 34 L36 30 L34 14 L52 24 L62 10 L74 24 L90 16 L86 32 L100 38 L88 52 L78 38 L42 38 Z"
            fill="#fde047"
          />
          {/* Iconic green heart headband */}
          <rect x="35" y="38" width="50" height="6" fill="#16a34a" />
          <path d="M60 47 L55 41 Q55 37 60 39 Q65 37 65 41 Z" fill="#22c55e" />
          {/* Menacing crimson-gold vampire eyes & smirk */}
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#dc2626" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#dc2626" />
          <path d="M50 70 Q60 77 70 69" stroke="#7f1d1d" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'kira' && (
        <g>
          {/* Royal purple suit + Killer Queen skull tie */}
          <path d="M24 108 L42 84 L78 84 L96 108 Z" fill="#581c87" />
          <path d="M54 84 L60 116 L66 84 Z" fill="#18181b" />
          <circle cx="60" cy="98" r="3" fill="#facc15" />
          {/* Slicked-back blonde hair */}
          <path d="M34 50 L32 26 Q60 14 88 26 L86 50 L78 36 Q60 32 42 36 Z" fill="#fde047" />
          {/* Calm cold eyes */}
          <path d="M44 54 L55 55 L54 58 L45 58 Z" fill="#1e293b" />
          <path d="M76 54 L65 55 L66 58 L75 58 Z" fill="#1e293b" />
          <path d="M53 71 Q60 73 67 70" stroke="#7c2d12" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'levi' && (
        <g>
          {/* Survey Corps green cloak + white cravat */}
          <path d="M22 106 L38 82 L82 82 L98 106 Z" fill="#14532d" />
          <path d="M52 84 L60 104 L68 84 Z" fill="#f8fafc" />
          {/* Sleek undercut raven hair */}
          <path d="M32 52 L34 26 Q60 16 86 26 L88 52 L78 38 L60 44 L42 38 Z" fill="#0f172a" />
          {/* Cold sharp grey-steel eyes */}
          <path d="M43 54 L55 55 L54 58 L44 58 Z" fill="#334155" />
          <path d="M77 54 L65 55 L66 58 L76 58 Z" fill="#334155" />
          <path d="M54 72 L66 72" stroke="#475569" strokeWidth="1.8" />
        </g>
      )}

      {id === 'edward' && (
        <g>
          {/* Red Alchemist cloak collar */}
          <path d="M22 106 L38 82 L82 82 L98 106 Z" fill="#dc2626" />
          {/* Golden blonde hair with signature ahoge antenna */}
          <path d="M32 56 L30 28 L46 22 L60 10 L64 22 L84 26 L88 56 L78 38 L60 36 L42 38 Z" fill="#facc15" />
          {/* Golden eyes */}
          <circle cx="49" cy="56" r="3.2" fill="#ca8a04" />
          <circle cx="71" cy="56" r="3.2" fill="#ca8a04" />
          <path d="M53 71 Q60 75 67 71" stroke="#7c2d12" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'luffy' && (
        <g>
          {/* Iconic Straw Hat with red ribbon */}
          <ellipse cx="60" cy="34" rx="44" ry="9" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
          <path d="M36 33 C38 14, 82 14, 84 33 Z" fill="#facc15" />
          <rect x="37" y="27" width="46" height="6" fill="#dc2626" />
          {/* Messy black bangs under hat */}
          <path d="M35 39 L42 48 L52 40 L60 49 L68 40 L78 48 L85 39 Z" fill="#0f172a" />
          {/* Under-eye scar + big confident grin */}
          <circle cx="49" cy="56" r="3" fill="#0f172a" />
          <circle cx="71" cy="56" r="3" fill="#0f172a" />
          <path d="M44 63 Q49 65 54 63" stroke="#7f1d1d" strokeWidth="1.5" fill="none" />
          <path d="M49 70 Q60 79 71 70 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="1.5" />
        </g>
      )}

      {id === 'killua' && (
        <g>
          {/* Spiky silver-white assassin hair */}
          <path
            d="M32 52 L22 36 L36 30 L34 14 L52 24 L62 12 L72 24 L88 16 L84 32 L98 38 L86 52 L76 38 L60 36 L44 38 Z"
            fill="#e2e8f0"
          />
          {/* Electric Godspeed blue eyes */}
          <path d="M43 54 L55 56 L53 60 L44 58 Z" fill="#0284c7" />
          <path d="M77 54 L65 56 L67 60 L76 58 Z" fill="#0284c7" />
          <path d="M53 71 Q60 75 68 70" stroke="#475569" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'deku' && (
        <g>
          {/* Fluffy dark-emerald hair */}
          <path
            d="M32 52 L22 34 L36 26 L44 12 L58 20 L70 11 L82 24 L96 34 L86 52 L76 36 L60 34 L44 36 Z"
            fill="#14532d"
          />
          {/* Hero respirator collar */}
          <path d="M36 96 L44 82 L76 82 L84 96 Z" fill="#334155" stroke="#4ade80" strokeWidth="1.4" />
          {/* Bright emerald eyes + freckles */}
          <circle cx="49" cy="56" r="3.4" fill="#16a34a" />
          <circle cx="71" cy="56" r="3.4" fill="#16a34a" />
          <circle cx="43" cy="63" r="1" fill="#7c2d12" />
          <circle cx="47" cy="65" r="1" fill="#7c2d12" />
          <circle cx="77" cy="63" r="1" fill="#7c2d12" />
          <circle cx="73" cy="65" r="1" fill="#7c2d12" />
          <path d="M53 72 Q60 76 67 72" stroke="#7c2d12" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'eren' && (
        <g>
          {/* Long dark-brown Founding Titan hair framing face */}
          <path d="M32 82 L26 42 L40 20 L60 16 L80 20 L94 42 L88 82 L80 46 L60 38 L40 46 Z" fill="#292524" />
          {/* Glowing emerald Titan eyes + Titan shifter cheek marks */}
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#22c55e" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#22c55e" />
          <path d="M46 61 L44 70 M50 61 L49 68 M74 61 L76 70 M70 61 L71 68" stroke="#991b1b" strokeWidth="1.4" />
          <path d="M53 73 L67 73" stroke="#450a0a" strokeWidth="2" />
        </g>
      )}

      {id === 'light' && (
        <g>
          {/* Crisp blazer + crimson tie */}
          <path d="M55 86 L60 116 L65 86 Z" fill="#b91c1c" />
          {/* Neat chestnut-brown anime hair */}
          <path d="M33 52 L32 26 Q60 15 88 26 L87 52 L78 38 L60 40 L42 38 Z" fill="#78350f" />
          {/* Glowing red Kira eyes + calculating smirk */}
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#dc2626" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#dc2626" />
          <path d="M51 71 Q60 76 69 69" stroke="#7f1d1d" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'bradley' && (
        <g>
          {/* Slick dark military hair */}
          <path d="M34 48 L34 26 Q60 16 86 26 L86 48 L76 34 L44 34 Z" fill="#1e293b" />
          {/* Iconic Wrath eyepatch over left eye */}
          <line x1="35" y1="45" x2="84" y2="62" stroke="#0f172a" strokeWidth="3" />
          <ellipse cx="49" cy="55" rx="7" ry="6" fill="#090b10" stroke="#475569" strokeWidth="1.2" />
          {/* Fierce right eye + signature mustache */}
          <path d="M76 54 L65 56 L67 59 L75 58 Z" fill="#0f172a" />
          <path d="M46 69 Q60 64 74 69 Q60 73 46 69 Z" fill="#1e293b" />
        </g>
      )}

      {id === 'hisoka' && (
        <g>
          {/* Swept-up crimson magician hair */}
          <path d="M34 48 L26 24 L46 22 L60 8 L74 22 L94 24 L86 48 L76 34 L44 34 Z" fill="#e11d48" />
          {/* Star & teardrop face paint */}
          <polygon points="46,63 48,67 52,67 49,69 50,73 46,71 42,73 43,69 40,67 44,67" fill="#ec4899" />
          <path d="M74 63 Q77 68 74 72 Q71 68 74 63 Z" fill="#06b6d4" />
          {/* Golden sharp eyes + wicked grin */}
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#eab308" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#eab308" />
          <path d="M51 74 Q60 79 69 73" stroke="#be123c" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'shigaraki' && (
        <g>
          {/* Messy pale-blue villain hair */}
          <path
            d="M30 62 L24 36 L38 24 L50 14 L64 22 L78 14 L92 34 L90 62 L80 42 L60 40 L40 42 Z"
            fill="#93c5fd"
          />
          {/* Crimson glowing eyes + cracked dry lips */}
          <circle cx="49" cy="56" r="3.4" fill="#ef4444" />
          <circle cx="71" cy="56" r="3.4" fill="#ef4444" />
          <path d="M49 72 Q60 78 71 71" stroke="#475569" strokeWidth="2.2" fill="none" />
        </g>
      )}

      {id === 'rimuru' && (
        <g>
          {/* Flowing sky-blue hair behind shoulders */}
          <path d="M30 104 L26 44 L44 22 L76 22 L94 44 L90 104 L80 60 L40 60 Z" fill="#7dd3fc" />
          {/* Demon Lord black coat with fluffy white-gold fur collar */}
          <path d="M24 102 Q42 82 60 88 Q78 82 96 102 L86 80 L34 80 Z" fill="#f8fafc" stroke="#f59e0b" strokeWidth="1.4" />
          {/* Sky-blue bangs framing face */}
          <path d="M34 54 L36 30 Q60 20 84 30 L86 54 L76 38 L66 48 L60 36 L54 48 L44 38 Z" fill="#7dd3fc" />
          {/* Glowing golden Tempest eyes */}
          <circle cx="49" cy="56" r="3.4" fill="#eab308" />
          <circle cx="49" cy="56" r="1.4" fill="#0f172a" />
          <circle cx="71" cy="56" r="3.4" fill="#eab308" />
          <circle cx="71" cy="56" r="1.4" fill="#0f172a" />
          <path d="M54 71 Q60 75 66 71" stroke="#7c2d12" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'ichigo' && (
        <g>
          {/* High black Bankai shihakusho collar with crimson lining */}
          <path d="M28 100 L38 78 L82 78 L92 100 Z" fill="#090b10" stroke="#dc2626" strokeWidth="1.8" />
          {/* Spiky bright orange Soul Reaper hair */}
          <path
            d="M32 52 L20 34 L38 28 L34 12 L52 22 L62 10 L74 22 L90 14 L84 30 L100 36 L86 52 L74 36 L60 34 L44 36 Z"
            fill="#f97316"
          />
          {/* Hollow half-mask stripe hint on left cheek */}
          <path d="M36 48 Q46 50 48 64 L39 68 Z" fill="#f8fafc" opacity="0.9" />
          <path d="M39 54 L45 55 M39 59 L45 60" stroke="#dc2626" strokeWidth="1.4" />
          {/* Fierce amber-gold Hollowfied eye + brown eye */}
          <path d="M43 54 L54 56 L53 59 L44 58 Z" fill="#facc15" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#78350f" />
          <path d="M53 72 L67 72" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'sasuke' && (
        <g>
          {/* High Uchiha dark blue/purple collar */}
          <path d="M32 98 L40 78 L80 78 L88 98 Z" fill="#1e293b" stroke="#9333ea" strokeWidth="1.6" />
          {/* Iconic duckbutt spiky raven Uchiha hair framing face */}
          <path
            d="M32 58 L18 38 L34 30 L28 14 L50 24 L60 12 L72 24 L92 14 L86 30 L102 38 L88 58 L78 38 L66 50 L60 36 L54 50 L42 38 Z"
            fill="#0f1117"
          />
          {/* Left Rinnegan violet eye + Right crimson Mangekyo Sharingan */}
          <circle cx="49" cy="56" r="3.6" fill="#a855f7" />
          <circle cx="49" cy="56" r="1.4" fill="#090b10" />
          <circle cx="71" cy="56" r="3.6" fill="#dc2626" />
          <circle cx="71" cy="56" r="1.4" fill="#090b10" />
          <path d="M54 72 L66 72" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {id === 'anos' && (
        <g>
          {/* Demon King Academy black coat with crimson & gold trim */}
          <path d="M26 102 L40 80 L80 80 L94 102 Z" fill="#0f1117" stroke="#dc2626" strokeWidth="1.6" />
          <path d="M46 82 L60 112 L74 82 Z" fill="#f8fafc" />
          {/* Sleek jet-black Demon King hair with sharp temple bangs */}
          <path d="M32 56 L28 30 L46 18 L60 14 L76 18 L92 30 L88 56 L78 36 L68 48 L60 34 L52 48 L42 36 Z" fill="#090b10" />
          {/* Glowing Crimson Demon Eyes of Destruction */}
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#dc2626" />
          <circle cx="49" cy="56.5" r="1.4" fill="#fef08a" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#dc2626" />
          <circle cx="71" cy="56.5" r="1.4" fill="#fef08a" />
          {/* Confident Demon King smirk */}
          <path d="M52 71 Q60 75 68 70" stroke="#7f1d1d" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'vegeta' && (
        <g>
          {/* Super Saiyan 1 blazing golden aura behind Vegeta */}
          <path
            d="M20 100 Q16 56 34 26 L46 34 L60 4 L74 34 L86 26 Q104 56 100 100 Z"
            fill="#fde047"
            opacity="0.3"
          />
          {/* Saiyan Battle Armor white chest/shoulders & golden ribbed straps */}
          <path d="M22 120 L34 86 L86 86 L98 120 Z" fill="#f8fafc" />
          <path d="M44 92 L60 116 L76 92 Z" fill="#1d4ed8" />
          <path d="M18 106 L34 80 L50 86 L44 114 Z" fill="#f8fafc" stroke="#eab308" strokeWidth="1.8" />
          <path d="M102 106 L86 80 L70 86 L76 114 Z" fill="#f8fafc" stroke="#eab308" strokeWidth="1.8" />
          {/* Iconic Super Saiyan 1 towering golden flame hair + widow's peak */}
          <path
            d="M33 52 L26 30 L37 19 L44 6 L56 13 L60 2 L64 13 L76 6 L83 19 L94 30 L87 52 L78 36 L60 44 L42 36 Z"
            fill="#facc15"
            stroke="#a16207"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M38 42 L34 25 L46 14 L55 20 L60 7 L65 20 L74 14 L86 25 L82 42 L74 34 L60 41 L46 34 Z"
            fill="#fde047"
          />
          {/* Crisp inner hair cel-shade lines */}
          <path d="M48 16 L54 34 M60 8 L60 38 M72 16 L66 34" stroke="#ca8a04" strokeWidth="1.2" strokeLinecap="round" />
          {/* Furrowed golden SSJ1 eyebrows & piercing teal-emerald Saiyan eyes */}
          <path d="M40 49 L56 54" stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M80 49 L64 54" stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M42 53 L55 56 L53 60 L43 57 Z" fill="#f8fafc" />
          <circle cx="49" cy="56.5" r="2.2" fill="#14b8a6" />
          <circle cx="49" cy="56.5" r="0.9" fill="#090b10" />
          <path d="M78 53 L65 56 L67 60 L77 57 Z" fill="#f8fafc" />
          <circle cx="71" cy="56.5" r="2.2" fill="#14b8a6" />
          <circle cx="71" cy="56.5" r="0.9" fill="#090b10" />
          <path d="M53 72 Q60 69 68 73" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'whis' && (
        <g>
          {/* Celestial glowing blue-white Angel halo around shoulders */}
          <ellipse cx="60" cy="84" rx="44" ry="12" fill="none" stroke="#7dd3fc" strokeWidth="3.5" />
          <path d="M26 118 L40 84 L80 84 L94 118 Z" fill="#7f1d1d" />
          <path d="M52 84 L60 116 L68 84 Z" fill="#f8fafc" />
          {/* Tall swept lavender-white Angel hair */}
          <path
            d="M35 50 Q32 22 60 6 Q84 14 82 32 Q88 38 85 50 L74 36 Q60 32 46 36 Z"
            fill="#f1f5f9"
          />
          {/* Serene violet-cyan Angel eyes */}
          <path d="M43 54 Q49 51 55 55" stroke="#0f172a" strokeWidth="2" fill="none" />
          <circle cx="49" cy="56" r="2.6" fill="#6366f1" />
          <path d="M65 55 Q71 51 77 54" stroke="#0f172a" strokeWidth="2" fill="none" />
          <circle cx="71" cy="56" r="2.6" fill="#6366f1" />
          <path d="M55 71 Q60 75 66 71" stroke="#0369a1" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'beerus' && (
        <g>
          {/* Egyptian God of Destruction gold & turquoise ornate collar */}
          <path d="M26 106 L38 78 L82 78 L94 106 Z" fill="#eab308" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M36 92 L60 108 L84 92" stroke="#06b6d4" strokeWidth="4" fill="none" />
          {/* Tall pointed Sphynx cat ears */}
          <path d="M38 40 L20 6 L50 28 Z" fill="#a78bfa" stroke="#6d28d9" strokeWidth="1.5" />
          <path d="M82 40 L100 6 L70 28 Z" fill="#a78bfa" stroke="#6d28d9" strokeWidth="1.5" />
          <path d="M39 36 L26 14 L46 28 Z" fill="#f9a8d4" opacity="0.65" />
          <path d="M81 36 L94 14 L74 28 Z" fill="#f9a8d4" opacity="0.65" />
          {/* Feline muzzle ridge, gold earring & piercing amber Destroyer eyes */}
          <path d="M42 53 L55 56 L53 60 L43 58 Z" fill="#facc15" />
          <circle cx="49" cy="56.5" r="1.5" fill="#090b10" />
          <path d="M78 53 L65 56 L67 60 L77 58 Z" fill="#facc15" />
          <circle cx="71" cy="56.5" r="1.5" fill="#090b10" />
          <path d="M57 63 L60 66 L63 63 Z" fill="#6d28d9" />
          <path d="M52 72 Q60 75 68 71" stroke="#4c1d95" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="34" cy="58" r="2.8" fill="#facc15" />
        </g>
      )}

      {id === 'zeno' && (
        <g>
          {/* Omni-King golden-rimmed teal & yellow royal tunic */}
          <path d="M26 114 L38 82 L82 82 L94 114 Z" fill="#0f766e" stroke="#facc15" strokeWidth="2" />
          <circle cx="60" cy="100" r="8" fill="#fde047" />
          {/* Omni-King wide cyan-violet head & magenta striped ear-horns */}
          <path d="M36 48 L22 38 L22 58 L36 56 Z" fill="#ec4899" />
          <path d="M84 48 L98 38 L98 58 L84 56 Z" fill="#ec4899" />
          <ellipse cx="60" cy="54" rx="26" ry="24" fill="#67e8f9" stroke="#6366f1" strokeWidth="1.5" />
          <path d="M42 34 Q60 28 78 34 L72 44 L48 44 Z" fill="#818cf8" opacity="0.85" />
          {/* Iconic innocent giant round Omni-King eyes & cheerful smile */}
          <circle cx="49" cy="55" r="4.2" fill="#090b10" />
          <circle cx="47.8" cy="53.6" r="1.4" fill="#ffffff" />
          <circle cx="71" cy="55" r="4.2" fill="#090b10" />
          <circle cx="69.8" cy="53.6" r="1.4" fill="#ffffff" />
          <path d="M54 67 Q60 73 66 67" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'jiraiya' && (
        <g>
          {/* Crimson haori & green shinobi tunic */}
          <path d="M24 118 L36 80 L84 80 L96 118 Z" fill="#b91c1c" />
          <path d="M44 82 L60 116 L76 82 Z" fill="#15803d" />
          {/* Flowing snow-white spiky Toad Sage mane */}
          <path
            d="M28 84 L24 44 L36 22 L48 10 L60 18 L72 10 L84 22 L96 44 L92 84 L82 48 L60 36 L38 48 Z"
            fill="#f1f5f9"
          />
          {/* Classic horned "Oil (油)" Myoboku headband */}
          <path d="M35 36 L60 28 L85 36 L83 45 L60 39 L37 45 Z" fill="#b91c1c" />
          <rect x="52" y="31" width="16" height="10" rx="2" fill="#cbd5e1" />
          {/* Crimson Sage eye streaks */}
          <path d="M40 56 L45 66" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M80 56 L75 66" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          {/* Determined Sage eyes & confident grin */}
          <path d="M43 52 L55 55 L53 58 L44 56 Z" fill="#0f172a" />
          <circle cx="49" cy="55.5" r="1.5" fill="#f97316" />
          <path d="M77 52 L65 55 L67 58 L76 56 Z" fill="#0f172a" />
          <circle cx="71" cy="55.5" r="1.5" fill="#f97316" />
          <path d="M52 71 Q60 76 68 70" stroke="#7c2d12" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {id === 'pain' && (
        <g>
          {/* High Akatsuki cloak collar with crimson lining */}
          <path d="M24 118 L34 74 L48 80 L72 80 L86 74 L96 118 Z" fill="#111827" stroke="#dc2626" strokeWidth="1.8" />
          {/* Spiky orange Deva Path hair + scratched Amegakure headband */}
          <path
            d="M34 48 L24 30 L38 26 L44 10 L58 22 L68 10 L76 24 L94 28 L86 48 L74 35 L46 35 Z"
            fill="#f97316"
          />
          <rect x="36" y="34" width="48" height="8" rx="1.5" fill="#1e293b" />
          <rect x="48" y="35" width="24" height="6" rx="1" fill="#94a3b8" />
          <line x1="50" y1="38" x2="70" y2="38" stroke="#0f172a" strokeWidth="1.6" />
          {/* Piercing violet Rinnegan concentric ripple eyes */}
          <circle cx="49" cy="55" r="4.5" fill="#c084fc" stroke="#3b0764" strokeWidth="1.2" />
          <circle cx="49" cy="55" r="2.2" fill="none" stroke="#3b0764" strokeWidth="0.9" />
          <circle cx="49" cy="55" r="0.8" fill="#090b10" />
          <circle cx="71" cy="55" r="4.5" fill="#c084fc" stroke="#3b0764" strokeWidth="1.2" />
          <circle cx="71" cy="55" r="2.2" fill="none" stroke="#3b0764" strokeWidth="0.9" />
          <circle cx="71" cy="55" r="0.8" fill="#090b10" />
          {/* Black Chakra Receiver nose/lip studs */}
          <circle cx="57" cy="63" r="1.4" fill="#18181b" />
          <circle cx="63" cy="63" r="1.4" fill="#18181b" />
          <circle cx="54" cy="73" r="1.2" fill="#18181b" />
          <circle cx="66" cy="73" r="1.2" fill="#18181b" />
          <line x1="53" y1="70" x2="67" y2="70" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {id === 'gohan' && (
        <g>
          <path d="M24 118 L36 80 L84 80 L96 118 Z" fill="#7e22ce" />
          <path d="M32 54 L16 32 L38 26 L36 6 L56 20 L62 2 L74 20 L92 8 L86 28 L104 34 L88 54 L72 34 L56 48 L48 34 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#ef4444" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#ef4444" />
          <path d="M53 72 L67 72" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'trunks' && (
        <g>
          <path d="M24 118 L36 80 L84 80 L96 118 Z" fill="#1d4ed8" />
          <path d="M46 82 L60 112 L74 82 Z" fill="#0f172a" />
          <path d="M34 52 L24 30 L42 18 L56 8 L64 8 L78 18 L96 30 L86 52 L74 36 L60 44 L46 36 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#14b8a6" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#14b8a6" />
          <path d="M53 72 L67 72" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'piccolo' && (
        <g>
          <path d="M20 118 L34 76 L86 76 L100 118 Z" fill="#f8fafc" stroke="#7e22ce" strokeWidth="2" />
          <ellipse cx="60" cy="34" rx="28" ry="16" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="60" cy="34" r="5" fill="#7e22ce" />
          <path d="M42 54 L55 56 L53 59 L44 58 Z" fill="#0f172a" />
          <path d="M78 54 L65 56 L67 59 L76 58 Z" fill="#0f172a" />
          <path d="M53 72 L67 72" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'kakashi' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#166534" />
          <path d="M32 52 L22 28 L42 22 L52 8 L64 18 L78 10 L86 24 L98 30 L88 52 L74 38 L46 38 Z" fill="#e2e8f0" />
          <path d="M36 34 L84 42 L82 48 L36 42 Z" fill="#1e293b" />
          <rect x="52" y="34" width="18" height="8" rx="1.5" fill="#cbd5e1" />
          <path d="M36 60 Q60 56 84 60 L82 84 L38 84 Z" fill="#1e293b" />
          <circle cx="49" cy="54" r="3" fill="#ef4444" />
          <circle cx="71" cy="54" r="3" fill="#ef4444" />
        </g>
      )}

      {id === 'minato' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#f8fafc" stroke="#f97316" strokeWidth="2" />
          <path d="M32 54 L20 32 L38 22 L48 8 L60 18 L72 8 L82 22 L100 32 L88 54 L76 38 L60 48 L44 38 Z" fill="#fde047" />
          <rect x="38" y="32" width="44" height="8" rx="1.5" fill="#1e293b" />
          <rect x="50" y="33" width="20" height="6" rx="1" fill="#cbd5e1" />
          <circle cx="49" cy="56" r="2.6" fill="#0284c7" />
          <circle cx="71" cy="56" r="2.6" fill="#0284c7" />
          <path d="M53 71 Q60 76 67 71" stroke="#7c2d12" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'yuta' && (
        <g>
          <path d="M28 116 L38 78 L82 78 L92 116 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
          <path d="M34 54 L32 28 Q60 14 88 28 L86 54 L76 38 L66 48 L56 38 L44 48 Z" fill="#0f172a" />
          <circle cx="49" cy="56" r="2.8" fill="#1e293b" />
          <circle cx="71" cy="56" r="2.8" fill="#1e293b" />
          <path d="M54 72 L66 72" stroke="#475569" strokeWidth="1.8" />
        </g>
      )}

      {id === 'megumi' && (
        <g>
          <path d="M28 116 L38 78 L82 78 L92 116 Z" fill="#111827" />
          <path d="M32 54 L18 32 L38 24 L48 6 L60 18 L72 6 L82 24 L102 32 L88 54 L74 36 L46 36 Z" fill="#0f172a" />
          <circle cx="49" cy="56" r="2.6" fill="#0284c7" />
          <circle cx="71" cy="56" r="2.6" fill="#0284c7" />
          <path d="M54 72 L66 72" stroke="#475569" strokeWidth="1.8" />
        </g>
      )}

      {id === 'saitama' && (
        <g>
          <path d="M24 118 L36 80 L84 80 L96 118 Z" fill="#eab308" />
          <path d="M20 110 L34 78 L46 82 L38 114 Z" fill="#f8fafc" />
          <path d="M100 110 L86 78 L74 82 L82 114 Z" fill="#f8fafc" />
          <ellipse cx="52" cy="40" rx="8" ry="4" fill="#ffffff" opacity="0.5" transform="rotate(-20 52 40)" />
          <circle cx="49" cy="56" r="2.6" fill="#090b10" />
          <circle cx="71" cy="56" r="2.6" fill="#090b10" />
          <path d="M54 72 L66 72" stroke="#7c2d12" strokeWidth="1.8" />
        </g>
      )}

      {id === 'allmight' && (
        <g>
          <path d="M22 118 L34 78 L86 78 L98 118 Z" fill="#1d4ed8" />
          <path d="M40 80 L60 114 L80 80 Z" fill="#dc2626" />
          <path d="M34 52 L34 26 L44 4 L56 26 L64 26 L76 4 L86 26 L86 52 L74 36 L46 36 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
          <ellipse cx="49" cy="55" rx="5" ry="3.5" fill="#090b10" />
          <circle cx="49" cy="55" r="1.4" fill="#38bdf8" />
          <ellipse cx="71" cy="55" rx="5" ry="3.5" fill="#090b10" />
          <circle cx="71" cy="55" r="1.4" fill="#38bdf8" />
          <path d="M46 68 Q60 78 74 68 Z" fill="#ffffff" stroke="#090b10" strokeWidth="1.5" />
        </g>
      )}

      {id === 'asta' && (
        <g>
          <path d="M26 118 L38 78 L82 78 L94 118 Z" fill="#090b10" stroke="#dc2626" strokeWidth="1.8" />
          <path d="M32 54 L22 32 L40 24 L50 10 L62 20 L74 10 L86 24 L98 32 L88 54 L76 38 L44 38 Z" fill="#cbd5e1" />
          <rect x="36" y="34" width="48" height="8" rx="1.5" fill="#090b10" />
          <circle cx="60" cy="38" r="2.6" fill="#dc2626" />
          <circle cx="49" cy="56" r="2.8" fill="#16a34a" />
          <circle cx="71" cy="56" r="2.8" fill="#ef4444" />
          <path d="M52 70 Q60 76 68 70" stroke="#7c2d12" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'rengoku' && (
        <g>
          <path d="M22 118 L36 78 L84 78 L98 118 Z" fill="#f8fafc" stroke="#f97316" strokeWidth="2.5" />
          <path d="M30 80 L24 44 L36 22 L52 10 L60 18 L68 10 L84 22 L96 44 L90 80 L78 44 L60 36 L42 44 Z" fill="#facc15" />
          <path d="M30 62 L36 80 L40 62 Z M80 62 L84 80 L90 62 Z" fill="#ef4444" />
          <circle cx="49" cy="55" r="3.4" fill="#ef4444" />
          <circle cx="49" cy="55" r="1.4" fill="#facc15" />
          <circle cx="71" cy="55" r="3.4" fill="#ef4444" />
          <circle cx="71" cy="55" r="1.4" fill="#facc15" />
          <path d="M51 70 Q60 76 69 70" stroke="#7c2d12" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'broly' && (
        <g>
          <path d="M22 118 L36 80 L84 80 L98 118 Z" fill="#7c3aed" />
          <path d="M28 54 L14 34 L34 24 L28 6 L52 18 L60 2 L68 18 L92 6 L86 24 L106 34 L92 54 L76 36 L60 44 L44 36 Z" fill="#4ade80" stroke="#15803d" strokeWidth="1.2" />
          <path d="M42 54 L55 56 L53 59 L43 58 Z" fill="#f8fafc" />
          <path d="M78 54 L65 56 L67 59 L77 58 Z" fill="#f8fafc" />
          <path d="M52 72 L68 72" stroke="#7c2d12" strokeWidth="2.2" />
        </g>
      )}

      {id === 'cell' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#15803d" />
          <path d="M34 46 L24 10 L50 28 L70 28 L96 10 L86 46 Z" fill="#090b10" />
          <ellipse cx="60" cy="40" rx="22" ry="8" fill="#14532d" />
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#f43f5e" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#f43f5e" />
          <path d="M52 71 Q60 75 68 70" stroke="#450a0a" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'kidbuu' && (
        <g>
          <path d="M24 118 L36 80 L84 80 L96 118 Z" fill="#f472b6" />
          <path d="M54 32 Q36 8 20 22 Q36 32 58 38 Z" fill="#f472b6" />
          <circle cx="49" cy="56" r="3.4" fill="#ef4444" />
          <circle cx="71" cy="56" r="3.4" fill="#ef4444" />
          <path d="M50 70 Q60 79 70 70" stroke="#9d174d" strokeWidth="2.2" fill="none" />
        </g>
      )}

      {id === 'gokublack' && (
        <g>
          <path d="M24 118 L36 80 L84 80 L96 118 Z" fill="#1e293b" />
          <path d="M30 54 L14 38 L34 30 L24 12 L48 20 L58 4 L68 20 L92 10 L84 28 L106 36 L90 54 L76 36 L44 36 Z" fill="#f472b6" stroke="#be185d" strokeWidth="1.2" />
          <circle cx="49" cy="56" r="2.8" fill="#9ca3af" />
          <circle cx="71" cy="56" r="2.8" fill="#9ca3af" />
          <path d="M52 72 Q60 76 68 70" stroke="#7c2d12" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'aizen' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#f8fafc" stroke="#7c3aed" strokeWidth="1.8" />
          <path d="M34 54 L34 26 Q60 16 86 26 L86 54 L76 34 L62 48 L56 34 L44 34 Z" fill="#451a03" />
          <path d="M43 54 L55 56 L53 59 L44 58 Z" fill="#7c3aed" />
          <path d="M77 54 L65 56 L67 59 L76 58 Z" fill="#7c3aed" />
          <path d="M52 71 Q60 75 68 70" stroke="#7c2d12" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {id === 'ulquiorra' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#090b10" stroke="#f8fafc" strokeWidth="1.6" />
          <path d="M32 56 L26 30 L44 18 L60 14 L76 18 L94 30 L88 56 L76 38 L44 38 Z" fill="#0f172a" />
          <path d="M34 38 L18 14 L46 28 Z" fill="#f8fafc" />
          <path d="M49 58 L49 70 M71 58 L71 70" stroke="#16a34a" strokeWidth="2.4" />
          <circle cx="49" cy="55" r="3" fill="#22c55e" />
          <circle cx="71" cy="55" r="3" fill="#22c55e" />
        </g>
      )}

      {id === 'kaido' && (
        <g>
          <path d="M20 118 L34 78 L86 78 L100 118 Z" fill="#581c87" />
          <path d="M36 40 L12 10 L46 28 Z" fill="#e2e8f0" />
          <path d="M84 40 L108 10 L74 28 Z" fill="#e2e8f0" />
          <path d="M28 84 L26 42 L44 22 L76 22 L94 42 L92 84 L80 46 L40 46 Z" fill="#0f172a" />
          <circle cx="49" cy="55" r="2.8" fill="#f59e0b" />
          <circle cx="71" cy="55" r="2.8" fill="#f59e0b" />
          <path d="M46 66 Q60 74 74 66" stroke="#0f172a" strokeWidth="3.5" fill="none" />
        </g>
      )}

      {id === 'blackbeard' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#090b10" stroke="#b91c1c" strokeWidth="2" />
          <path d="M28 40 L92 40 L80 20 L40 20 Z" fill="#090b10" />
          <path d="M42 64 L48 84 L60 88 L72 84 L78 64 Z" fill="#0f172a" />
          <circle cx="49" cy="55" r="2.6" fill="#090b10" />
          <circle cx="71" cy="55" r="2.6" fill="#090b10" />
          <path d="M50 70 Q60 77 70 70" stroke="#ffffff" strokeWidth="2" fill="none" />
        </g>
      )}

      {id === 'meruem' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#14532d" />
          <path d="M34 50 L32 24 L60 16 L88 24 L86 50 L74 36 L46 36 Z" fill="#1e1b4b" />
          <circle cx="49" cy="55" r="3" fill="#eab308" />
          <circle cx="71" cy="55" r="3" fill="#eab308" />
          <path d="M53 72 L67 72" stroke="#14532d" strokeWidth="2" />
        </g>
      )}

      {id === 'allforone' && (
        <g>
          <path d="M24 118 L36 78 L84 78 L96 118 Z" fill="#090b10" stroke="#dc2626" strokeWidth="1.6" />
          <circle cx="60" cy="54" r="25" fill="#18181b" stroke="#475569" strokeWidth="1.6" />
          <rect x="44" y="58" width="32" height="12" rx="3" fill="#27272a" stroke="#dc2626" strokeWidth="1.2" />
          <path d="M48 64 L72 64" stroke="#dc2626" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};
