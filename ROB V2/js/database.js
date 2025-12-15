/* ============================================
   GAME DATABASES
   ============================================ */

// Comprehensive Skill Database
// Each skill has: description, type, power, trigger chance, and realm affinity
const SkillDatabase = {
    // ============ NO SKILL ============
    'None': { 
        desc: 'No special ability', 
        type: 'none', 
        power: 0, 
        triggerChance: 0,
        realmAffinity: null
    },
    
    // ============ DEMON SKILLS (High damage, lifesteal, debuffs) ============
    // N Rank
    'Dark Claw': { 
        desc: 'Slash with demonic claws', 
        type: 'damage', 
        power: 40, 
        triggerChance: 0.015,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Soul Siphon': { 
        desc: 'Drain a small amount of enemy life', 
        type: 'lifesteal', 
        power: 30, 
        triggerChance: 0.02,
        realmAffinity: 'demon',
        element: 'dark'
    },
    
    // R Rank
    'Shadow Strike': { 
        desc: 'Strike from the shadows for bonus damage', 
        type: 'damage', 
        power: 100, 
        triggerChance: 0.025,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Life Drain': { 
        desc: 'Steal HP from enemy', 
        type: 'lifesteal', 
        power: 120, 
        triggerChance: 0.02,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Curse': { 
        desc: 'Weaken enemy defenses', 
        type: 'debuff_def', 
        power: 60, 
        triggerChance: 0.03,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Fear': { 
        desc: 'Terrify enemy reducing their attack', 
        type: 'debuff_atk', 
        power: 50, 
        triggerChance: 0.035,
        realmAffinity: 'demon',
        element: 'dark'
    },
    
    // SR Rank
    'Hellfire': { 
        desc: 'Engulf enemies in demonic flames', 
        type: 'damage', 
        power: 250, 
        triggerChance: 0.035,
        realmAffinity: 'demon',
        element: 'fire'
    },
    'Blood Pact': { 
        desc: 'Sacrifice HP to deal massive damage', 
        type: 'sacrifice_damage', 
        power: 350, 
        selfDamage: 100,
        triggerChance: 0.03,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Corruption': { 
        desc: 'Corrupt enemy reducing all stats', 
        type: 'debuff_all', 
        power: 80, 
        triggerChance: 0.04,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Charm': { 
        desc: 'Seduce and confuse the enemy', 
        type: 'debuff_atk', 
        power: 100, 
        triggerChance: 0.045,
        realmAffinity: 'demon',
        element: 'dark'
    },
    
    // SSR Rank
    'Apocalypse': { 
        desc: 'Bring destruction upon all enemies', 
        type: 'damage', 
        power: 450, 
        triggerChance: 0.04,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Soul Harvest': { 
        desc: 'Reap souls for massive lifesteal', 
        type: 'lifesteal', 
        power: 400, 
        triggerChance: 0.035,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Triple Fang': { 
        desc: 'Three devastating bites', 
        type: 'damage', 
        power: 420, 
        triggerChance: 0.038,
        realmAffinity: 'demon',
        element: 'dark'
    },
    
    // UR Rank
    'Eternal Darkness': { 
        desc: 'Consume all in endless shadow', 
        type: 'damage', 
        power: 650, 
        triggerChance: 0.05,
        realmAffinity: 'demon',
        element: 'dark'
    },
    'Demonic Possession': { 
        desc: 'Possess and control enemy power', 
        type: 'steal_buff', 
        power: 200, 
        triggerChance: 0.055,
        realmAffinity: 'demon',
        element: 'dark'
    },
    
    // ============ GOD SKILLS (Balanced, buffs, healing, holy damage) ============
    // N Rank
    'Minor Heal': { 
        desc: 'Restore small amount of HP', 
        type: 'heal', 
        power: 60, 
        triggerChance: 0.025,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Blessing': { 
        desc: 'Small boost to all stats', 
        type: 'buff_all', 
        power: 20, 
        triggerChance: 0.02,
        realmAffinity: 'god',
        element: 'holy'
    },
    
    // R Rank
    'Divine Heal': { 
        desc: 'Restore HP with holy light', 
        type: 'heal', 
        power: 150, 
        triggerChance: 0.03,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Holy Smite': { 
        desc: 'Strike with divine power', 
        type: 'damage', 
        power: 110, 
        triggerChance: 0.028,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Radiance': { 
        desc: 'Blind enemy reducing accuracy', 
        type: 'debuff_atk', 
        power: 70, 
        triggerChance: 0.035,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Grace': { 
        desc: 'Boost team defense', 
        type: 'buff_def', 
        power: 80, 
        triggerChance: 0.032,
        realmAffinity: 'god',
        element: 'holy'
    },
    
    // SR Rank
    'Holy Judgment': { 
        desc: 'Smite enemies with divine wrath', 
        type: 'damage', 
        power: 220, 
        triggerChance: 0.038,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Resurrection': { 
        desc: 'Restore massive HP to team', 
        type: 'heal_all', 
        power: 200, 
        triggerChance: 0.025,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Divine Shield': { 
        desc: 'Create a holy barrier', 
        type: 'buff_def', 
        power: 150, 
        triggerChance: 0.04,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Miracle': { 
        desc: 'Random powerful beneficial effect', 
        type: 'random_buff', 
        power: 180, 
        triggerChance: 0.03,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Rebirth': { 
        desc: 'Restore significant HP', 
        type: 'heal', 
        power: 350, 
        triggerChance: 0.028,
        realmAffinity: 'god',
        element: 'holy'
    },
    
    // SSR Rank
    'Aegis Shield': { 
        desc: 'Massively boost DEF', 
        type: 'buff_def', 
        power: 200, 
        triggerChance: 0.045,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Thunder Strike': { 
        desc: 'Call down lightning from the heavens', 
        type: 'damage', 
        power: 380, 
        triggerChance: 0.042,
        realmAffinity: 'god',
        element: 'lightning'
    },
    'Celestial Blessing': { 
        desc: 'Massive buff to all team stats', 
        type: 'buff_all', 
        power: 150, 
        triggerChance: 0.035,
        realmAffinity: 'god',
        element: 'holy'
    },
    
    // UR Rank
    'Gungnir': { 
        desc: 'The spear that never misses', 
        type: 'damage', 
        power: 600, 
        triggerChance: 0.055,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Divine Light': { 
        desc: 'Purify and restore all allies', 
        type: 'heal_all', 
        power: 500, 
        triggerChance: 0.06,
        realmAffinity: 'god',
        element: 'holy'
    },
    'Ragnarok': { 
        desc: 'Unleash the twilight of the gods', 
        type: 'damage', 
        power: 700, 
        triggerChance: 0.05,
        realmAffinity: 'god',
        element: 'holy'
    },
    
    // ============ HUMAN SKILLS (Defense, tactics, teamwork) ============
    // N Rank
    'Quick Strike': { 
        desc: 'A swift attack', 
        type: 'damage', 
        power: 35, 
        triggerChance: 0.02,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Guard': { 
        desc: 'Raise defenses slightly', 
        type: 'buff_def', 
        power: 40, 
        triggerChance: 0.025,
        realmAffinity: 'man',
        element: 'physical'
    },
    
    // R Rank
    'Shield Bash': { 
        desc: 'Stun enemy and deal damage', 
        type: 'damage', 
        power: 90, 
        triggerChance: 0.028,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Battle Cry': { 
        desc: 'Boost ATK for the turn', 
        type: 'buff_atk', 
        power: 70, 
        triggerChance: 0.035,
        realmAffinity: 'man',
        element: 'physical'
    },
    'First Aid': { 
        desc: 'Quick heal for one ally', 
        type: 'heal', 
        power: 100, 
        triggerChance: 0.03,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Taunt': { 
        desc: 'Draw enemy attacks, boost own DEF', 
        type: 'buff_def', 
        power: 100, 
        triggerChance: 0.032,
        realmAffinity: 'man',
        element: 'physical'
    },
    
    // SR Rank
    'Dragon Fury': { 
        desc: 'Unleash the fury of dragons', 
        type: 'damage', 
        power: 260, 
        triggerChance: 0.032,
        realmAffinity: 'man',
        element: 'fire'
    },
    'Phalanx': { 
        desc: 'Form defensive formation, huge DEF boost', 
        type: 'buff_def', 
        power: 180, 
        triggerChance: 0.038,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Rally': { 
        desc: 'Inspire team with attack boost', 
        type: 'buff_atk', 
        power: 130, 
        triggerChance: 0.04,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Counter Stance': { 
        desc: 'Prepare to counter next attack', 
        type: 'counter', 
        power: 200, 
        triggerChance: 0.035,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Field Medic': { 
        desc: 'Heal the entire team', 
        type: 'heal_all', 
        power: 150, 
        triggerChance: 0.028,
        realmAffinity: 'man',
        element: 'physical'
    },
    
    // SSR Rank
    'Excalibur': { 
        desc: 'The legendary sword strikes true', 
        type: 'damage', 
        power: 400, 
        triggerChance: 0.04,
        realmAffinity: 'man',
        element: 'holy'
    },
    'Impenetrable Wall': { 
        desc: 'Become nearly invincible briefly', 
        type: 'buff_def', 
        power: 250, 
        triggerChance: 0.035,
        realmAffinity: 'man',
        element: 'physical'
    },
    'United Front': { 
        desc: 'Combine team power for one strike', 
        type: 'team_damage', 
        power: 350, 
        triggerChance: 0.038,
        realmAffinity: 'man',
        element: 'physical'
    },
    
    // UR Rank
    'Emperor\'s Decree': { 
        desc: 'Command absolute power', 
        type: 'buff_all', 
        power: 250, 
        triggerChance: 0.055,
        realmAffinity: 'man',
        element: 'physical'
    },
    'Last Stand': { 
        desc: 'When near death, unleash devastating attack', 
        type: 'desperation', 
        power: 800, 
        triggerChance: 0.05,
        realmAffinity: 'man',
        element: 'physical'
    },
    
    // ============ DRAGON/NEUTRAL SKILLS ============
    'Rage of Bahamut': { 
        desc: 'Unleash primordial destruction', 
        type: 'damage', 
        power: 750, 
        triggerChance: 0.045,
        realmAffinity: 'dragon',
        element: 'chaos'
    },
    'Tidal Wave': { 
        desc: 'Drown enemies in endless waters', 
        type: 'damage', 
        power: 550, 
        triggerChance: 0.05,
        realmAffinity: 'dragon',
        element: 'water'
    },
    'Primal Roar': { 
        desc: 'Terrifying roar debuffs all enemies', 
        type: 'debuff_all', 
        power: 120, 
        triggerChance: 0.055,
        realmAffinity: 'dragon',
        element: 'chaos'
    }
};

