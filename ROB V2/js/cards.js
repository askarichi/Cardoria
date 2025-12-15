/* ============================================
   CARD FUNCTIONS
   ============================================ */

// Get evolved card name based on evolution count
function getEvolvedName(baseName, evolved) {
    if (!evolved || evolved === 0) return baseName;
    
    const evoData = EvolutionNames[baseName];
    
    if (evolved >= 4 && evoData && evoData.final) {
        return evoData.final;
    }
    
    return baseName + '+'.repeat(evolved);
}

// Get evolved card image based on evolution count
function getEvolvedImage(baseName, baseImage, evolved) {
    if (!evolved || evolved === 0) return baseImage;
    
    const evoData = EvolutionNames[baseName];
    
    if (evoData && evoData.images && evoData.images[evolved]) {
        return evoData.images[evolved];
    }
    
    return baseImage;
}

// Calculate card stats based on level and evolution
function calculateCardStats(card) {
    const levelBonus = 1 + (card.level - 1) * 0.1;
    const evolveBonus = 1 + (card.evolved || 0) * 0.25;
    
    // Bonus for evolving at max level
    const maxLevelBonus = card.evolvedAtMax ? 1.1 : 1;
    
    return {
        atk: Math.floor(card.baseAtk * levelBonus * evolveBonus * maxLevelBonus),
        def: Math.floor(card.baseDef * levelBonus * evolveBonus * maxLevelBonus),
        hp: Math.floor(card.baseHp * levelBonus * evolveBonus * maxLevelBonus)
    };
}

// Calculate preview stats for evolution
function calculateEvolvedStats(card1, card2) {
    // The result takes the better card as base
    const betterCard = card1.level >= card2.level ? card1 : card2;
    const newEvolved = (betterCard.evolved || 0) + 1;
    
    // Check if both are max level for bonus
    const baseCardData = CardDatabase.find(c => c.id === card1.id);
    const maxLevel = baseCardData?.maxLevel || 99;
    const bothMaxLevel = card1.level >= maxLevel && card2.level >= maxLevel;
    
    const levelBonus = 1 + (betterCard.level - 1) * 0.1;
    const evolveBonus = 1 + newEvolved * 0.25;
    const maxLevelBonus = (betterCard.evolvedAtMax || bothMaxLevel) ? 1.1 : 1;
    
    return {
        atk: Math.floor(betterCard.baseAtk * levelBonus * evolveBonus * maxLevelBonus),
        def: Math.floor(betterCard.baseDef * levelBonus * evolveBonus * maxLevelBonus),
        hp: Math.floor(betterCard.baseHp * levelBonus * evolveBonus * maxLevelBonus),
        evolved: newEvolved,
        bothMaxLevel: bothMaxLevel
    };
}

// Get EXP needed for next level
function getExpToLevel(level, rarity) {
    const baseExp = {
        'N': 50,
        'R': 100,
        'SR': 200,
        'SSR': 400,
        'UR': 800
    };
    return (baseExp[rarity] || 100) * level;
}

// Get a random card based on rarity rates
function getRandomCard(guaranteedRarity = null) {
    let rarity = guaranteedRarity;
    
    if (!rarity) {
        const roll = Math.random() * 100;
        if (roll < 1) rarity = 'UR';
        else if (roll < 5) rarity = 'SSR';
        else if (roll < 15) rarity = 'SR';
        else if (roll < 40) rarity = 'R';
        else rarity = 'N';
    }
    
    const pool = CardDatabase.filter(c => c.rarity === rarity);
    const baseCard = pool[Math.floor(Math.random() * pool.length)];
    
    const card = {
        ...baseCard,
        uid: Date.now() + Math.random(),
        level: 1,
        exp: 0,
        evolved: 0,
        evolvedAtMax: false
    };
    
    const stats = calculateCardStats(card);
    card.atk = stats.atk;
    card.def = stats.def;
    card.hp = stats.hp;
    
    return card;
}

