import { FighterId } from './roster';

export interface VictoryDialogueBeat {
  tag: string;
  line: string;
}

export interface CharacterVictoryProfile {
  poseTitle: string;
  victoryTheme: string;
  dialogueSequence: readonly [VictoryDialogueBeat, VictoryDialogueBeat, VictoryDialogueBeat];
}

export const CHARACTER_VICTORY_PROFILES: Record<FighterId, CharacterVictoryProfile> = {
  goku: {
    poseTitle: 'Super Saiyan Ascension',
    victoryTheme: 'Saiyan Spirit Unleashed',
    dialogueSequence: [
      {
        tag: 'Victory Cry',
        line: 'Whoa, my muscles are still buzzing—what an awesome fight!',
      },
      {
        tag: 'Martial Respect',
        line: 'You pushed me to burn brighter than ever out there.',
      },
      {
        tag: 'Next Challenge',
        line: 'Train even harder and let’s go beyond our limits again!',
      },
    ],
  },
  gojo: {
    poseTitle: 'Limitless Infinity',
    victoryTheme: 'The Honored One',
    dialogueSequence: [
      {
        tag: 'Effortless Finish',
        line: 'And there you have it. Not a single scratch got past Infinity.',
      },
      {
        tag: 'Limitless Verdict',
        line: 'Throughout Heaven and Earth, I alone am the honored one.',
      },
      {
        tag: 'Parting Smirk',
        line: 'Try bringing a stronger domain next time—maybe I’ll take off the blindfold.',
      },
    ],
  },
  yuji: {
    poseTitle: 'Black Flash Surge',
    victoryTheme: 'Sparks of Resolve',
    dialogueSequence: [
      {
        tag: 'Adrenaline Rush',
        line: 'Phew… that Black Flash connected right on the beat!',
      },
      {
        tag: 'Oath Kept',
        line: 'No matter how dark the fight gets, I’ll keep swinging until the very end.',
      },
      {
        tag: 'Fighter Spirit',
        line: 'Everyone’s counting on me—I won’t let myself fall here!',
      },
    ],
  },
  zoro: {
    poseTitle: 'Santoryu Dragon Twister',
    victoryTheme: 'Three-Blade Oath',
    dialogueSequence: [
      {
        tag: 'Sheathing Steel',
        line: 'Nothing happened. Three swords were more than enough.',
      },
      {
        tag: 'Swordsman Creed',
        line: 'If you hesitate for a single breath, steel decides the outcome.',
      },
      {
        tag: 'Horizon Vow',
        line: 'Keep sharpening your edge—until I claim the title of greatest swordsman.',
      },
    ],
  },
  naruto: {
    poseTitle: 'Kurama Rasengan',
    victoryTheme: 'Will of Fire',
    dialogueSequence: [
      {
        tag: 'Shinobi Triumph',
        line: 'Alright! That Kurama Rasengan settled it—believe it!',
      },
      {
        tag: 'Ninja Way',
        line: 'I never go back on my word, and I never leave a fight unfinished.',
      },
      {
        tag: 'Hokage Promise',
        line: 'Get stronger and meet me at the top—next round’s on you!',
      },
    ],
  },
  tanjiro: {
    poseTitle: 'Hinokami Kagura',
    victoryTheme: 'Dawn of the Sun',
    dialogueSequence: [
      {
        tag: 'Sun Breathing',
        line: 'I caught the opening thread… and the Dance of the Sun God carried through.',
      },
      {
        tag: 'Unbroken Heart',
        line: 'Set your heart ablaze—that warmth will never let darkness win.',
      },
      {
        tag: 'Quiet Respect',
        line: 'Rest easy now. Every clash brings us closer to dawn.',
      },
    ],
  },
  jinwoo: {
    poseTitle: 'Arise: Shadow Monarch',
    victoryTheme: 'Sovereign of Shadows',
    dialogueSequence: [
      {
        tag: 'Battle Over',
        line: 'The gap between us was decided before you even stepped forward.',
      },
      {
        tag: 'Monarch Command',
        line: 'Arise. Your shadow now kneels beneath my banner.',
      },
      {
        tag: 'Silent March',
        line: 'No army stands against the Shadow Monarch alone.',
      },
    ],
  },
  jotaro: {
    poseTitle: 'Star Platinum: Ora Ora',
    victoryTheme: 'Stardust Precision',
    dialogueSequence: [
      {
        tag: 'Cap Adjusted',
        line: 'Yare yare daze… You really went out of your way to pick a fight.',
      },
      {
        tag: 'Stand Verdict',
        line: 'In the end, Star Platinum’s speed and precision outclassed every move.',
      },
      {
        tag: 'Walk Away',
        line: 'Good grief. Stay down—I’m done here.',
      },
    ],
  },
  giorno: {
    poseTitle: 'Gold Experience Requiem',
    victoryTheme: 'Golden Requiem',
    dialogueSequence: [
      {
        tag: 'Return to Zero',
        line: 'Every attack you launched was reset back to zero.',
      },
      {
        tag: 'The Dream',
        line: 'I, Giorno Giovanna, have a dream—and your will could never reach the truth.',
      },
      {
        tag: 'Golden Resolve',
        line: 'Reality itself answers to those who refuse to abandon justice.',
      },
    ],
  },
  levi: {
    poseTitle: 'Ackerman ODM Cyclone',
    victoryTheme: 'Humanity’s Strongest',
    dialogueSequence: [
      {
        tag: 'Blade Wipe',
        line: 'Tch. All that noise, and your guard still left a dozen openings.',
      },
      {
        tag: 'Hard Truth',
        line: 'Make the choice you’ll regret the least. That’s all combat ever is.',
      },
      {
        tag: 'Cold Exit',
        line: 'Clean up your stance before we cross blades again.',
      },
    ],
  },
  edward: {
    poseTitle: 'Fullmetal Transmutation',
    victoryTheme: 'Equivalent Exchange',
    dialogueSequence: [
      {
        tag: 'Clap & Strike',
        line: 'Hah! Truth and alchemy beat brute force every single time!',
      },
      {
        tag: 'Alchemist Law',
        line: 'Equivalent exchange—you gave your best shot, and I claimed the win.',
      },
      {
        tag: 'Automail Grin',
        line: 'And don’t you dare call me short on the way down!',
      },
    ],
  },
  luffy: {
    poseTitle: 'Gear 5: Drums of Liberation',
    victoryTheme: 'Heartbeat of Freedom',
    dialogueSequence: [
      {
        tag: 'Joyous Laugh',
        line: 'Shishishi! Did you hear the drums? That felt amazing!',
      },
      {
        tag: 'Gear 5 Peak',
        line: 'Nothing can hold me down when I’m fighting totally free!',
      },
      {
        tag: 'Pirate King',
        line: 'I’m gonna be King of the Pirates—see you on the high seas!',
      },
    ],
  },
  killua: {
    poseTitle: 'Godspeed Whirlwind',
    victoryTheme: 'Lightning Reflex',
    dialogueSequence: [
      {
        tag: 'Spark Fade',
        line: 'Too slow. The duel ended the instant my Godspeed kicked in.',
      },
      {
        tag: 'Assassin Edge',
        line: 'Your eyes couldn’t even track the lightning between steps.',
      },
      {
        tag: 'Casual Smirk',
        line: 'Come back when your reflexes can outrun thunder.',
      },
    ],
  },
  deku: {
    poseTitle: 'One For All: Full Cowling',
    victoryTheme: 'Hero’s Torch',
    dialogueSequence: [
      {
        tag: 'Pattern Read',
        line: 'I tracked every timing and pushed Full Cowling past one hundred percent!',
      },
      {
        tag: 'Inherited Will',
        line: 'One For All shines brightest when someone needs protecting.',
      },
      {
        tag: 'Hero Motto',
        line: 'Always go beyond—PLUS ULTRA!',
      },
    ],
  },
  rimuru: {
    poseTitle: 'Gluttonous King Beelzebuth',
    victoryTheme: 'Sovereign of Tempest',
    dialogueSequence: [
      {
        tag: 'Raphael Report',
        line: 'Notice: All enemy attack patterns analyzed and completely countered!',
      },
      {
        tag: 'Tempest Pride',
        line: 'Guess that proves a Demon Lord slime shouldn’t be underestimated.',
      },
      {
        tag: 'Friendly Sign-Off',
        line: 'No hard feelings—next time, stop by Tempest for a proper feast!',
      },
    ],
  },
  ichigo: {
    poseTitle: 'Tensa Zangetsu: Bankai',
    victoryTheme: 'Blade of Soul Society',
    dialogueSequence: [
      {
        tag: 'Crescent Cleared',
        line: 'The dust settles—and Tensa Zangetsu still stands unbroken.',
      },
      {
        tag: 'Reason to Fight',
        line: 'I swing my blade to protect everyone behind me—that’s why I never hesitate.',
      },
      {
        tag: 'Soul Reaper Vow',
        line: 'If fate tests us again, my Getsuga will cut straight through.',
      },
    ],
  },
  madara: {
    poseTitle: 'Perfect Susanoo',
    victoryTheme: 'Eternal Rinnegan',
    dialogueSequence: [
      {
        tag: 'Cold Reality',
        line: 'Wake up to reality. Nothing ever goes as planned in this accursed world.',
      },
      {
        tag: 'Uchiha Supremacy',
        line: 'Did you truly believe your strikes could scar my Perfect Susanoo?',
      },
      {
        tag: 'Final Judgment',
        line: 'Only one Uchiha legend stands atop this battlefield.',
      },
    ],
  },
  itachi: {
    poseTitle: 'Mangekyo Crow Genjutsu',
    victoryTheme: 'Crimson Illusion',
    dialogueSequence: [
      {
        tag: 'Shattered Crows',
        line: 'Notice the feathers? You were fighting inside my genjutsu from the very first glance.',
      },
      {
        tag: 'Silent Burden',
        line: 'Every technique carries a weakness—and my Mangekyo found yours.',
      },
      {
        tag: 'Quiet Departure',
        line: 'Forgive me… there is no next move left for you.',
      },
    ],
  },
  shisui: {
    poseTitle: 'Body Flicker Mirage',
    victoryTheme: 'Phantom of the Leaf',
    dialogueSequence: [
      {
        tag: 'Vanished Trail',
        line: 'You swung at shadows—my Body Flicker left you behind three steps ago.',
      },
      {
        tag: 'Kotoamatsukami',
        line: 'True mastery ends a clash before steel ever needs to spill blood.',
      },
      {
        tag: 'Calm Farewell',
        line: 'Protect what matters most, and sharpen your perception.',
      },
    ],
  },
  obito: {
    poseTitle: 'Kamui Dimension',
    victoryTheme: 'Spiral Into Nothingness',
    dialogueSequence: [
      {
        tag: 'Phased Strike',
        line: 'Every blow passed straight through thin air into the Kamui dimension.',
      },
      {
        tag: 'Masked Truth',
        line: 'This broken reality means nothing—its victories are hollow illusions.',
      },
      {
        tag: 'Vortex Seal',
        line: 'Now watch everything spiral quietly into the void.',
      },
    ],
  },
  sasuke: {
    poseTitle: 'Rinnegan & Perfect Susanoo',
    victoryTheme: 'Avenger’s Severance',
    dialogueSequence: [
      {
        tag: 'Lightning Extinguished',
        line: 'My Sharingan read every feint before your muscles even twitched.',
      },
      {
        tag: 'Indra’s Verdict',
        line: 'Against the Rinnegan and Chidori, resistance only delays the inevitable.',
      },
      {
        tag: 'Lone Path',
        line: 'I walk this shadow alone—stay out of my path.',
      },
    ],
  },
  anos: {
    poseTitle: 'Demon King of Tyranny',
    victoryTheme: 'Reason Shattered',
    dialogueSequence: [
      {
        tag: 'Tyrant Amused',
        line: 'Did you really think putting up a guard would keep you safe from Venuzdonoa?',
      },
      {
        tag: 'Absolute Law',
        line: 'Logic, fate, and distance all bow before the Demon King of Tyranny.',
      },
      {
        tag: 'Final Decree',
        line: 'Did you honestly believe winning a round meant you could defeat me?',
      },
    ],
  },
  muzan: {
    poseTitle: 'Demon King Blood Art',
    victoryTheme: 'Immortal Terror',
    dialogueSequence: [
      {
        tag: 'Cold Disdain',
        line: 'How utterly tedious. A fleeting mortal daring to bare fangs at eternity.',
      },
      {
        tag: 'Blood Supremacy',
        line: 'No blade forged under the sun can tarnish perfection.',
      },
      {
        tag: 'Night Verdict',
        line: 'Kneel in the dark—this battle belonged to the Demon King from dusk.',
      },
    ],
  },
  sukuna: {
    poseTitle: 'Malevolent Shrine',
    victoryTheme: 'King of Curses',
    dialogueSequence: [
      {
        tag: 'Shrine Dismantled',
        line: 'Stand proud. You lasted longer than the rest of the insects.',
      },
      {
        tag: 'Cursed Dominance',
        line: 'Yet before Malevolent Shrine, even your finest technique is carved to ribbons.',
      },
      {
        tag: 'Sovereign Mockery',
        line: 'Know your place—and remember the King of Curses.',
      },
    ],
  },
  frieza: {
    poseTitle: 'Emperor Supernova',
    victoryTheme: 'Galactic Tyrant',
    dialogueSequence: [
      {
        tag: 'Imperial Laugh',
        line: 'Ohohoho! How delightfully pathetic your resistance turned out to be!',
      },
      {
        tag: 'Golden Might',
        line: 'I barely raised a finger, yet your grand strategy crumbled to stardust.',
      },
      {
        tag: 'Emperor Decree',
        line: 'Bow before the true Emperor of the Universe!',
      },
    ],
  },
  beru: {
    poseTitle: 'Shadow Ant King Roar',
    victoryTheme: 'Vanguard Devotion',
    dialogueSequence: [
      {
        tag: 'Predator Cry',
        line: 'KIEEEH! Weak prey dared bare claws against the Ant King?!',
      },
      {
        tag: 'Shadow Loyalty',
        line: 'This triumph belongs solely to my Liege, the Shadow Monarch!',
      },
      {
        tag: 'Swarm Warning',
        line: 'Tremble—for the Shadow Vanguard never leaves an enemy standing!',
      },
    ],
  },
  dio: {
    poseTitle: 'Za Warudo: Time Stop',
    victoryTheme: 'Ruler of Stopped Time',
    dialogueSequence: [
      {
        tag: 'Time Resumes',
        line: 'Zero seconds remain… and you never even saw The World strike.',
      },
      {
        tag: 'Vampire Supremacy',
        line: 'MUDA MUDA MUDA! All mortal effort is useless before DIO!',
      },
      {
        tag: 'WRYYY Finale',
        line: 'WRYYY! Even time itself kneels at my feet!',
      },
    ],
  },
  kira: {
    poseTitle: 'Killer Queen: Bites the Dust',
    victoryTheme: 'Quiet Detonation',
    dialogueSequence: [
      {
        tag: 'Thumb Trigger',
        line: 'Killer Queen has already touched your defeat. Click.',
      },
      {
        tag: 'Calculated Peace',
        line: 'No witnesses, no lingering traces—every obstacle erased cleanly.',
      },
      {
        tag: 'Serene Exit',
        line: 'Now I may finally return to my quiet, undisturbed life.',
      },
    ],
  },
  eren: {
    poseTitle: 'Founding Attack Titan',
    victoryTheme: 'Rumbling Resolve',
    dialogueSequence: [
      {
        tag: 'Unforgiving Law',
        line: 'If you win, you live. If you lose, you fall. If you don’t fight, you can’t win.',
      },
      {
        tag: 'Relentless March',
        line: 'Nothing—no wall, no rival, no fate—will ever cage my freedom.',
      },
      {
        tag: 'Forward Oath',
        line: 'I’ll keep moving forward until every enemy is crushed.',
      },
    ],
  },
  light: {
    poseTitle: 'Shinigami Verdict',
    victoryTheme: 'Architect of Judgment',
    dialogueSequence: [
      {
        tag: 'Pen Down',
        line: 'Look at the clock… every single move played out exactly as I planned.',
      },
      {
        tag: 'Final Entry',
        line: 'One stroke in the Death Note, and your defiance is already over.',
      },
      {
        tag: 'New World',
        line: 'I am justice—I am the God of the New World!',
      },
    ],
  },
  bradley: {
    poseTitle: 'Wrath: Ultimate Eye',
    victoryTheme: 'Führer’s Precision',
    dialogueSequence: [
      {
        tag: 'Sabers Crossed',
        line: 'My Ultimate Eye saw through your footwork before your blade left iron.',
      },
      {
        tag: 'Warrior’s Judgment',
        line: 'A clash decided not by luck, but by pure, unforgiving discipline.',
      },
      {
        tag: 'Imperial Dismissal',
        line: 'Truly disappointing—is that the sharpest strike you can muster?',
      },
    ],
  },
  hisoka: {
    poseTitle: 'Bungee Gum Magician',
    victoryTheme: 'Stage Encore',
    dialogueSequence: [
      {
        tag: 'Card Flourish',
        line: 'Mmm~ What a delicious climax! You nearly made my heart race!',
      },
      {
        tag: 'Magician’s Secret',
        line: 'Remember: Bungee Gum possesses the properties of both rubber and gum.',
      },
      {
        tag: 'Playful Encore',
        line: 'Ripen a little longer, and let’s dance again soon~',
      },
    ],
  },
  shigaraki: {
    poseTitle: 'All For One: Decay',
    victoryTheme: 'Ashen Horizon',
    dialogueSequence: [
      {
        tag: 'Five Fingers',
        line: 'One touch was all it took—everything you guarded turned to gray dust.',
      },
      {
        tag: 'Crumbling Stage',
        line: 'Your proud combos, your ideals, your stage… nothing survives Decay.',
      },
      {
        tag: 'Villain Grin',
        line: 'Game over. Watch the whole world crumble beneath my palm.',
      },
    ],
  },
  vegeta: {
    poseTitle: 'Final Flash: Royal Blue',
    victoryTheme: 'Pride of the Saiyan Prince',
    dialogueSequence: [
      {
        tag: 'Saiyan Vow',
        line: 'Hmph! Did you truly expect to outlast the Prince of All Saiyans?',
      },
      {
        tag: 'Royal Ego',
        line: 'Kakarot isn’t the only one breaking limits—Final Flash proves it!',
      },
      {
        tag: 'Warrior Dismiss',
        line: 'Train ten times harder before daring to step into my ring again!',
      },
    ],
  },
  whis: {
    poseTitle: 'Angel Temporal Mastery',
    victoryTheme: 'Celestial Harmony',
    dialogueSequence: [
      {
        tag: 'Staff Tap',
        line: 'Oh my, that ended sooner than expected. Still a tiny bit sloppy!',
      },
      {
        tag: 'Angel Lesson',
        line: 'True Ultra Instinct moves before thought even begins.',
      },
      {
        tag: 'Polite Bow',
        line: 'Now then—shall we celebrate with something sweet after training?',
      },
    ],
  },
  beerus: {
    poseTitle: 'God of Destruction: Hakai',
    victoryTheme: 'Sovereign of Destruction',
    dialogueSequence: [
      {
        tag: 'Destroyer Verdict',
        line: 'Hmph. Before creation comes destruction—Hakai.',
      },
      {
        tag: 'Divine Nap',
        line: 'You weren’t half bad… though nowhere near enough to wake my full power.',
      },
      {
        tag: 'Cosmic Warning',
        line: 'Bring tastier snacks next time if you want your universe spared!',
      },
    ],
  },
  zeno: {
    poseTitle: 'Omni-King of All Universes',
    victoryTheme: 'Tournament of Power',
    dialogueSequence: [
      {
        tag: 'Happy Clap',
        line: 'Yay! That match was super duper awesome—10 out of 10!',
      },
      {
        tag: 'Omni-King Smile',
        line: 'Everybody fought so hard, so I won’t erase this stage today!',
      },
      {
        tag: 'Next Tournament',
        line: 'Let’s do another Tournament of Power super soon, okay?',
      },
    ],
  },
  jiraiya: {
    poseTitle: 'Gallant Toad Sage Pose',
    victoryTheme: 'Tale of a Gutsy Shinobi',
    dialogueSequence: [
      {
        tag: 'Kabuki Stance',
        line: 'The Toad Sage of Mount Myoboku takes the stage—and claims the win!',
      },
      {
        tag: 'Shinobi Creed',
        line: 'A true ninja is one who endures no matter what happens.',
      },
      {
        tag: 'Mentor Grin',
        line: 'Next time, I’ll even show you what a real Massive Rasengan feels like!',
      },
    ],
  },
  pain: {
    poseTitle: 'Deva Path: Shinra Tensei',
    victoryTheme: 'Hymn of the Six Paths',
    dialogueSequence: [
      {
        tag: 'Rinnegan Verdict',
        line: 'Those who do not understand true pain can never understand true peace.',
      },
      {
        tag: 'Gravity Dominion',
        line: 'Almighty Push and Planetary Devastation decide every battle.',
      },
      {
        tag: 'Akatsuki Mandate',
        line: 'Remember the name Pain—for Nagato’s Six Paths will reshape this world.',
      },
    ],
  },
  gohan: {
    poseTitle: 'Awakened Beast Stance',
    victoryTheme: 'Fierce Beast Awakening',
    dialogueSequence: [
      {
        tag: 'Beast Surge',
        line: 'I’ve surpassed my limits—this is the power to protect everyone!',
      },
      {
        tag: 'Makankosappo',
        line: 'Not even the toughest guard can stop my Beast Special Beam Cannon.',
      },
      {
        tag: 'Scholar’s Promise',
        line: 'Whenever the world needs me, I’ll stand on the front lines.',
      },
    ],
  },
  trunks: {
    poseTitle: 'Sword of Hope Salutation',
    victoryTheme: 'Hope Across Time',
    dialogueSequence: [
      {
        tag: 'Blade Sheathed',
        line: 'This victory belongs to everyone fighting for a brighter tomorrow.',
      },
      {
        tag: 'Super Saiyan Edge',
        line: 'No tyrant can outlast the Sword of Hope!',
      },
      {
        tag: 'Future Secured',
        line: 'I’ll keep cutting down darkness in every timeline.',
      },
    ],
  },
  piccolo: {
    poseTitle: 'Orange Namekian Meditation',
    victoryTheme: 'Pride of Namek',
    dialogueSequence: [
      {
        tag: 'Tactical Win',
        line: 'You relied too much on brute force and left your defense wide open.',
      },
      {
        tag: 'Orange Awakening',
        line: 'Don’t underestimate a Namekian’s awakened power.',
      },
      {
        tag: 'Master’s Lesson',
        line: 'Come back once you’ve learned to read your opponent’s next move.',
      },
    ],
  },
  kakashi: {
    poseTitle: 'Copy Ninja Salute',
    victoryTheme: 'Mangekyo & Lightning',
    dialogueSequence: [
      {
        tag: 'Battle Read',
        line: 'Every technique you used was already decoded from the start.',
      },
      {
        tag: 'Kamui Raikiri',
        line: 'Speed and space-time combined leave zero room to counter.',
      },
      {
        tag: 'Sixth Hokage',
        line: 'Good match—let’s spar again once I finish my book.',
      },
    ],
  },
  minato: {
    poseTitle: 'Yellow Flash Kunai Spin',
    victoryTheme: 'Faster Than Light',
    dialogueSequence: [
      {
        tag: 'Flying Raijin',
        line: 'The moment the seal touched the arena, the outcome was decided.',
      },
      {
        tag: 'Fourth Hokage',
        line: 'A true shinobi protects the village with speed and resolve.',
      },
      {
        tag: 'Flash Grin',
        line: 'You fought well—keep sharpening your reflexes!',
      },
    ],
  },
  yuta: {
    poseTitle: 'Queen of Curses Guard',
    victoryTheme: 'Boundless Cursed Love',
    dialogueSequence: [
      {
        tag: 'Rika Manifest',
        line: 'Thanks for backing me up, Rika—we pulled through together.',
      },
      {
        tag: 'Special Grade',
        line: 'I’ll keep copying every technique I need to protect my friends.',
      },
      {
        tag: 'Gentle Resolve',
        line: 'Let’s hope next time we meet as allies instead of rivals.',
      },
    ],
  },
  megumi: {
    poseTitle: 'Ten Shadows Hand Seal',
    victoryTheme: 'Chimera Shadow',
    dialogueSequence: [
      {
        tag: 'Shadow Read',
        line: 'You walked straight into my Shikigami ambush.',
      },
      {
        tag: 'Domain Mastery',
        line: 'Inside Chimera Shadow Garden, the shadows belong to me.',
      },
      {
        tag: 'Sorcerer Creed',
        line: 'I save people unequally—and today, my team walks away victorious.',
      },
    ],
  },
  saitama: {
    poseTitle: 'Unfazed Hero Pose',
    victoryTheme: 'One Punch Finale',
    dialogueSequence: [
      {
        tag: 'Wait, Already?',
        line: 'Oh, it’s over? Man, I was hoping for at least a slightly longer warm-up.',
      },
      {
        tag: 'Serious Series',
        line: 'When I actually throw a Serious Punch, nothing stays standing.',
      },
      {
        tag: 'Bargain Day',
        line: 'Alright, time to sprint to the supermarket before the sale ends!',
      },
    ],
  },
  allmight: {
    poseTitle: 'Symbol of Peace Victory Fist',
    victoryTheme: 'I Am Here!',
    dialogueSequence: [
      {
        tag: 'Plus Ultra',
        line: 'Go beyond your limits! That is what it means to be a hero!',
      },
      {
        tag: 'United States of Smash',
        line: 'As long as I stand, peace will never fall to fear.',
      },
      {
        tag: 'Hero’s Smile',
        line: 'Keep pushing forward—your own hero story is just beginning!',
      },
    ],
  },
  asta: {
    poseTitle: 'Anti-Magic Greatsword Slung',
    victoryTheme: 'Never Give Up',
    dialogueSequence: [
      {
        tag: 'Anti-Magic Win',
        line: 'No magic, no shortcuts—just grit, steel, and pure determination!',
      },
      {
        tag: 'Devil Union',
        line: 'Black Divider cuts through even the strongest defenses!',
      },
      {
        tag: 'Wizard King Dream',
        line: 'I’m not stopping until I become the Wizard King!',
      },
    ],
  },
  rengoku: {
    poseTitle: 'Flame Hashira Salute',
    victoryTheme: 'Heart Ablaze',
    dialogueSequence: [
      {
        tag: 'Flame Hashira',
        line: 'Set your heart ablaze! Your spirit shone brightly in this duel!',
      },
      {
        tag: 'Ninth Form',
        line: 'The flames of Rengoku burn away every shadow of doubt.',
      },
      {
        tag: 'Hashira Oath',
        line: 'I will fulfill my duty—no one here will fall while my blade burns!',
      },
    ],
  },
  broly: {
    poseTitle: 'Legendary Berserker Roar',
    victoryTheme: 'Unleashed Fury',
    dialogueSequence: [
      {
        tag: 'Overwhelming Power',
        line: 'My ki kept rising higher and higher until nothing could withstand it!',
      },
      {
        tag: 'Gigantic Roar',
        line: 'Only a true Saiyan clash could push my rage this far!',
      },
      {
        tag: 'After the Storm',
        line: 'Next time… let’s see if you can match my full strength again.',
      },
    ],
  },
  cell: {
    poseTitle: 'Perfect Stance',
    victoryTheme: 'Absolute Perfection',
    dialogueSequence: [
      {
        tag: 'Flawless Victory',
        line: 'Behold the pinnacle of warrior genetics—completely unrivaled.',
      },
      {
        tag: 'Solar Kamehameha',
        line: 'Even a full-power assault couldn’t scratch my perfection.',
      },
      {
        tag: 'Cell Games',
        line: 'Assemble anyone else you’d like; the result will remain identical.',
      },
    ],
  },
  kidbuu: {
    poseTitle: 'Chaotic Majin Dance',
    victoryTheme: 'Majin Pandemonium',
    dialogueSequence: [
      {
        tag: 'Gahahaha!',
        line: 'Gahahaha! Boom! Smash! Everyone down!',
      },
      {
        tag: 'Planet Burst',
        line: 'Try blocking that giant pink energy ball next time—heehee!',
      },
      {
        tag: 'Pure Chaos',
        line: 'Who’s next?! Let’s blow up another stage!',
      },
    ],
  },
  gokublack: {
    poseTitle: 'Super Saiyan Rosé Blade',
    victoryTheme: 'Divine Wrath',
    dialogueSequence: [
      {
        tag: 'Zero Mortals',
        line: 'How magnificent… witness the divine beauty of Super Saiyan Rosé.',
      },
      {
        tag: 'Divine Lasso',
        line: 'A mortal’s fury is fleeting; a god’s judgment is absolute.',
      },
      {
        tag: 'Sacred Verdict',
        line: 'This arena is now cleansed of mortal arrogance.',
      },
    ],
  },
  aizen: {
    poseTitle: 'Hogyoku Ascension',
    victoryTheme: 'Kyoka Suigetsu',
    dialogueSequence: [
      {
        tag: 'Total Illusion',
        line: 'From the moment you stepped onto this stage, your senses belonged to me.',
      },
      {
        tag: 'Hado 99',
        line: 'No barrier can withstand the dragons of Goryutenmetsu.',
      },
      {
        tag: 'Transcendent',
        line: 'Now, who else dares stand beneath the heavens I command?',
      },
    ],
  },
  ulquiorra: {
    poseTitle: 'Segunda Etapa Silence',
    victoryTheme: 'Hollow Emptiness',
    dialogueSequence: [
      {
        tag: 'Empty Victory',
        line: 'Even after giving everything, you could not reach my Segunda Etapa.',
      },
      {
        tag: 'Lanza del Relampago',
        line: 'Green lightning reduces false hope to dust.',
      },
      {
        tag: 'Cold Verdict',
        line: 'If you cannot comprehend despair, do not step into battle again.',
      },
    ],
  },
  kaido: {
    poseTitle: 'Kanabo on Shoulder',
    victoryTheme: 'King of the Beasts',
    dialogueSequence: [
      {
        tag: 'Worororo!',
        line: 'Worororo! Not bad—you actually made my blood boil for a moment!',
      },
      {
        tag: 'Thunder Bagua',
        line: 'When the strongest creature swings, even legends hit the floor.',
      },
      {
        tag: 'Emperor’s Challenge',
        line: 'Come back stronger if you want to claim the title of Joy Boy!',
      },
    ],
  },
  blackbeard: {
    poseTitle: 'Darkness & Quake Laugh',
    victoryTheme: 'New Era Tyrant',
    dialogueSequence: [
      {
        tag: 'Zehahaha!',
        line: 'Zehahaha! Darkness pulls you in, and the Tremor finishes the job!',
      },
      {
        tag: 'Two Fruits',
        line: 'Nobody in this tournament holds more destructive power than me!',
      },
      {
        tag: 'Pirate Ambition',
        line: 'This arena is mine—step up if you dare!',
      },
    ],
  },
  meruem: {
    poseTitle: 'Regal Chimera Stance',
    victoryTheme: 'Apex of Evolution',
    dialogueSequence: [
      {
        tag: 'Checkmate',
        line: 'Your rhythm was predictable three exchanges ago. True checkmate.',
      },
      {
        tag: 'Ant King',
        line: 'Speed, precision, and aura—none of your moves had a flaw I couldn’t exploit.',
      },
      {
        tag: 'Sovereign Respect',
        line: 'You showed admirable resolve, yet a king stands above all.',
      },
    ],
  },
  allforone: {
    poseTitle: 'Demon Lord Levitation',
    victoryTheme: 'Symbol of Evil',
    dialogueSequence: [
      {
        tag: 'Quirk Mastery',
        line: 'Your finest techniques have been dismantled piece by piece.',
      },
      {
        tag: 'Omni-Factor',
        line: 'Hundreds of powers combined into one unstoppable storm.',
      },
      {
        tag: 'Nightmare Reign',
        line: 'Tell the heroes their symbol is no match for true darkness.',
      },
    ],
  },
};

export function getCharacterVictoryProfile(id: FighterId): CharacterVictoryProfile {
  return CHARACTER_VICTORY_PROFILES[id];
}