// Realm bonuses - Balanced for different playstyles
const RealmBonuses = {
    'demon': { 
        atk: 1.15,      // +15% ATK - Offensive powerhouse
        def: 0.90,      // -10% DEF - Glass cannon
        hp: 1.0,        // Normal HP
        skillBoost: 1.10, // +10% skill damage
        critChance: 0.05, // +5% crit chance bonus
        desc: 'Demons excel in attack (+15% ATK, -10% DEF). Higher skill damage and crit chance.',
        strengths: ['High burst damage', 'Lifesteal abilities', 'Debuffs'],
        weaknesses: ['Lower defense', 'Less sustain']
    },
    'god': { 
        atk: 1.05,      // +5% ATK
        def: 1.05,      // +5% DEF  
        hp: 1.05,       // +5% HP
        skillBoost: 1.05, // +5% all skill effects
        healBoost: 1.15,  // +15% healing
        desc: 'Gods are balanced (+5% all stats). Enhanced healing and versatility.',
        strengths: ['Balanced stats', 'Strong healing', 'Buff abilities'],
        weaknesses: ['No major advantage', 'Jack of all trades']
    },
    'man': { 
        atk: 0.95,      // -5% ATK
        def: 1.15,      // +15% DEF - Tanky
        hp: 1.10,       // +10% HP
        skillBoost: 1.0,
        counterChance: 0.08, // +8% counter attack chance
        desc: 'Humans excel in defense (-5% ATK, +15% DEF, +10% HP). Can counter attack.',
        strengths: ['High survivability', 'Counter attacks', 'Team buffs'],
        weaknesses: ['Lower damage', 'Slower fights']
    }
};

