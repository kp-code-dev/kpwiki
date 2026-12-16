import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { GuidesClient, type GuideArticle } from './GuidesClient'
import { GuidesSkeleton } from '@/components/Skeletons/PageSkeletons'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const revalidate = 120

export const metadata: Metadata = buildPageMetadata({
  title: 'Gaming Guides, Walkthroughs & Pro Tips | KPWiki',
  description:
    'Master every game step-by-step with KPWiki walkthroughs, boss guides, beginner tips, optimal builds, and 100% completion checklists.',
  path: '/guides',
})

const CURATED_GUIDES: (Omit<GuideArticle, 'bannerUrl'> & { matchTitle: string })[] = [
  {
    slug: 'elden-ring-complete-walkthrough',
    title: 'Elden Ring Complete Walkthrough & Progression Route',
    gameTitle: 'Elden Ring',
    matchTitle: 'elden ring',
    gameSlug: 'elden-ring',
    category: 'Walkthroughs',
    difficulty: 'Intermediate',
    readTime: '45 min read',
    featured: true,
    summary:
      'Complete region-by-region progression order through the Lands Between, optimal Rune farming spots, Golden Seed upgrades, and main legacy dungeon strategies.',
    steps: [
      {
        heading: 'Explore Limgrave & Weeping Peninsula First',
        body: 'Unlock Torrent at Gatefront Ruins, pick up the Whetstone Knife, and clear Castle Morne in the south before challenging Margit the Fell Omen at Stormveil Castle. Aim for Vigor 25+ and a +3/+4 weapon.',
      },
      {
        heading: 'Liurnia of the Lakes & Academy of Raya Lucaria',
        body: 'Collect Smithing-Stone Miner’s Bell Bearing [1] in Raya Lucaria Crystal Tunnel, defeat Rennala to unlock stat respecs (Larval Tears), and start Ranni’s questline at Caria Manor.',
      },
      {
        heading: 'Caelid, Altus Plateau & Leyndell Royal Capital',
        body: 'Challenge Starscourge Radahn during the Redmane Castle festival to open Nokron, retrieve the Mimic Tear Spirit Ash, and ascend to Altus Plateau via the Grand Lift of Dectus or Ruin-Strewn Precipice.',
      },
    ],
    proTips: [
      'Prioritize leveling Vigor to 40 by mid-game and 60 for late-game bosses.',
      'Keep your Equip Load at Medium Load (<70%) so your dodge roll retains full invincibility frames.',
      'Upgrade Spirit Ashes with Roderika at Roundtable Hold for tough duo boss encounters.',
    ],
  },
  {
    slug: 'cyberpunk-2077-tips-and-tricks',
    title: 'Cyberpunk 2077 Ultimate Tips, Cyberware & Netrunner Builds',
    gameTitle: 'Cyberpunk 2077',
    matchTitle: 'cyberpunk 2077',
    gameSlug: 'cyberpunk-2077',
    category: 'Tips & Tricks',
    difficulty: 'Beginner',
    readTime: '20 min read',
    featured: true,
    summary:
      'Survive Night City 2.0 with essential Cyberware capacity upgrades, Sandevistan vs. Cyberdeck synergies, and fast Eurodollar farming routes.',
    steps: [
      {
        heading: 'Choose Your Core Operating System Early',
        body: 'Decide between a Cyberdeck (hacking cameras, Overclock quickhacks), Sandevistan (bullet-time katana/pistol crits), or Berserk (invulnerable melee). Visit Ripperdocs every 10 levels as new tiers unlock.',
      },
      {
        heading: 'Invest in Technical Ability & Reflexes',
        body: 'Technical Ability boosts your Cyberware Capacity and unlocks the Edgerunner perk, while Reflexes grants Air Dash — transforming traversal and combat survivability across Night City.',
      },
      {
        heading: 'Clear NCPD Scanners & Gig Contracts Before Act 2 Finale',
        body: 'Fixer gigs reward iconic weapons, huge Street Cred boosts, and plenty of crafting components to upgrade your favorite Iconic weapons to Tier 5++.',
      },
    ],
    proTips: [
      'Disassemble lower-tier weapons for upgrade components when cash isn’t an issue.',
      'Sleep in V’s apartment and shower regularly for passive +XP and combat regeneration buffs.',
      'Subdermal Armor and Biomonitor Cyberware drastically reduce sudden one-shot deaths on Very Hard.',
    ],
  },
  {
    slug: 'god-of-war-ragnarok-100-guide',
    title: 'God of War Ragnarök 100% Platinum & Berserker Boss Guide',
    gameTitle: 'God of War Ragnarök',
    matchTitle: 'god of war ragnar',
    gameSlug: 'god-of-war-ragnarok',
    category: 'Achievements',
    difficulty: 'Advanced',
    readTime: '60 min read',
    featured: true,
    summary:
      'Find all Odin’s Ravens, Nornir Chests, Nine Realms Favors, and master King Hrolf Kraki & Gná Valkyrie Queen endgame fights.',
    steps: [
      {
        heading: 'Unlock All Traversal Tools Before Realm Cleanup',
        body: 'Focus on the main story until you acquire the Draupnir Spear and chisel upgrades so you don’t waste time backtracking to sealed wind-vents or runic locks.',
      },
      {
        heading: 'Complete The Crater in Vanaheim',
        body: 'Follow Helka’s scent into Vanaheim’s hidden Crater region — it houses huge dragon hunts, Frozen/Chaos Flames, and some of the best armor sets in the game.',
      },
      {
        heading: 'Defeating King Hrolf & Valkyrie Queen Gná',
        body: 'Pair Steinbjorn Plackart or Berserker Cuirass with Realm Shift relics. Interrupt blue-ring attacks immediately with double-tap L1 shield bash and swap elemental weapons on Bifrost shields.',
      },
    ],
    proTips: [
      'Turn on audio cues for Odin’s Ravens in Accessibility settings to hear their distinct metallic chirp.',
      'Always carry a Superior Resurrection Stone before attempting Muspelheim Crucible or Gná.',
    ],
  },
  {
    slug: 'red-dead-redemption-2-beginner-guide',
    title: 'Red Dead Redemption 2 Essential Frontier Starter Guide',
    gameTitle: 'Red Dead Redemption 2',
    matchTitle: 'red dead redemption 2',
    gameSlug: 'red-dead-redemption-2',
    category: 'Beginner Guides',
    difficulty: 'Beginner',
    readTime: '25 min read',
    featured: true,
    summary:
      'Unlock Fast Travel early, tame the White Arabian horse for free, craft the Legend of the East Satchel, and find hidden Gold Bars in Chapter 2.',
    steps: [
      {
        heading: 'Grab Early Gold Bars & Upgrade Dutch’s Lodging',
        body: 'Visit the burned town of Limpany (Sheriff’s desk) and the Strange Statues puzzle cave for easy $500 Gold Bars. Upgrade Dutch’s tent first, then Arthur’s tent in the ledger to unlock Fast Travel.',
      },
      {
        heading: 'Tame the Wild White Arabian at Lake Isabella',
        body: 'Ride northwest into the snowy Grizzlies around Lake Isabella’s western bank in Chapter 2 to lasso and calm one of the fastest horses in the game completely free.',
      },
      {
        heading: 'Craft Pearson’s Legend of the East Satchel',
        body: 'Buy Leather Working Tools for Pearson and hunt Perfect Pelts using the Varmint Rifle and Springfield Rifle (plus Buck Antler Trinket) to expand inventory capacity to 99 of every item.',
      },
    ],
    proTips: [
      'Study every animal with binoculars first so you see which weapon guarantees a clean 3-star pelt.',
      'Clean your firearms with Gun Oil regularly — dirty barrels lose accuracy and fire rate.',
    ],
  },
  {
    slug: 'the-witcher-3-complete-quests-builds',
    title: 'The Witcher 3: Wild Hunt Best Combat/Alchemy Builds & Quests',
    gameTitle: 'The Witcher 3: Wild Hunt',
    matchTitle: 'witcher 3',
    gameSlug: 'the-witcher-3-wild-hunt',
    category: 'Advanced Guides',
    difficulty: 'Intermediate',
    readTime: '38 min read',
    summary:
      'Master Euphoria & Metamorphosis mutation builds, Witcher School Gear scavenger hunts, and missable side quests affecting endings.',
    steps: [
      {
        heading: 'Hunt Witcher School Diagrams Instead of Buying Vendor Gear',
        body: 'Buy treasure maps from blacksmiths to craft Griffin (Signs), Feline (Fast Attack), Ursine (Tank/Quen), or Forgotten Wolven gear sets and upgrade them to Grandmaster in Toussaint.',
      },
      {
        heading: 'Combine Alchemy Decoctions with Combat Skills',
        body: 'Ekimmara + Ekhidna Decoctions heal Geralt whenever you deal damage or cast Signs, turning Death March difficulty into a smooth rhythm.',
      },
    ],
    proTips: [
      'Complete Baron, Keira Metz, Triss, and Dandelion side quests before travelling to the Isle of Mists.',
      'Play Gwent with every innkeeper and merchant you meet early on to build a stacked Northern Realms spy deck.',
    ],
  },
  {
    slug: 'gta-v-money-making-guide',
    title: 'Grand Theft Auto V: Lester Assassination Stock Market & Money Guide',
    gameTitle: 'Grand Theft Auto V',
    matchTitle: 'grand theft auto v',
    gameSlug: 'gta-v',
    category: 'Getting Started',
    difficulty: 'Beginner',
    readTime: '22 min read',
    summary:
      'Turn heist payouts into $1.5+ Billion across Michael, Franklin, and Trevor using LCN & BAWSAQ stock market investments.',
    steps: [
      {
        heading: 'Save Lester’s Optional Assassinations Until After The Big Score',
        body: 'Only complete The Hotel Assassination during the story so you have ~30–40 million per character from the final Union Depository heist before compounding stock returns.',
      },
      {
        heading: 'Invest Across All Three Protagonists Before Triggering Each Mission',
        body: 'Buy Betta Pharmaceuticals (Hotel), Debonaire + Redwood rebound (Multi Target), Fruit (Vice), Vapid post-crash (Bus), and GoldCoast (Construction) across Michael, Franklin, and Trevor.',
      },
    ],
    proTips: [
      'Always create a manual save slot before investing so you never miss peak rebound percentages.',
      'Sleep in Trevor’s bed (advances 12 hours per save) to fast-forward stock market cycles.',
    ],
  },
  {
    slug: 'black-myth-wukong-boss-secrets',
    title: 'Black Myth: Wukong Secret Areas, Vessels & Boss Guide',
    gameTitle: 'Black Myth: Wukong',
    matchTitle: 'black myth',
    gameSlug: 'black-myth-wukong',
    category: 'Boss Guides',
    difficulty: 'Advanced',
    readTime: '32 min read',
    summary:
      'Unlock every Chapter’s hidden secret realm, counter elemental bosses with Vessels, and reach the True Ending at Mount Mei.',
    steps: [
      {
        heading: 'Collect Every Chapter’s Secret Vessel',
        body: 'Ring the three bells in Chapter 1 for the Fireproof Mantle, complete the Drunken Boar quest in Chapter 2 for the Wind Tamer (counters Yellow Wind Sage), and clear Purple Cloud Mountain in Chapter 4 for the Weaver’s Needle.',
      },
      {
        heading: 'Unlock Erlang, the Sacred Divinity (True Ending)',
        body: 'Complete all four secret realms plus the Treasure Hunter Watermelon quest in Chapter 3, then enter the Great Pagoda mural before fighting the final Great Sage’s Broken Shell.',
      },
    ],
    proTips: [
      'Respec Sparks for free at any Keeper’s Shrine — tailor stances (Smash, Pillar, Thrust) per boss.',
      'Wandering Wight Spirit gives a massive passive Defense boost plus huge stagger damage early on.',
    ],
  },
  {
    slug: 'hollow-knight-secrets-easter-eggs',
    title: 'Hollow Knight 112% Completion, Charms & Hidden Lore Secrets',
    gameTitle: 'Hollow Knight',
    matchTitle: 'hollow knight',
    gameSlug: 'hollow-knight',
    category: 'Secrets & Easter Eggs',
    difficulty: 'Advanced',
    readTime: '35 min read',
    summary:
      'Uncover Hallownest’s hidden Void Heart questline, Path of Pain platforming secrets, and optimal Pantheon Charm loadouts.',
    steps: [
      {
        heading: 'Best All-Purpose Combat Charm Setup',
        body: 'Equip Unbreakable Strength, Quick Slash, Shaman Stone, and Spell Twister (or Mark of Pride) for top nail DPS and high-damage Descending Dark i-frames.',
      },
      {
        heading: 'Unlocking the True Radiance Ending',
        body: 'Gather 1,800 Essence to awaken the Dream Nail, obtain both halves of the Kingsoul from Queen’s Gardens and White Palace, and transform it into the Void Heart in the Abyss.',
      },
    ],
    proTips: [
      'Descending Dark grants generous invincibility frames — use it defensively as well as offensively.',
    ],
  },
]

export default async function GuidesPage() {
  const payload = await getPayload({ config: configPromise })
  const { docs: games } = await payload.find({
    collection: 'games',
    limit: 100,
    depth: 0,
    select: {
      slug: true,
      title: true,
      bannerUrl: true,
      screenshots: true,
      coverUrl: true,
    },
  })

  const enrichedGuides: GuideArticle[] = CURATED_GUIDES.map(({ matchTitle, ...guide }) => {
    const matched = games.find(
      (g) =>
        g.slug === guide.gameSlug ||
        g.title.toLowerCase().includes(matchTitle.toLowerCase()),
    )

    return {
      ...guide,
      gameSlug: matched?.slug || guide.gameSlug,
      bannerUrl:
        matched?.bannerUrl ||
        matched?.screenshots?.[0]?.url ||
        matched?.coverUrl ||
        null,
    }
  })

  return (
    <Suspense fallback={<GuidesSkeleton />}>
      <GuidesClient guides={enrichedGuides} />
    </Suspense>
  )
}
