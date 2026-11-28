import { FighterId } from './roster';

export type TauntPoseStyle =
  | 'beckon'
  | 'crossArms'
  | 'hatTip'
  | 'archBack'
  | 'bladeTap'
  | 'haloShrug'
  | 'clawRoar'
  | 'chestThump'
  | 'fingerSnap'
  | 'auraFlex';

export interface CharacterTauntProfile {
  lines: readonly [string, string];
  badge: string;
  pose: TauntPoseStyle;
  voicePitch: number;
  voiceRate: number;
}

export const CHARACTER_TAUNTS: Record<FighterId, CharacterTauntProfile> = {
  goku: {
    lines: [
      "Hey, you're pretty strong! Ready to go all out?",
      "Come on, show me your full power—this is getting fun!",
    ],
    badge: 'Saiyan Warmup',
    pose: 'beckon',
    voicePitch: 1.08,
    voiceRate: 1.08,
  },
  gojo: {
    lines: [
      "Don't worry, I'm the strongest. Take your best shot.",
      "You're really trying to hit Infinity? Cute.",
    ],
    badge: 'Limitless Shrug',
    pose: 'haloShrug',
    voicePitch: 1.04,
    voiceRate: 1.04,
  },
  yuji: {
    lines: [
      "Alright, let's see what you've got! I'm not backing down!",
      "My fists are heated up—next hit's gonna be a Black Flash!",
    ],
    badge: 'Knuckle Crack',
    pose: 'auraFlex',
    voicePitch: 1.12,
    voiceRate: 1.1,
  },
  zoro: {
    lines: [
      "If you're all talk, my blades won't even need to leave their sheaths.",
      "Scars on the back are a swordsman's shame. Come at me!",
    ],
    badge: 'Blade Check',
    pose: 'bladeTap',
    voicePitch: 0.78,
    voiceRate: 0.98,
  },
  naruto: {
    lines: [
      "I'm never gonna run away—believe it!",
      "Is that all? Watch out, I'm just getting warmed up!",
    ],
    badge: 'Shinobi Grin',
    pose: 'chestThump',
    voicePitch: 1.18,
    voiceRate: 1.12,
  },
  tanjiro: {
    lines: [
      "I can smell your opening! Stay focused and breathe!",
      "I will not yield—my resolve burns brighter than your blade!",
    ],
    badge: 'Sun Focus',
    pose: 'bladeTap',
    voicePitch: 1.1,
    voiceRate: 1.04,
  },
  jinwoo: {
    lines: [
      "You're already standing in my shadow. Care to continue?",
      "Don't kneel yet—I haven't even called my army.",
    ],
    badge: 'Monarch Gaze',
    pose: 'fingerSnap',
    voicePitch: 0.82,
    voiceRate: 0.96,
  },
  jotaro: {
    lines: [
      "Yare yare daze… You really want to test Star Platinum?",
      "Good grief. Let's finish this before I lose my patience.",
    ],
    badge: 'Cap Tip',
    pose: 'hatTip',
    voicePitch: 0.72,
    voiceRate: 0.95,
  },
  giorno: {
    lines: [
      "I, Giorno Giovanna, have a dream—and you're standing in its way.",
      "Your attacks are meaningless against Gold Experience.",
    ],
    badge: 'Golden Resolve',
    pose: 'archBack',
    voicePitch: 1.0,
    voiceRate: 1.0,
  },
  levi: {
    lines: [
      "Tch. You're sloppy. Clean up that stance before you blink.",
      "Keep talking and I'll slice you down before you hit the ground.",
    ],
    badge: 'Cold Glare',
    pose: 'bladeTap',
    voicePitch: 0.84,
    voiceRate: 1.02,
  },
  edward: {
    lines: [
      "Who are you calling pint-sized?! Come over here and say that!",
      "Science and alchemy beat brute force every single time!",
    ],
    badge: 'Alchemy Clap',
    pose: 'fingerSnap',
    voicePitch: 1.15,
    voiceRate: 1.12,
  },
  luffy: {
    lines: [
      "Shishishi! That tickled! Hit me harder!",
      "I'm gonna be King of the Pirates—you can't stop me!",
    ],
    badge: 'Gear Laugh',
    pose: 'chestThump',
    voicePitch: 1.24,
    voiceRate: 1.14,
  },
  killua: {
    lines: [
      "Too slow. I could've taken your heart twice already.",
      "Want to race lightning? Let's see if your eyes can keep up!",
    ],
    badge: 'Spark Flick',
    pose: 'haloShrug',
    voicePitch: 1.22,
    voiceRate: 1.12,
  },
  deku: {
    lines: [
      "I've already analyzed your pattern! Plus Ultra!",
      "One For All won't let me lose to anyone here!",
    ],
    badge: 'Full Cowling',
    pose: 'auraFlex',
    voicePitch: 1.14,
    voiceRate: 1.08,
  },
  rimuru: {
    lines: [
      "Raphael already simulated a hundred ways to counter that move.",
      "I'm not a bad slime, slurp—so don't make me use Beelzebuth!",
    ],
    badge: 'Demon Lord Slime',
    pose: 'haloShrug',
    voicePitch: 1.2,
    voiceRate: 1.06,
  },
  ichigo: {
    lines: [
      "Is that all you've got? My Bankai won't even break a sweat.",
      "Stand back if you don't want to get cut by Getsuga Tenshou!",
    ],
    badge: 'Zangetsu Ready',
    pose: 'bladeTap',
    voicePitch: 0.92,
    voiceRate: 1.04,
  },
  madara: {
    lines: [
      "What adult goes full force when fighting mere children?",
      "Tell me—do you want these clones to use Susanoo or not?",
    ],
    badge: 'Uchiha Pride',
    pose: 'crossArms',
    voicePitch: 0.74,
    voiceRate: 0.96,
  },
  itachi: {
    lines: [
      "You are weak… because you lack focus.",
      "Look into my eyes. You're already inside my genjutsu.",
    ],
    badge: 'Crow Glance',
    pose: 'crossArms',
    voicePitch: 0.85,
    voiceRate: 0.94,
  },
  shisui: {
    lines: [
      "You're swinging at afterimages. Try looking behind you.",
      "Speed isn't everything—perception decides the duel.",
    ],
    badge: 'Mirage Beckon',
    pose: 'beckon',
    voicePitch: 0.96,
    voiceRate: 1.05,
  },
  obito: {
    lines: [
      "Your attacks pass right through me. Nothing in this world can touch Kamui.",
      "This reality is an illusion—watch it spiral into nothingness.",
    ],
    badge: 'Kamui Vortex',
    pose: 'fingerSnap',
    voicePitch: 0.8,
    voiceRate: 0.96,
  },
  sasuke: {
    lines: [
      "You're too slow. My Sharingan read that strike before you moved.",
      "Save your breath—let's see if you can survive Chidori.",
    ],
    badge: 'Sharingan Glare',
    pose: 'bladeTap',
    voicePitch: 0.86,
    voiceRate: 0.98,
  },
  anos: {
    lines: [
      "Did you really think blocking that would keep you safe from Venuzdonoa?",
      "Before the Demon King of Tyranny, reason itself ceases to exist.",
    ],
    badge: 'Demon King Smirk',
    pose: 'fingerSnap',
    voicePitch: 0.72,
    voiceRate: 0.95,
  },
  muzan: {
    lines: [
      "How repulsive. A mortal daring to bare fangs at perfection.",
      "Kneel before the Demon King and beg for mercy.",
    ],
    badge: 'Fedora Adjust',
    pose: 'hatTip',
    voicePitch: 0.8,
    voiceRate: 0.96,
  },
  sukuna: {
    lines: [
      "Know your place, fool. You bore me.",
      "Stand proud, I suppose—now survive my slashes!",
    ],
    badge: 'King Smirk',
    pose: 'crossArms',
    voicePitch: 0.7,
    voiceRate: 0.95,
  },
  frieza: {
    lines: [
      "Ohohoho! How delightfully pathetic!",
      "I'll only need one finger to erase a worm like you.",
    ],
    badge: 'Emperor Laugh',
    pose: 'fingerSnap',
    voicePitch: 1.18,
    voiceRate: 1.02,
  },
  beru: {
    lines: [
      "KIEEEH! Weak prey dares challenge the Ant King?!",
      "Your scent reeks of fear—kneel before the Shadow Vanguard!",
    ],
    badge: 'Predator Screech',
    pose: 'clawRoar',
    voicePitch: 0.68,
    voiceRate: 1.15,
  },
  dio: {
    lines: [
      "Oh? You're approaching me instead of running away?",
      "WRYYY! How many seconds can you last inside my stopped time?",
    ],
    badge: 'WRYYY Pose',
    pose: 'archBack',
    voicePitch: 0.76,
    voiceRate: 1.02,
  },
  kira: {
    lines: [
      "I only wish to live a quiet life—so kindly disappear.",
      "Killer Queen has already touched your guard.",
    ],
    badge: 'Detonator Click',
    pose: 'fingerSnap',
    voicePitch: 0.88,
    voiceRate: 0.96,
  },
  eren: {
    lines: [
      "If you don't fight, you can't win! Keep moving forward!",
      "I won't stop until every obstacle in my path is crushed!",
    ],
    badge: 'Titan Roar',
    pose: 'clawRoar',
    voicePitch: 0.86,
    voiceRate: 1.06,
  },
  light: {
    lines: [
      "Everything is proceeding exactly as I planned.",
      "Just wait… one stroke of my pen and this duel is over.",
    ],
    badge: 'Kira Smirk',
    pose: 'fingerSnap',
    voicePitch: 0.98,
    voiceRate: 1.0,
  },
  bradley: {
    lines: [
      "My Ultimate Eye reads every breath before you move.",
      "Is that the sharpest strike you can muster? Disappointing.",
    ],
    badge: 'Saber Flourish',
    pose: 'bladeTap',
    voicePitch: 0.74,
    voiceRate: 0.96,
  },
  hisoka: {
    lines: [
      "Ooh, what delicious potential! Don't break too fast, okay?",
      "Bungee Gum has the properties of both rubber and gum!",
    ],
    badge: 'Card Trick',
    pose: 'archBack',
    voicePitch: 1.16,
    voiceRate: 1.02,
  },
  shigaraki: {
    lines: [
      "Everything you guard will crumble to dust at one touch.",
      "You heroes are all the same—watch me decay your whole stage!",
    ],
    badge: 'Decay Grin',
    pose: 'clawRoar',
    voicePitch: 0.88,
    voiceRate: 1.04,
  },
  vegeta: {
    lines: [
      "Hmph! Do you honestly think a low-class warrior can match Saiyan Royalty?",
      "Come at me at full strength—Final Flash won't leave a trace!",
    ],
    badge: 'Saiyan Pride',
    pose: 'crossArms',
    voicePitch: 0.82,
    voiceRate: 1.05,
  },
  whis: {
    lines: [
      "Oho~ Your guard still leaves quite a few openings, doesn't it?",
      "Take your time—I haven't even warmed up my staff yet.",
    ],
    badge: 'Angel Poise',
    pose: 'haloShrug',
    voicePitch: 1.12,
    voiceRate: 0.98,
  },
  beerus: {
    lines: [
      "Yawn… Don't bore a God of Destruction, or it's Hakai on the spot.",
      "If you can't entertain me, I'll erase this whole arena right now!",
    ],
    badge: 'Destroyer Yawn',
    pose: 'fingerSnap',
    voicePitch: 0.86,
    voiceRate: 0.98,
  },
  zeno: {
    lines: [
      "Ooh, ooh! That looks super fun—let's keep fighting!",
      "Don't make me upset, or I'll go poof and erase the whole stage!",
    ],
    badge: 'Omni-King Cheer',
    pose: 'beckon',
    voicePitch: 1.38,
    voiceRate: 1.12,
  },
  jiraiya: {
    lines: [
      "The Gallant Jiraiya of Mount Myoboku never backs down—watch this Sage style!",
      "Go ahead and attack! My Toad Flame and Rasengan are already waiting!",
    ],
    badge: 'Toad Sage',
    pose: 'chestThump',
    voicePitch: 0.86,
    voiceRate: 1.0,
  },
  pain: {
    lines: [
      "Know pain, contemplate pain, accept pain. Now feel Almighty Push!",
      "Before the Rinnegan of the Six Paths, your guard means nothing.",
    ],
    badge: 'Six Paths',
    pose: 'haloShrug',
    voicePitch: 0.78,
    voiceRate: 0.94,
  },
  gohan: {
    lines: [
      "Is that all you've got? Let me show you my Beast form!",
      "I won't hold back anymore—feel this Special Beam Cannon!",
    ],
    badge: 'Beast Power',
    pose: 'auraFlex',
    voicePitch: 0.94,
    voiceRate: 1.05,
  },
  trunks: {
    lines: [
      "I came from a ruined future to stop threats like you right here!",
      "This sword carries everyone's hope—don't underestimate me!",
    ],
    badge: 'Time Patroller',
    pose: 'bladeTap',
    voicePitch: 0.96,
    voiceRate: 1.04,
  },
  piccolo: {
    lines: [
      "Don't mistake patience for weakness. Watch my Orange Namekian power!",
      "You've got sloppy openings—let's fix that right now.",
    ],
    badge: 'Namekian Pride',
    pose: 'crossArms',
    voicePitch: 0.76,
    voiceRate: 0.96,
  },
  kakashi: {
    lines: [
      "Sorry I'm late—looks like I already copied all your moves anyway.",
      "Careful now. One blink and Kamui Raikiri ends this.",
    ],
    badge: 'Copy Ninja',
    pose: 'fingerSnap',
    voicePitch: 0.88,
    voiceRate: 0.98,
  },
  minato: {
    lines: [
      "You've already been marked by my Flying Raijin seal.",
      "Blink once, and the Yellow Flash will already be behind you.",
    ],
    badge: 'Yellow Flash',
    pose: 'beckon',
    voicePitch: 1.0,
    voiceRate: 1.06,
  },
  yuta: {
    lines: [
      "Don't underestimate Rika and me—we're fighting at full strength!",
      "Come at us. We'll protect everyone no matter what it takes.",
    ],
    badge: 'Pure Curse',
    pose: 'bladeTap',
    voicePitch: 1.02,
    voiceRate: 1.02,
  },
  megumi: {
    lines: [
      "With this shadow treasure, I'm not losing a single step to you.",
      "Come out, Shikigami—let's see if you survive Chimera Shadow Garden.",
    ],
    badge: 'Ten Shadows',
    pose: 'fingerSnap',
    voicePitch: 0.9,
    voiceRate: 1.0,
  },
  saitama: {
    lines: [
      "Huh? Wait, was that your best move? I almost missed the sale for this.",
      "Okay, let's wrap this up fast—I'm just a hero for fun.",
    ],
    badge: 'One Punch',
    pose: 'haloShrug',
    voicePitch: 0.96,
    voiceRate: 1.02,
  },
  allmight: {
    lines: [
      "Fear not! Why? Because I am here—at full Plus Ultra power!",
      "Stand tall and test your limits against the Symbol of Peace!",
    ],
    badge: 'Plus Ultra',
    pose: 'chestThump',
    voicePitch: 0.78,
    voiceRate: 1.02,
  },
  asta: {
    lines: [
      "My magic is never giving up! Your attacks won't work on Anti-Magic!",
      "No matter how strong you are, I'll cut right through with Black Divider!",
    ],
    badge: 'Anti-Magic',
    pose: 'bladeTap',
    voicePitch: 1.06,
    voiceRate: 1.12,
  },
  rengoku: {
    lines: [
      "Set your heart ablaze! Let our spirits clash with everything we have!",
      "Tasty! Wait—let's focus on this glorious battle first!",
    ],
    badge: 'Flame Hashira',
    pose: 'chestThump',
    voicePitch: 0.94,
    voiceRate: 1.06,
  },
  broly: {
    lines: [
      "GRAAAHH! My power is overflowing—try to survive this!",
      "Nothing can cage this fury—watch everything shatter!",
    ],
    badge: 'Legendary Fury',
    pose: 'clawRoar',
    voicePitch: 0.7,
    voiceRate: 0.96,
  },
  cell: {
    lines: [
      "Look closely at perfection itself—nothing less deserves to survive.",
      "Go ahead, power up all you want. It only makes crushing you sweeter.",
    ],
    badge: 'Perfect Form',
    pose: 'crossArms',
    voicePitch: 0.84,
    voiceRate: 0.98,
  },
  kidbuu: {
    lines: [
      "Gahahaha! Boom-boom time! Bye-bye planet!",
      "Heehee! Try hitting me—you're way too slow!",
    ],
    badge: 'Majin Chaos',
    pose: 'beckon',
    voicePitch: 1.32,
    voiceRate: 1.14,
  },
  gokublack: {
    lines: [
      "Behold the divine radiance of Super Saiyan Rosé!",
      "Mortals dare raise their fists to a god? How utterly foolish.",
    ],
    badge: 'Divine Rosé',
    pose: 'bladeTap',
    voicePitch: 0.88,
    voiceRate: 0.98,
  },
  aizen: {
    lines: [
      "Since when were you under the impression that I wasn't using Kyoka Suigetsu?",
      "Admiration is the furthest state from understanding—now kneel.",
    ],
    badge: 'Hogyoku',
    pose: 'haloShrug',
    voicePitch: 0.8,
    voiceRate: 0.94,
  },
  ulquiorra: {
    lines: [
      "Everything you cherish is meaningless. Look at true despair.",
      "Do not flinch. Cero Oscuras erases resistance in an instant.",
    ],
    badge: 'Segunda Etapa',
    pose: 'crossArms',
    voicePitch: 0.84,
    voiceRate: 0.92,
  },
  kaido: {
    lines: [
      "Worororo! Is that punch supposed to tickle the King of the Beasts?",
      "Show me a fight worth remembering before I smash you with Thunder Bagua!",
    ],
    badge: 'Beast Emperor',
    pose: 'chestThump',
    voicePitch: 0.68,
    voiceRate: 0.94,
  },
  blackbeard: {
    lines: [
      "Zehahaha! Darkness swallows every power—and quakes shatter the rest!",
      "Dreams never die, and neither does my ambition!",
    ],
    badge: 'Yami Emperor',
    pose: 'clawRoar',
    voicePitch: 0.72,
    voiceRate: 0.96,
  },
  meruem: {
    lines: [
      "Do you truly believe a mere insect can touch the Chimera Ant King?",
      "Every strike you throw only sharpens my victory.",
    ],
    badge: 'Ant King',
    pose: 'crossArms',
    voicePitch: 0.86,
    voiceRate: 0.98,
  },
  allforone: {
    lines: [
      "All of your power, every technique… soon it will all belong to me.",
      "Struggle all you like—the Demon Lord of Quirks never falls.",
    ],
    badge: 'Demon Lord',
    pose: 'fingerSnap',
    voicePitch: 0.72,
    voiceRate: 0.92,
  },
};

export function getCharacterTaunt(id: FighterId): CharacterTauntProfile {
  return CHARACTER_TAUNTS[id];
}