// Synergy System - Multiple layers of bonuses
const SynergyBonuses = {
    // Cards matching each other (same realm in deck)
    SAME_REALM_PAIR: 0.03,      // +3% per matching pair
    FULL_REALM_TEAM: 0.15,      // +15% if all 5 cards same realm
    
    // Cards matching player's chosen realm
    PLAYER_REALM_MATCH: 0.05,   // +5% per card matching player realm
    FULL_PLAYER_REALM: 0.25,    // +25% bonus if all cards match player realm
    
    // Skill synergy
    REALM_SKILL_BOOST: 0.10,    // +10% skill power when skill matches player realm
    DUAL_REALM_PENALTY: -0.05,  // -5% if mixing 3+ different realms
};

// Realm synergy bonus when deck matches player realm (legacy support)
const REALM_SYNERGY_BONUS = 0.25; // 25% bonus for full matching realm cards

// Evolution name database - final evolution names for each card
const EvolutionNames = {
    // N Cards
    'Goblin Scout': { final: 'Goblin Warlord', images: ['👺', '👹', '💀', '☠️', '👿'] },
    'Imp': { final: 'Arch Imp', images: ['👿', '😈', '🔥', '💀', '☠️'] },
    'Forest Sprite': { final: 'Forest Guardian', images: ['🧚', '🧚‍♀️', '✨', '🌟', '💫'] },
    'Acolyte': { final: 'High Acolyte', images: ['🙏', '😇', '👼', '✨', '🌟'] },
    'Village Guard': { final: 'Village Champion', images: ['💂', '💂‍♂️', '🛡️', '⚔️', '🏰'] },
    'Militia': { final: 'Militia Captain', images: ['🧑‍🌾', '🧑', '⚔️', '🗡️', '🎖️'] },
    
    // R Cards
    'Dark Knight': { final: 'Dark Knight Overlord', images: ['🦇', '🖤', '⚫', '🌑', '🌚'] },
    'Vampire': { final: 'Vampire Lord', images: ['🧛', '🧛‍♂️', '🦇', '🌙', '🩸'] },
    'Shadow Assassin': { final: 'Shadow Master', images: ['🗡️', '🔪', '💀', '👤', '🌑'] },
    'Holy Priestess': { final: 'Holy Priestess Divine', images: ['👼', '😇', '🌟', '✨', '💫'] },
    'Valkyrie': { final: 'Valkyrie Ascendant', images: ['⚔️', '🗡️', '👼', '✨', '⚡'] },
    'Sun Priest': { final: 'Sun High Priest', images: ['☀️', '🌟', '✨', '🌞', '💫'] },
    'Royal Knight': { final: 'Royal Knight Commander', images: ['🛡️', '⚔️', '🗡️', '🏰', '👑'] },
    'Archer': { final: 'Archer Grandmaster', images: ['🏹', '🎯', '⚔️', '🗡️', '👑'] },
    'Field Medic': { final: 'Field Medic General', images: ['⚕️', '💚', '💉', '🏥', '✨'] },
    
    // SR Cards  
    'Demon Lord Bael': { final: 'Demon Lord Bael Supreme', images: ['😈', '👿', '💀', '☠️', '🔥'] },
    'Succubus Queen': { final: 'Succubus Empress', images: ['💋', '👄', '💜', '👿', '😈'] },
    'Abyssal Reaper': { final: 'Abyssal Reaper Omega', images: ['💀', '☠️', '⚰️', '🌑', '🖤'] },
    'Archangel Michael': { final: 'Archangel Michael Supreme', images: ['👼', '😇', '✨', '⚡', '🌟'] },
    'Phoenix': { final: 'Phoenix Eternal', images: ['🔥', '🐦', '✨', '🌟', '💫'] },
    'Moon Goddess': { final: 'Moon Goddess Celestial', images: ['🌙', '🌛', '✨', '🌟', '💫'] },
    'Dragon Slayer': { final: 'Dragon Slayer Legend', images: ['🐉', '🐲', '🔥', '💎', '⚡'] },
    'Grand Paladin': { final: 'Grand Paladin Exalted', images: ['⚜️', '🛡️', '✨', '👑', '💫'] },
    'War General': { final: 'War General Supreme', images: ['🎖️', '⚔️', '🗡️', '👑', '🏰'] },
    
    // SSR Cards
    'Lucifer, Fallen One': { final: 'Lucifer the Unholy', images: ['🔥', '😈', '👿', '💀', '🌑'] },
    'Cerberus': { final: 'Cerberus Infernal', images: ['🐕', '🐺', '🔥', '💀', '☠️'] },
    'Lilith, Mother of Demons': { final: 'Lilith the Eternal', images: ['🦇', '💋', '👿', '😈', '🌑'] },
    'Athena, Goddess of War': { final: 'Athena the Invincible', images: ['🏛️', '⚔️', '🦉', '✨', '👑'] },
    'Zeus': { final: 'Zeus Almighty', images: ['⚡', '🌩️', '⛈️', '🌌', '👑'] },
    'Amaterasu': { final: 'Amaterasu Divine', images: ['🌸', '☀️', '✨', '🌟', '💫'] },
    'King Arthur': { final: 'King Arthur Legendary', images: ['👑', '⚔️', '🗡️', '🏰', '💎'] },
    'Emperor Marcus': { final: 'Emperor Marcus the Great', images: ['🦅', '👑', '⚔️', '🏛️', '💫'] },
    'Joan of Arc': { final: 'Joan of Arc Sanctified', images: ['⚔️', '🛡️', '✨', '👑', '💫'] },
    
    // UR Cards
    'SATAN': { final: 'SATAN ABSOLUTE', images: ['💀', '☠️', '👿', '🔥', '🌑'] },
    'LEVIATHAN': { final: 'LEVIATHAN PRIMORDIAL', images: ['🌊', '🐍', '🌀', '💀', '🌑'] },
    'BEELZEBUB': { final: 'BEELZEBUB SUPREME', images: ['🪰', '💀', '👿', '😈', '🌑'] },
    'ODIN, ALLFATHER': { final: 'ODIN ETERNAL', images: ['⚡', '🌩️', '⛈️', '🌌', '✨'] },
    'GABRIEL': { final: 'GABRIEL CELESTIAL', images: ['✨', '👼', '🌟', '💫', '🌌'] },
    'RA, SUN GOD': { final: 'RA ALMIGHTY', images: ['☀️', '🌟', '✨', '💫', '🌌'] },
    'EMPEROR DIVINE': { final: 'EMPEROR DIVINE IMMORTAL', images: ['👑', '⚔️', '✨', '💎', '🌟'] },
    'LEGENDARY HERO': { final: 'LEGENDARY HERO MYTHIC', images: ['🗡️', '⚔️', '👑', '✨', '💫'] },
    'BAHAMUT': { final: 'BAHAMUT PRIMORDIAL', images: ['🐲', '🐉', '💀', '🌋', '🌌'] },
    'TIAMAT': { final: 'TIAMAT CHAOS', images: ['🐉', '🐲', '🌊', '💀', '🌌'] }
};

