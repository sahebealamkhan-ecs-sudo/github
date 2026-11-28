import { FighterId, FighterProfile } from './roster';

export type SpecialCinematicStyle =
  | 'beam_wave'
  | 'domain_void'
  | 'slash_storm'
  | 'shadow_surge'
  | 'susanoo_cleave'
  | 'kamui_vortex'
  | 'time_stop'
  | 'black_crescent'
  | 'venuzdonoa'
  | 'beelzebuth'
  | 'giant_fist'
  | 'lightning_blitz'
  | 'supernova_orb';

export interface SpecialCinematicMeta {
  style: SpecialCinematicStyle;
  badge: string;
  incantation: string;
  accentHex: string;
  secondaryHex: string;
}

export const CHARACTER_SPECIAL_CINEMATICS: Record<FighterId, SpecialCinematicMeta> = {
  goku: {
    style: 'beam_wave',
    badge: 'Super Saiyan Finisher',
    incantation: 'Ka... me... ha... me... HAAA!',
    accentHex: '#facc15',
    secondaryHex: '#38bdf8',
  },
  gojo: {
    style: 'domain_void',
    badge: 'Limitless Technique',
    incantation: 'Nine Ropes, Polarized Light — Hollow Purple!',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
  },
  yuji: {
    style: 'lightning_blitz',
    badge: 'Cursed Divergent Impact',
    incantation: 'Every ounce of cursed energy — BLACK FLASH!',
    accentHex: '#f43f5e',
    secondaryHex: '#fbbf24',
  },
  zoro: {
    style: 'slash_storm',
    badge: 'Nine-Sword Secret Art',
    incantation: 'Ichibugin — Santoryu Ogi: Ashura!',
    accentHex: '#22c55e',
    secondaryHex: '#bbf7d0',
  },
  naruto: {
    style: 'supernova_orb',
    badge: 'Kurama Sage Art',
    incantation: 'Sage Art: Super Tailed Beast Rasenshuriken!',
    accentHex: '#f97316',
    secondaryHex: '#fde047',
  },
  tanjiro: {
    style: 'slash_storm',
    badge: 'Sun Breathing 13th Form',
    incantation: 'Set your heart ablaze — Hinokami Kagura!',
    accentHex: '#fb7185',
    secondaryHex: '#facc15',
  },
  jinwoo: {
    style: 'shadow_surge',
    badge: 'Shadow Monarch Decree',
    incantation: 'ARISE! March, my Shadow Legion!',
    accentHex: '#a855f7',
    secondaryHex: '#38bdf8',
  },
  madara: {
    style: 'susanoo_cleave',
    badge: 'Final Boss · Eternal Rinnegan Art',
    incantation: 'Witness the devastation of Perfect Susanoo!',
    accentHex: '#6366f1',
    secondaryHex: '#ef4444',
  },
  itachi: {
    style: 'susanoo_cleave',
    badge: 'Totsuka & Yata Art',
    incantation: 'Burn inside the Tsukuyomi Crimson Susanoo!',
    accentHex: '#ef4444',
    secondaryHex: '#fb923c',
  },
  shisui: {
    style: 'susanoo_cleave',
    badge: 'Kotoamatsukami Art',
    incantation: 'None outruns the Emerald Susanoo!',
    accentHex: '#10b981',
    secondaryHex: '#a7f3d0',
  },
  obito: {
    style: 'kamui_vortex',
    badge: 'Space-Time Dojutsu',
    incantation: 'Be torn apart into the Kamui Dimension!',
    accentHex: '#f97316',
    secondaryHex: '#9333ea',
  },
  muzan: {
    style: 'slash_storm',
    badge: 'Demon King Blood Art',
    incantation: 'Shred every cell — Biokinesis Blood Storm!',
    accentHex: '#dc2626',
    secondaryHex: '#fda4af',
  },
  sukuna: {
    style: 'slash_storm',
    badge: 'Domain Expansion',
    incantation: 'Domain Expansion — Malevolent Shrine!',
    accentHex: '#e11d48',
    secondaryHex: '#f97316',
  },
  frieza: {
    style: 'supernova_orb',
    badge: 'Emperor Annihilation',
    incantation: 'Vanish along with this dust speck — Supernova!',
    accentHex: '#c026d3',
    secondaryHex: '#facc15',
  },
  beru: {
    style: 'shadow_surge',
    badge: 'Marshal Ant Fury',
    incantation: 'KIEEEEEK! Devour everything in shadow!',
    accentHex: '#8b5cf6',
    secondaryHex: '#2dd4bf',
  },
  jotaro: {
    style: 'time_stop',
    badge: 'Star Platinum: The World',
    incantation: 'ORA ORA ORA ORA — Time has stopped!',
    accentHex: '#818cf8',
    secondaryHex: '#fde047',
  },
  giorno: {
    style: 'time_stop',
    badge: 'Requiem Zero',
    incantation: 'Kore ga Requiem da — Return to Zero!',
    accentHex: '#facc15',
    secondaryHex: '#f472b6',
  },
  dio: {
    style: 'time_stop',
    badge: 'Supreme Stand Power',
    incantation: 'ZA WARUDO! One second has passed — MUDA!',
    accentHex: '#eab308',
    secondaryHex: '#22c55e',
  },
  kira: {
    style: 'time_stop',
    badge: 'Third Bomb Detonation',
    incantation: 'Killer Queen has entered your eye — Bites the Dust!',
    accentHex: '#ec4899',
    secondaryHex: '#fde047',
  },
  levi: {
    style: 'slash_storm',
    badge: 'Humanity’s Strongest',
    incantation: 'No hesitation — Ackerman Twin-Blade Cyclone!',
    accentHex: '#38bdf8',
    secondaryHex: '#e2e8f0',
  },
  edward: {
    style: 'beam_wave',
    badge: 'Truth Gate Alchemy',
    incantation: 'Equivalent exchange — Fullmetal Transmutation!',
    accentHex: '#f59e0b',
    secondaryHex: '#ef4444',
  },
  luffy: {
    style: 'giant_fist',
    badge: 'Gear 5 Awakening',
    incantation: 'Drums of Liberation — Gomu Gomu no Bajrang Gun!',
    accentHex: '#f8fafc',
    secondaryHex: '#facc15',
  },
  killua: {
    style: 'lightning_blitz',
    badge: 'Transmuter Awakening',
    incantation: 'Kanmuru — Godspeed Thunder Whirlwind!',
    accentHex: '#38bdf8',
    secondaryHex: '#e0f2fe',
  },
  deku: {
    style: 'giant_fist',
    badge: 'One For All 100%',
    incantation: 'Go beyond! United States of Smash!',
    accentHex: '#22c55e',
    secondaryHex: '#fde047',
  },
  eren: {
    style: 'giant_fist',
    badge: 'Founding Titan Roar',
    incantation: 'Keep moving forward — Rumbling Titan Roar!',
    accentHex: '#ef4444',
    secondaryHex: '#fb923c',
  },
  light: {
    style: 'supernova_orb',
    badge: 'Kira’s Absolute Verdict',
    incantation: 'I write your fate — Shinigami Judgment!',
    accentHex: '#dc2626',
    secondaryHex: '#cbd5e1',
  },
  bradley: {
    style: 'slash_storm',
    badge: 'Homunculus Wrath',
    incantation: 'The Ultimate Eye sees every opening!',
    accentHex: '#e11d48',
    secondaryHex: '#94a3b8',
  },
  hisoka: {
    style: 'slash_storm',
    badge: 'Phantom Magician Finale',
    incantation: 'Time for the climax — Deadly Card Storm!',
    accentHex: '#ec4899',
    secondaryHex: '#a855f7',
  },
  shigaraki: {
    style: 'supernova_orb',
    badge: 'Awakened Quirk Surge',
    incantation: 'Crumble to ash — All For One Decay!',
    accentHex: '#6366f1',
    secondaryHex: '#f43f5e',
  },
  rimuru: {
    style: 'beelzebuth',
    badge: 'Ultimate Skill Awakening',
    incantation: 'Devour all creation — Gluttonous King Beelzebuth!',
    accentHex: '#38bdf8',
    secondaryHex: '#eab308',
  },
  ichigo: {
    style: 'black_crescent',
    badge: 'Final Getsuga Form',
    incantation: 'Become Getsuga itself — Final Getsuga Mugetsu!',
    accentHex: '#ef4444',
    secondaryHex: '#f97316',
  },
  sasuke: {
    style: 'susanoo_cleave',
    badge: 'Rinnegan Pinnacle',
    incantation: 'Piercing the heavens — Susanoo: Indra’s Arrow!',
    accentHex: '#818cf8',
    secondaryHex: '#c084fc',
  },
  anos: {
    style: 'venuzdonoa',
    badge: 'Abolisher of Reason',
    incantation: 'Reason itself bows before Venuzdonoa!',
    accentHex: '#dc2626',
    secondaryHex: '#a855f7',
  },
  vegeta: {
    style: 'beam_wave',
    badge: 'Super Saiyan 1 Pride',
    incantation: 'Witness the power of a Super Saiyan — FINAL FLASH!',
    accentHex: '#facc15',
    secondaryHex: '#fef08a',
  },
  whis: {
    style: 'domain_void',
    badge: 'Angel Attendant Technique',
    incantation: 'Allow me to turn back the clock — Symphony of Creation!',
    accentHex: '#38bdf8',
    secondaryHex: '#e0f2fe',
  },
  beerus: {
    style: 'supernova_orb',
    badge: 'God of Destruction Decree',
    incantation: 'Before creation comes destruction — HAKAI!',
    accentHex: '#a855f7',
    secondaryHex: '#f97316',
  },
  zeno: {
    style: 'supernova_orb',
    badge: 'Omni-King Absolute Verdict',
    incantation: 'Bye-bye! Everything vanishes now — ERASE!',
    accentHex: '#fde047',
    secondaryHex: '#6366f1',
  },
  jiraiya: {
    style: 'supernova_orb',
    badge: 'Mount Myoboku Hermit',
    incantation: 'Witness the Toad Sage’s resolve — Sage Art: Massive Rasengan!',
    accentHex: '#f97316',
    secondaryHex: '#38bdf8',
  },
  pain: {
    style: 'supernova_orb',
    badge: 'Six Paths Rinnegan',
    incantation: 'This world shall know pain — Chibaku Tensei: Planetary Devastation!',
    accentHex: '#a855f7',
    secondaryHex: '#ef4444',
  },
  gohan: {
    style: 'beam_wave',
    badge: 'Beast Unleashed',
    incantation: 'Pierce through everything — Beast Special Beam Cannon!',
    accentHex: '#c084fc',
    secondaryHex: '#f43f5e',
  },
  trunks: {
    style: 'slash_storm',
    badge: 'Hope of Humanity',
    incantation: 'With everyone’s hope inside this blade — SWORD OF HOPE!',
    accentHex: '#38bdf8',
    secondaryHex: '#fde047',
  },
  piccolo: {
    style: 'beam_wave',
    badge: 'Awakened Namekian',
    incantation: 'Witness the Orange Namekian’s wrath — Light Grenade!',
    accentHex: '#f97316',
    secondaryHex: '#fef08a',
  },
  kakashi: {
    style: 'kamui_vortex',
    badge: 'Double Mangekyo Copy Ninja',
    incantation: 'Space-time and lightning converge — Kamui Raikiri!',
    accentHex: '#38bdf8',
    secondaryHex: '#6366f1',
  },
  minato: {
    style: 'lightning_blitz',
    badge: 'Yellow Flash of the Leaf',
    incantation: 'Faster than lightning itself — Flying Raijin Rasengan!',
    accentHex: '#facc15',
    secondaryHex: '#fef08a',
  },
  yuta: {
    style: 'beam_wave',
    badge: 'Queen of Curses · Rika',
    incantation: 'This is pure love — UNLEASH EVERYTHING, RIKA!',
    accentHex: '#ec4899',
    secondaryHex: '#a855f7',
  },
  megumi: {
    style: 'shadow_surge',
    badge: 'Incomplete Domain',
    incantation: 'Domain Expansion — Chimera Shadow Garden!',
    accentHex: '#4f46e5',
    secondaryHex: '#38bdf8',
  },
  saitama: {
    style: 'giant_fist',
    badge: 'Serious Series',
    incantation: 'Killer Move: Serious Series — SERIOUS PUNCH!',
    accentHex: '#fde047',
    secondaryHex: '#ef4444',
  },
  allmight: {
    style: 'giant_fist',
    badge: 'Symbol of Peace',
    incantation: 'Go beyond, Plus Ultra — UNITED STATES OF SMASH!',
    accentHex: '#38bdf8',
    secondaryHex: '#facc15',
  },
  asta: {
    style: 'black_crescent',
    badge: 'Anti-Magic Devil Union',
    incantation: 'My magic is never giving up — BLACK DIVIDER!',
    accentHex: '#ef4444',
    secondaryHex: '#18181b',
  },
  rengoku: {
    style: 'slash_storm',
    badge: 'Flame Breathing Ninth Form',
    incantation: 'Set your heart ablaze — Esoteric Art: RENGOKU!',
    accentHex: '#f97316',
    secondaryHex: '#fde047',
  },
  broly: {
    style: 'beam_wave',
    badge: 'Legendary Super Saiyan',
    incantation: 'Uncontainable primal fury — GIGANTIC ROAR!',
    accentHex: '#22c55e',
    secondaryHex: '#bbf7d0',
  },
  cell: {
    style: 'beam_wave',
    badge: 'Bio-Android Perfection',
    incantation: 'Watch this planet crumble — SOLAR KAMEHAMEHA!',
    accentHex: '#eab308',
    secondaryHex: '#22c55e',
  },
  kidbuu: {
    style: 'supernova_orb',
    badge: 'Pure Majin Chaos',
    incantation: 'Gahahaha! Vanish with this world — PLANET BURST!',
    accentHex: '#f43f5e',
    secondaryHex: '#fbcfe8',
  },
  gokublack: {
    style: 'slash_storm',
    badge: 'Zero Mortals Plan',
    incantation: 'Taste divine wrath — Super Saiyan Rosé: Divine Lasso!',
    accentHex: '#ec4899',
    secondaryHex: '#fbcfe8',
  },
  aizen: {
    style: 'domain_void',
    badge: 'Hogyoku Transcendence',
    incantation: 'Shatter, Kyoka Suigetsu — Hado 99: Goryutenmetsu!',
    accentHex: '#a855f7',
    secondaryHex: '#e9d5ff',
  },
  ulquiorra: {
    style: 'black_crescent',
    badge: 'Segunda Etapa',
    incantation: 'Despair before emptiness — Lanza del Relampago!',
    accentHex: '#10b981',
    secondaryHex: '#86efac',
  },
  kaido: {
    style: 'supernova_orb',
    badge: 'Emperor of the Sea',
    incantation: 'Feel the King of the Beasts — Thunder Bagua Flame Dragon!',
    accentHex: '#a855f7',
    secondaryHex: '#f97316',
  },
  blackbeard: {
    style: 'domain_void',
    badge: 'Darkness & Quake Emperor',
    incantation: 'Zehahaha! Everything sinks into darkness and quake!',
    accentHex: '#7c3aed',
    secondaryHex: '#e2e8f0',
  },
  meruem: {
    style: 'beam_wave',
    badge: 'Apex Chimera King',
    incantation: 'Witness evolution’s zenith — King’s Rage Blast!',
    accentHex: '#a855f7',
    secondaryHex: '#fef08a',
  },
  allforone: {
    style: 'supernova_orb',
    badge: 'Demon Lord of Quirks',
    incantation: 'Every stolen Quirk erupts at once — Omni-Factor Unleash!',
    accentHex: '#ef4444',
    secondaryHex: '#fca5a5',
  },
};

export function getSpecialCinematicMeta(fighter: FighterProfile): SpecialCinematicMeta {
  return CHARACTER_SPECIAL_CINEMATICS[fighter.id];
}