// Create card HTML element
function createCardElement(card, options = {}) {
    const {
        showStats = true,
        size = 'normal',
        selectable = false,
        selected = false,
        showEvoCircles = true
    } = options;
    
    const sizeClasses = {
        small: 'card-small',
        normal: 'card-normal',
        large: 'card-large'
    };
    
    const fontSizes = {
        small: 'text-[8px]',
        normal: 'text-[10px]',
        large: 'text-sm'
    };
    
    const iconSizes = {
        small: 'text-xl',
        normal: 'text-3xl',
        large: 'text-5xl'
    };
    
    const stats = calculateCardStats(card);
    const stars = generateStarsHTML(card.rarity, size);
    const evoCircles = showEvoCircles ? generateEvoCirclesHTML(card.evolved || 0, 4, size) : '';
    
    const glowClass = card.rarity === 'UR' ? 'card-glow-ur' : card.rarity === 'SSR' ? 'card-glow-ssr' : '';
    
    // Get realm indicator
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️', dragon: '🐲' }[card.type] || '';
    
    // Get base name from database for evolution lookups
    const baseCardData = CardDatabase.find(c => c.id === card.id);
    const baseName = baseCardData?.name || card.name;
    const baseImage = baseCardData?.image || card.image;
    
    // Get evolved name and image
    const displayName = getEvolvedName(baseName, card.evolved || 0);
    const displayImage = getEvolvedImage(baseName, baseImage, card.evolved || 0);
    
    return `
        <div class="card ${sizeClasses[size]} ${selectable ? 'selectable-card' : ''} ${selected ? 'selected' : ''} ${glowClass}" data-card-uid="${card.uid}">
            <div class="card-display rarity-${card.rarity}">
                <div class="card-header">
                    ${stars}
                    ${evoCircles}
                </div>
                <div class="card-image ${iconSizes[size]}">${displayImage}</div>
                <div class="card-info">
                    <div class="${fontSizes[size]} card-name" style="color: ${getRarityColor(card.rarity)}">${displayName}</div>
                    ${showStats ? `
                        <div class="${fontSizes[size]} text-gray-300">Lv.${card.level}</div>
                        <div class="card-stats ${fontSizes[size]}">
                            <span class="stat-atk">⚔${stats.atk}</span>
                            <span class="stat-def">🛡${stats.def}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="card-realm-badge ${fontSizes[size]}">${realmEmoji}</div>
            </div>
        </div>
    `;
}

// Show card detail modal
function showCardDetail(card) {
    const stats = calculateCardStats(card);
    const baseCard = CardDatabase.find(c => c.id === card.id);
    const maxLevel = baseCard?.maxLevel || 99;
    const expNeeded = getExpToLevel(card.level, card.rarity);
    const canEvolve = baseCard?.evolvesTo || card.evolved < 4;
    
    const stars = generateStarsHTML(card.rarity, 'large');
    const evoCircles = generateEvoCirclesHTML(card.evolved || 0, 4, 'large');
    
    // Get evolved name and image
    const baseName = baseCard?.name || card.name;
    const baseImage = baseCard?.image || card.image;
    const displayName = getEvolvedName(baseName, card.evolved || 0);
    const displayImage = getEvolvedImage(baseName, baseImage, card.evolved || 0);
    
    // Get skill info
    const skillData = SkillDatabase[card.skill] || { desc: 'No special ability', triggerChance: 0, type: 'none', power: 0 };
    let triggerPercent = skillData.triggerChance * 100;
    
    // Check if card matches player realm
    const matchesRealm = card.type === GameState.player.realm;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️', dragon: '🐲' }[card.type] || '❓';
    const realmName = { demon: 'Demon', god: 'God', man: 'Human', dragon: 'Dragon' }[card.type] || 'Unknown';
    
    // Calculate boosted trigger chance if realm matches
    if (matchesRealm) {
        triggerPercent *= 1.2; // +20% trigger chance for matching realm
    }
    if (skillData.realmAffinity === GameState.player.realm) {
        triggerPercent *= 1.15; // Additional +15% for skill affinity
    }
    triggerPercent = Math.min(triggerPercent, 25); // Cap at 25%
    
    // Get skill type display
    const skillTypeDisplay = {
        'damage': '💥 Damage',
        'heal': '💚 Heal',
        'heal_all': '💚 Team Heal',
        'lifesteal': '🧛 Lifesteal',
        'buff_atk': '⚔️ ATK Buff',
        'buff_def': '🛡️ DEF Buff',
        'buff_all': '✨ All Buff',
        'debuff_atk': '⬇️ ATK Debuff',
        'debuff_def': '⬇️ DEF Debuff',
        'debuff_all': '☠️ All Debuff',
        'counter': '🔄 Counter',
        'team_damage': '👥 Team Attack',
        'desperation': '💢 Desperation',
        'sacrifice_damage': '💀 Sacrifice',
        'random_buff': '🎲 Random Buff',
        'steal_buff': '😈 Steal Power',
        'none': '❌ None'
    }[skillData.type] || skillData.type;
    
    // Check deck status
    const inAttackDeck = GameState.player.attackDeck.includes(card.uid);
    const inDefenseDeck = GameState.player.defenseDeck.includes(card.uid);
    const deckStatus = inAttackDeck && inDefenseDeck ? 'In Attack & Defense Deck' 
        : inAttackDeck ? 'In Attack Deck ⚔️' 
        : inDefenseDeck ? 'In Defense Deck 🛡️' 
        : null;
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-5xl mb-2" style="filter: drop-shadow(0 0 10px ${getRarityColor(card.rarity)});">${displayImage}</div>
            ${stars}
            ${evoCircles}
            
            <div class="text-xl font-bold mt-2" style="color: ${getRarityColor(card.rarity)}">${displayName}</div>
            <div class="text-sm text-gray-400 mb-1">${card.rarity} | Lv.${card.level}/${maxLevel}</div>
            <div class="text-xs mb-2 ${matchesRealm ? 'text-amber-400' : 'text-gray-500'}">
                ${realmEmoji} ${realmName} ${matchesRealm ? '⚡ (Realm Synergy!)' : ''}
            </div>
            
            ${deckStatus ? `
                <div class="text-xs mb-3 px-2 py-1 rounded-full inline-block ${inAttackDeck && inDefenseDeck ? 'bg-purple-600/30 text-purple-300' : inAttackDeck ? 'bg-red-600/30 text-red-300' : 'bg-blue-600/30 text-blue-300'}">
                    ${deckStatus}
                </div>
            ` : '<div class="text-xs mb-3 text-gray-600">Not in any deck</div>'}
            
            <div class="mb-3">
                <div class="text-xs text-gray-400 mb-1">EXP: ${card.exp || 0}/${expNeeded}</div>
                <div class="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-green-500 to-green-400" style="width: ${((card.exp || 0) / expNeeded) * 100}%"></div>
                </div>
            </div>
            
            <div class="grid grid-cols-3 gap-2 mb-3">
                <div class="bg-red-900/30 rounded-lg p-2">
                    <div class="text-red-400 text-xs">ATK</div>
                    <div class="text-lg font-bold">${stats.atk}</div>
                </div>
                <div class="bg-blue-900/30 rounded-lg p-2">
                    <div class="text-blue-400 text-xs">DEF</div>
                    <div class="text-lg font-bold">${stats.def}</div>
                </div>
                <div class="bg-green-900/30 rounded-lg p-2">
                    <div class="text-green-400 text-xs">HP</div>
                    <div class="text-lg font-bold">${stats.hp}</div>
                </div>
            </div>
            
            <div class="bg-purple-900/30 rounded-lg p-3 mb-3 text-left">
                <div class="flex justify-between items-center mb-1">
                    <span class="text-purple-400 text-xs font-bold">SKILL</span>
                    <span class="text-xs ${triggerPercent >= 5 ? 'text-green-400' : triggerPercent >= 3 ? 'text-amber-400' : 'text-gray-400'}">${triggerPercent > 0 ? triggerPercent.toFixed(1) : 0}% trigger</span>
                </div>
                <div class="font-bold text-amber-400">${card.skill}</div>
                <div class="text-xs text-gray-400 mt-1">${skillData.desc}</div>
                
                <div class="flex flex-wrap gap-2 mt-2">
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 text-gray-300">${skillTypeDisplay}</span>
                    ${skillData.power > 0 ? `
                        <span class="text-[10px] px-2 py-0.5 rounded-full ${
                            skillData.type.includes('damage') || skillData.type === 'lifesteal' ? 'bg-red-900/50 text-red-300' : 
                            skillData.type.includes('heal') ? 'bg-green-900/50 text-green-300' : 
                            'bg-blue-900/50 text-blue-300'
                        }">
                            Power: ${skillData.power}
                        </span>
                    ` : ''}
                    ${skillData.element ? `
                        <span class="text-[10px] px-2 py-0.5 rounded-full bg-purple-900/50 text-purple-300">
                            ${skillData.element}
                        </span>
                    ` : ''}
                </div>
                
                ${matchesRealm ? `
                    <div class="text-[10px] text-green-400 mt-2">⚡ +20% trigger chance (realm match)</div>
                ` : ''}
                ${skillData.realmAffinity === GameState.player.realm ? `
                    <div class="text-[10px] text-amber-400">✨ +15% trigger & +10% power (skill affinity)</div>
                ` : ''}
            </div>
            
            <div class="text-xs text-gray-400 italic mb-3">"${card.desc}"</div>
            
            ${card.evolvedAtMax ? '<div class="text-xs text-green-400 mb-2">✨ Evolved at Max Level (+10% stats)</div>' : ''}
            
            <div class="grid grid-cols-2 gap-2 mt-3">
                <button class="game-btn-green py-2 rounded-lg" onclick="goToEnhanceWithCard('${card.uid}')">
                    <div class="text-sm font-bold">⬆️ ENHANCE</div>
                </button>
                ${canEvolve ? `
                    <button class="game-btn-purple py-2 rounded-lg" onclick="goToEvolveWithCard('${card.uid}')">
                        <div class="text-sm font-bold">🔮 EVOLVE</div>
                    </button>
                ` : `
                    <button class="game-btn py-2 rounded-lg opacity-50" disabled>
                        <div class="text-sm font-bold">🔮 EVOLVE</div>
                    </button>
                `}
            </div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Navigate to evolve screen with a specific card selected
function goToEvolveWithCard(uid) {
    $('cardModal').classList.add('hidden');
    GameState.evolveState.card1 = getCardByUid(uid);
    GameState.evolveState.card2 = null;
    switchTab('more');
    setTimeout(() => renderEvolve(), 100);
}

// Navigate to enhance screen with a specific card selected as base
function goToEnhanceWithCard(uid) {
    $('cardModal').classList.add('hidden');
    GameState.enhanceState.baseCard = getCardByUid(uid);
    GameState.enhanceState.materials = [];
    switchTab('enhance');
    setTimeout(() => renderEnhance(), 100);
}

// Attach click listeners to card elements
function attachCardListeners() {
    $$('.card:not(.selectable-card)').forEach(el => {
        el.addEventListener('click', () => {
            const card = getCardByUid(el.dataset.cardUid);
            if (card) showCardDetail(card);
        });
    });
}

// Sort cards by rarity and level
function sortCards(cards) {
    const rarityOrder = { 'UR': 0, 'SSR': 1, 'SR': 2, 'R': 3, 'N': 4 };
    return [...cards].sort((a, b) => {
        if (rarityOrder[a.rarity] !== rarityOrder[b.rarity]) {
            return rarityOrder[a.rarity] - rarityOrder[b.rarity];
        }
        return b.level - a.level;
    });
}