// Card Database - Updated with proper realm-appropriate skills
const CardDatabase = [
    // ============ NORMAL CARDS (1 star) ============
    // Demons - High ATK, Low DEF
    { id: 1, name: 'Goblin Scout', rarity: 'N', type: 'demon', baseAtk: 120, baseDef: 60, baseHp: 180, skill: 'Dark Claw', image: '👺', desc: 'A lowly goblin serving the demon army.', maxLevel: 20, evolvesTo: null },
    { id: 4, name: 'Imp', rarity: 'N', type: 'demon', baseAtk: 130, baseDef: 50, baseHp: 170, skill: 'Soul Siphon', image: '👿', desc: 'A mischievous little demon.', maxLevel: 20, evolvesTo: null },
    
    // Gods - Balanced with healing
    { id: 2, name: 'Forest Sprite', rarity: 'N', type: 'god', baseAtk: 80, baseDef: 90, baseHp: 200, skill: 'Minor Heal', image: '🧚', desc: 'A gentle spirit of the forest.', maxLevel: 20, evolvesTo: null },
    { id: 5, name: 'Acolyte', rarity: 'N', type: 'god', baseAtk: 70, baseDef: 100, baseHp: 210, skill: 'Blessing', image: '🙏', desc: 'A devoted servant of light.', maxLevel: 20, evolvesTo: null },
    
    // Humans - High DEF, High HP
    { id: 3, name: 'Village Guard', rarity: 'N', type: 'man', baseAtk: 80, baseDef: 110, baseHp: 230, skill: 'Guard', image: '💂', desc: 'A loyal protector of the realm.', maxLevel: 20, evolvesTo: null },
    { id: 6, name: 'Militia', rarity: 'N', type: 'man', baseAtk: 85, baseDef: 105, baseHp: 220, skill: 'Quick Strike', image: '🧑‍🌾', desc: 'A farmer turned fighter.', maxLevel: 20, evolvesTo: null },
    
    // ============ RARE CARDS (2 stars) ============
    // Demons
    { id: 7, name: 'Dark Knight', rarity: 'R', type: 'demon', baseAtk: 280, baseDef: 150, baseHp: 380, skill: 'Shadow Strike', image: '🦇', desc: 'A fallen knight who pledged allegiance to darkness.', maxLevel: 40, evolvesTo: 13 },
    { id: 10, name: 'Vampire', rarity: 'R', type: 'demon', baseAtk: 300, baseDef: 130, baseHp: 350, skill: 'Life Drain', image: '🧛', desc: 'An ancient blood drinker.', maxLevel: 40, evolvesTo: null },
    { id: 31, name: 'Shadow Assassin', rarity: 'R', type: 'demon', baseAtk: 320, baseDef: 120, baseHp: 320, skill: 'Fear', image: '🗡️', desc: 'Strikes from the darkness without mercy.', maxLevel: 40, evolvesTo: null },
    
    // Gods
    { id: 8, name: 'Holy Priestess', rarity: 'R', type: 'god', baseAtk: 180, baseDef: 250, baseHp: 400, skill: 'Divine Heal', image: '👼', desc: 'A devoted servant of the divine light.', maxLevel: 40, evolvesTo: 14 },
    { id: 11, name: 'Valkyrie', rarity: 'R', type: 'god', baseAtk: 230, baseDef: 220, baseHp: 380, skill: 'Holy Smite', image: '⚔️', desc: 'A warrior maiden of the gods.', maxLevel: 40, evolvesTo: null },
    { id: 32, name: 'Sun Priest', rarity: 'R', type: 'god', baseAtk: 160, baseDef: 260, baseHp: 420, skill: 'Grace', image: '☀️', desc: 'Channels the power of the divine sun.', maxLevel: 40, evolvesTo: null },
    
    // Humans
    { id: 9, name: 'Royal Knight', rarity: 'R', type: 'man', baseAtk: 200, baseDef: 260, baseHp: 450, skill: 'Shield Bash', image: '🛡️', desc: 'An elite warrior of the kingdom.', maxLevel: 40, evolvesTo: 15 },
    { id: 12, name: 'Archer', rarity: 'R', type: 'man', baseAtk: 250, baseDef: 200, baseHp: 380, skill: 'Battle Cry', image: '🏹', desc: 'A skilled marksman of the realm.', maxLevel: 40, evolvesTo: null },
    { id: 33, name: 'Field Medic', rarity: 'R', type: 'man', baseAtk: 150, baseDef: 230, baseHp: 480, skill: 'First Aid', image: '⚕️', desc: 'Keeps the troops fighting.', maxLevel: 40, evolvesTo: null },
    
    // ============ SUPER RARE CARDS (3 stars) ============
    // Demons
    { id: 13, name: 'Demon Lord Bael', rarity: 'SR', type: 'demon', baseAtk: 550, baseDef: 300, baseHp: 750, skill: 'Hellfire', image: '😈', desc: 'A powerful demon lord commanding legions of darkness.', maxLevel: 60, evolvesTo: 19 },
    { id: 16, name: 'Succubus Queen', rarity: 'SR', type: 'demon', baseAtk: 580, baseDef: 280, baseHp: 700, skill: 'Charm', image: '💋', desc: 'The seductive queen of demons.', maxLevel: 60, evolvesTo: null },
    { id: 34, name: 'Abyssal Reaper', rarity: 'SR', type: 'demon', baseAtk: 600, baseDef: 250, baseHp: 680, skill: 'Blood Pact', image: '💀', desc: 'Harvests souls for the demon lords.', maxLevel: 60, evolvesTo: null },
    
    // Gods
    { id: 14, name: 'Archangel Michael', rarity: 'SR', type: 'god', baseAtk: 480, baseDef: 420, baseHp: 800, skill: 'Holy Judgment', image: '👼', desc: 'The commander of the heavenly host.', maxLevel: 60, evolvesTo: 20 },
    { id: 17, name: 'Phoenix', rarity: 'SR', type: 'god', baseAtk: 420, baseDef: 400, baseHp: 900, skill: 'Rebirth', image: '🔥', desc: 'The immortal fire bird.', maxLevel: 60, evolvesTo: null },
    { id: 35, name: 'Moon Goddess', rarity: 'SR', type: 'god', baseAtk: 400, baseDef: 450, baseHp: 850, skill: 'Resurrection', image: '🌙', desc: 'Mistress of the night sky.', maxLevel: 60, evolvesTo: null },
    
    // Humans  
    { id: 15, name: 'Dragon Slayer', rarity: 'SR', type: 'man', baseAtk: 500, baseDef: 380, baseHp: 880, skill: 'Dragon Fury', image: '🐉', desc: 'A legendary hero who has slain countless dragons.', maxLevel: 60, evolvesTo: 21 },
    { id: 18, name: 'Grand Paladin', rarity: 'SR', type: 'man', baseAtk: 400, baseDef: 500, baseHp: 920, skill: 'Phalanx', image: '⚜️', desc: 'The mightiest defender of the realm.', maxLevel: 60, evolvesTo: null },
    { id: 36, name: 'War General', rarity: 'SR', type: 'man', baseAtk: 450, baseDef: 450, baseHp: 900, skill: 'Rally', image: '🎖️', desc: 'Commands armies with brilliant tactics.', maxLevel: 60, evolvesTo: null },
    
    // ============ SUPER SUPER RARE CARDS (4 stars) ============
    // Demons
    { id: 19, name: 'Lucifer, Fallen One', rarity: 'SSR', type: 'demon', baseAtk: 980, baseDef: 550, baseHp: 1400, skill: 'Apocalypse', image: '🔥', desc: 'The morning star who fell from grace.', maxLevel: 80, evolvesTo: 25 },
    { id: 22, name: 'Cerberus', rarity: 'SSR', type: 'demon', baseAtk: 1000, baseDef: 500, baseHp: 1300, skill: 'Triple Fang', image: '🐕', desc: 'The three-headed guardian of hell.', maxLevel: 80, evolvesTo: null },
    { id: 37, name: 'Lilith, Mother of Demons', rarity: 'SSR', type: 'demon', baseAtk: 950, baseDef: 580, baseHp: 1350, skill: 'Soul Harvest', image: '🦇', desc: 'The first demon, mother of all.', maxLevel: 80, evolvesTo: null },
    
    // Gods
    { id: 20, name: 'Athena, Goddess of War', rarity: 'SSR', type: 'god', baseAtk: 850, baseDef: 800, baseHp: 1500, skill: 'Aegis Shield', image: '🏛️', desc: 'The divine warrior goddess of wisdom and war.', maxLevel: 80, evolvesTo: 26 },
    { id: 23, name: 'Zeus', rarity: 'SSR', type: 'god', baseAtk: 920, baseDef: 720, baseHp: 1450, skill: 'Thunder Strike', image: '⚡', desc: 'King of the Olympian gods.', maxLevel: 80, evolvesTo: null },
    { id: 38, name: 'Amaterasu', rarity: 'SSR', type: 'god', baseAtk: 800, baseDef: 850, baseHp: 1550, skill: 'Celestial Blessing', image: '🌸', desc: 'The radiant sun goddess.', maxLevel: 80, evolvesTo: null },
    
    // Humans
    { id: 21, name: 'King Arthur', rarity: 'SSR', type: 'man', baseAtk: 880, baseDef: 780, baseHp: 1600, skill: 'Excalibur', image: '👑', desc: 'The legendary king who united the realm.', maxLevel: 80, evolvesTo: 27 },
    { id: 24, name: 'Emperor Marcus', rarity: 'SSR', type: 'man', baseAtk: 800, baseDef: 880, baseHp: 1700, skill: 'United Front', image: '🦅', desc: 'The greatest emperor in human history.', maxLevel: 80, evolvesTo: null },
    { id: 39, name: 'Joan of Arc', rarity: 'SSR', type: 'man', baseAtk: 820, baseDef: 850, baseHp: 1650, skill: 'Impenetrable Wall', image: '⚔️', desc: 'The holy maiden who saved a nation.', maxLevel: 80, evolvesTo: null },
    
    // ============ ULTIMATE RARE CARDS (5 stars) ============
    // Demons
    { id: 25, name: 'SATAN', rarity: 'UR', type: 'demon', baseAtk: 1700, baseDef: 900, baseHp: 2500, skill: 'Eternal Darkness', image: '💀', desc: 'The lord of all demons.', maxLevel: 99, evolvesTo: null },
    { id: 29, name: 'LEVIATHAN', rarity: 'UR', type: 'demon', baseAtk: 1650, baseDef: 950, baseHp: 2600, skill: 'Tidal Wave', image: '🌊', desc: 'The ancient sea serpent.', maxLevel: 99, evolvesTo: null },
    { id: 40, name: 'BEELZEBUB', rarity: 'UR', type: 'demon', baseAtk: 1600, baseDef: 1000, baseHp: 2700, skill: 'Demonic Possession', image: '🪰', desc: 'Lord of the flies, prince of demons.', maxLevel: 99, evolvesTo: null },
    
    // Gods
    { id: 26, name: 'ODIN, ALLFATHER', rarity: 'UR', type: 'god', baseAtk: 1400, baseDef: 1350, baseHp: 2900, skill: 'Gungnir', image: '⚡', desc: 'The supreme deity who watches over all realms.', maxLevel: 99, evolvesTo: null },
    { id: 30, name: 'GABRIEL', rarity: 'UR', type: 'god', baseAtk: 1300, baseDef: 1400, baseHp: 3000, skill: 'Divine Light', image: '✨', desc: 'The messenger of the heavens.', maxLevel: 99, evolvesTo: null },
    { id: 41, name: 'RA, SUN GOD', rarity: 'UR', type: 'god', baseAtk: 1450, baseDef: 1300, baseHp: 2850, skill: 'Ragnarok', image: '☀️', desc: 'The ancient sun god of ultimate power.', maxLevel: 99, evolvesTo: null },
    
    // Humans
    { id: 27, name: 'EMPEROR DIVINE', rarity: 'UR', type: 'man', baseAtk: 1250, baseDef: 1500, baseHp: 3200, skill: 'Emperor\'s Decree', image: '👑', desc: 'The immortal emperor blessed by all gods.', maxLevel: 99, evolvesTo: null },
    { id: 42, name: 'LEGENDARY HERO', rarity: 'UR', type: 'man', baseAtk: 1350, baseDef: 1400, baseHp: 3100, skill: 'Last Stand', image: '🗡️', desc: 'The hero of a thousand battles.', maxLevel: 99, evolvesTo: null },
    
    // Dragons (Neutral - can synergize with any realm at reduced rate)
    { id: 28, name: 'BAHAMUT', rarity: 'UR', type: 'dragon', baseAtk: 1550, baseDef: 1250, baseHp: 3000, skill: 'Rage of Bahamut', image: '🐲', desc: 'The primordial dragon of destruction.', maxLevel: 99, evolvesTo: null },
    { id: 43, name: 'TIAMAT', rarity: 'UR', type: 'dragon', baseAtk: 1500, baseDef: 1300, baseHp: 3100, skill: 'Primal Roar', image: '🐉', desc: 'The five-headed dragon queen.', maxLevel: 99, evolvesTo: null }
];

// Story Chapters - HARDER DIFFICULTY (uses energy not stamina)
const StoryChapters = [
    {
        id: 1,
        name: 'Awakening',
        stages: [
            { name: 'The Beginning', stamina: 1, exp: 30, gold: 150, enemy: { name: 'Slime King', hp: 800, atk: 80, image: '🟢' }, story: 'You awaken in a mysterious land with no memory of your past...' },
            { name: 'First Battle', stamina: 1, exp: 50, gold: 200, enemy: { name: 'Goblin Warlord', hp: 1200, atk: 120, image: '👺' }, story: 'A goblin warlord attacks! Time to test your skills!' },
            { name: 'The Village', stamina: 2, exp: 80, gold: 300, enemy: { name: 'Bandit King', hp: 1800, atk: 180, image: '🗡️' }, story: 'You find a village under attack by a notorious bandit king.' }
        ]
    },
    {
        id: 2,
        name: 'The Dark Forest',
        stages: [
            { name: 'Into Darkness', stamina: 2, exp: 120, gold: 400, enemy: { name: 'Dire Wolf Alpha', hp: 2500, atk: 250, image: '🐺' }, story: 'You enter the cursed forest where darkness dwells...' },
            { name: 'The Witch', stamina: 2, exp: 180, gold: 500, enemy: { name: 'Witch Queen', hp: 3500, atk: 320, image: '🧙‍♀️' }, story: 'A dark witch queen blocks your path with powerful magic.' },
            { name: 'Forest Guardian', stamina: 3, exp: 250, gold: 700, enemy: { name: 'Ancient Treant', hp: 5000, atk: 280, image: '🌳' }, story: 'The ancient guardian of the forest awakens!' }
        ]
    },
    {
        id: 3,
        name: 'The Demon Gate',
        stages: [
            { name: 'Dark Portal', stamina: 3, exp: 300, gold: 800, enemy: { name: 'Demon General', hp: 6000, atk: 400, image: '👿' }, story: 'Demons pour from a dark portal torn in reality...' },
            { name: 'Demon Knight', stamina: 4, exp: 400, gold: 1000, enemy: { name: 'Chaos Knight', hp: 8000, atk: 500, image: '⚫' }, story: 'A powerful chaos knight challenges you!' },
            { name: 'Demon Lord', stamina: 5, exp: 600, gold: 2000, enemy: { name: 'Archdemon Malachar', hp: 12000, atk: 650, image: '😈' }, story: 'Face the Archdemon Malachar and seal the gate!' }
        ]
    },
    {
        id: 4,
        name: 'The Holy Mountain',
        stages: [
            { name: 'Ascent', stamina: 5, exp: 500, gold: 1500, enemy: { name: 'Stone Colossus', hp: 10000, atk: 550, image: '🗿' }, story: 'You climb the sacred mountain where gods once walked.' },
            { name: 'Temple Ruins', stamina: 6, exp: 700, gold: 2000, enemy: { name: 'Corrupted Seraph', hp: 15000, atk: 700, image: '😇' }, story: 'Ancient temple ruins hold dark secrets.' },
            { name: 'Divine Trial', stamina: 8, exp: 1500, gold: 5000, enemy: { name: 'BAHAMUT THE DESTROYER', hp: 50000, atk: 1200, image: '🐲' }, story: 'Face Bahamut himself in the ultimate divine trial! Only the worthy shall survive!' }
        ]
    }
];

// Clan Database (NPC Clans) - Changed from Guild
const ClanDatabase = [
    { id: 0, name: "Tyler's Vanguard", emblem: '⚔️', level: 99, members: 30, maxMembers: 30, power: 9999999, leader: 'Tyler', desc: 'The legendary founding clan', verified: true, isTop: true },
    { id: 1, name: 'Dragon Knights', emblem: '🐉', level: 15, members: 28, maxMembers: 30, power: 125000, leader: 'DragonMaster', desc: 'Elite warriors of the dragon order', verified: false },
    { id: 2, name: 'Holy Crusaders', emblem: '⚔️', level: 12, members: 25, maxMembers: 30, power: 98000, leader: 'Paladin', desc: 'Defenders of the sacred light', verified: false },
    { id: 3, name: 'Dark Legion', emblem: '💀', level: 18, members: 29, maxMembers: 30, power: 156000, leader: 'ShadowLord', desc: 'Masters of dark arts', verified: false },
    { id: 4, name: 'Phoenix Rising', emblem: '🔥', level: 10, members: 20, maxMembers: 30, power: 75000, leader: 'PhoenixKing', desc: 'Reborn from the ashes', verified: false },
    { id: 5, name: 'Celestial Order', emblem: '✨', level: 8, members: 15, maxMembers: 30, power: 52000, leader: 'StarGazer', desc: 'Guided by the stars', verified: false },
    { id: 6, name: 'Shadow Wolves', emblem: '🐺', level: 14, members: 27, maxMembers: 30, power: 112000, leader: 'AlphaWolf', desc: 'Hunt as a pack', verified: false },
    { id: 7, name: 'Mystic Sages', emblem: '🔮', level: 11, members: 22, maxMembers: 30, power: 89000, leader: 'ArchMage', desc: 'Seekers of ancient knowledge', verified: false }
];

// Keep GuildDatabase as alias for compatibility
const GuildDatabase = ClanDatabase;

// Tutorial Steps
const TutorialSteps = [
    {
        title: 'Welcome, Hero!',
        content: '<div class="text-5xl mb-4">⚔️</div><p class="text-gray-300">You have been chosen to restore balance to the realm of Bahamut!</p>',
        next: 'CONTINUE'
    },
    {
        title: 'The Three Realms',
        content: `
            <div class="flex justify-center gap-6 mb-4">
                <div class="text-center"><div class="text-4xl">👼</div><div class="text-xs text-blue-400">Gods</div></div>
                <div class="text-center"><div class="text-4xl">👤</div><div class="text-xs text-green-400">Humans</div></div>
                <div class="text-center"><div class="text-4xl">😈</div><div class="text-xs text-red-400">Demons</div></div>
            </div>
            <p class="text-gray-300">Three factions battle for supremacy. Choose your allies wisely!</p>
        `,
        next: 'CONTINUE'
    },
    {
        title: 'Card Rarity & Stars',
        content: `
            <div class="space-y-2 mb-4">
                <div class="flex items-center justify-between"><span class="text-gray-400">N (Normal)</span><span class="text-gray-400">★☆☆☆☆</span></div>
                <div class="flex items-center justify-between"><span class="text-blue-400">R (Rare)</span><span class="text-blue-400">★★☆☆☆</span></div>
                <div class="flex items-center justify-between"><span class="text-purple-400">SR (Super Rare)</span><span class="text-purple-400">★★★☆☆</span></div>
                <div class="flex items-center justify-between"><span class="text-yellow-400">SSR (Super Super Rare)</span><span class="text-yellow-400">★★★★☆</span></div>
                <div class="flex items-center justify-between"><span class="text-red-400">UR (Ultimate Rare)</span><span class="text-red-400">★★★★★</span></div>
            </div>
            <p class="text-gray-300">Higher rarity means more powerful cards!</p>
        `,
        next: 'CONTINUE'
    },
    {
        title: 'Enhance Your Cards',
        content: '<div class="text-5xl mb-4">⬆️</div><p class="text-gray-300">Use extra cards as materials to power up your favorites. Level up to unlock their true potential!</p>',
        next: 'CONTINUE'
    },
    {
        title: 'Evolution System',
        content: `
            <div class="text-5xl mb-4">🔮</div>
            <div class="flex justify-center gap-1 mb-3">
                <div class="w-4 h-4 rounded-full bg-amber-500 border border-amber-400"></div>
                <div class="w-4 h-4 rounded-full border border-gray-600"></div>
                <div class="w-4 h-4 rounded-full border border-gray-600"></div>
                <div class="w-4 h-4 rounded-full border border-gray-600"></div>
                <div class="w-4 h-4 rounded-full border border-gray-600"></div>
            </div>
            <p class="text-gray-300">Combine duplicate cards to evolve them! Each evolution fills a circle. Max level cards give bonus stats when evolved!</p>
        `,
        next: 'CONTINUE'
    },
    {
        title: 'Join a Guild',
        content: '<div class="text-5xl mb-4">🏛️</div><p class="text-gray-300">Team up with other players in guilds for epic battles and greater rewards!</p>',
        next: 'CONTINUE'
    },
    {
        title: 'Your First Cards',
        content: '<div class="text-5xl mb-4">🎁</div><p class="text-gray-300">As a welcome gift, receive your starter cards and begin your journey!</p>',
        next: 'CLAIM REWARD'
    }
];
