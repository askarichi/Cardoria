/* ============================================
   DECK BUILDING SYSTEM
   ============================================ */

const MAX_DECK_SIZE = 5;

// Render Deck Building Screen
function renderDeckBuilder() {
    const { attackDeck, defenseDeck, realm } = GameState.player;
    const currentDeck = GameState.deckBuildState.currentDeck;
    
    const attackCards = attackDeck.map(uid => getCardByUid(uid)).filter(c => c);
    const defenseCards = defenseDeck.map(uid => getCardByUid(uid)).filter(c => c);
    
    const attackPower = calculateDeckPower(attackCards);
    const defensePower = calculateDeckPower(defenseCards);
    
    const attackSynergy = calculateRealmSynergy(attackCards);
    const defenseSynergy = calculateRealmSynergy(defenseCards);
    
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[realm] || '❓';
    const realmName = { demon: 'Demon', god: 'God', man: 'Human' }[realm] || 'Unknown';
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <div class="flex justify-between items-center mb-3">
                <h2 class="text-xl font-bold text-amber-400 title-text">🛡️ Deck Builder</h2>
                <div class="text-xs bg-gray-800 px-2 py-1 rounded-full">
                    ${realmEmoji} <span class="text-amber-400">${realmName} Realm</span>
                </div>
            </div>
            
            <!-- Deck Type Tabs -->
            <div class="flex gap-2 mb-4">
                <button class="tab-btn flex-1 py-2 ${currentDeck === 'attack' ? 'active' : ''}" onclick="switchDeckType('attack')">
                    <span class="text-lg">⚔️</span>
                    <span class="font-bold">Attack Deck</span>
                </button>
                <button class="tab-btn flex-1 py-2 ${currentDeck === 'defense' ? 'active' : ''}" onclick="switchDeckType('defense')">
                    <span class="text-lg">🛡️</span>
                    <span class="font-bold">Defense Deck</span>
                </button>
            </div>
            
            <!-- Deck Stats Summary -->
            <div class="grid grid-cols-2 gap-2 mb-4">
                <div class="panel ${currentDeck === 'attack' ? 'ring-2 ring-red-500' : ''}" style="border-color: rgba(239,68,68,0.5);">
                    <div class="text-center">
                        <div class="text-red-400 text-xs font-bold mb-1">⚔️ ATTACK DECK</div>
                        <div class="text-lg font-bold text-white">${attackCards.length}/${MAX_DECK_SIZE}</div>
                        <div class="text-xs text-red-300">Power: ${formatNumber(attackPower)}</div>
                        <div class="text-[10px] ${attackSynergy >= 80 ? 'text-green-400' : attackSynergy >= 50 ? 'text-amber-400' : 'text-gray-400'}">
                            ⚡ ${attackSynergy}% Synergy
                        </div>
                    </div>
                </div>
                <div class="panel ${currentDeck === 'defense' ? 'ring-2 ring-blue-500' : ''}" style="border-color: rgba(59,130,246,0.5);">
                    <div class="text-center">
                        <div class="text-blue-400 text-xs font-bold mb-1">🛡️ DEFENSE DECK</div>
                        <div class="text-lg font-bold text-white">${defenseCards.length}/${MAX_DECK_SIZE}</div>
                        <div class="text-xs text-blue-300">Power: ${formatNumber(defensePower)}</div>
                        <div class="text-[10px] ${defenseSynergy >= 80 ? 'text-green-400' : defenseSynergy >= 50 ? 'text-amber-400' : 'text-gray-400'}">
                            ⚡ ${defenseSynergy}% Synergy
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Synergy Bonuses Display -->
            ${(() => {
                const currentCards = currentDeck === 'attack' ? attackCards : defenseCards;
                const synergy = calculateDetailedSynergy(currentCards);
                if (synergy.bonuses.length > 0) {
                    return `
                        <div class="panel mb-3 bg-gray-800/30" style="border-color: rgba(168,85,247,0.3);">
                            <div class="text-[10px] font-bold text-purple-400 mb-1">⚡ SYNERGY BONUSES</div>
                            <div class="flex flex-wrap gap-1">
                                ${synergy.bonuses.map(b => `
                                    <span class="text-[9px] px-2 py-0.5 rounded-full bg-gray-700/50 ${b.color}">
                                        ${b.name}: ${b.value}
                                    </span>
                                `).join('')}
                            </div>
                            <div class="text-[9px] text-gray-400 mt-1">Total: ${synergy.totalBonus >= 0 ? '+' : ''}${synergy.totalBonus}% power bonus</div>
                        </div>
                    `;
                }
                return '';
            })()}
            
            <!-- Current Deck Display -->
            <div class="panel mb-4" style="border-color: ${currentDeck === 'attack' ? 'rgba(239,68,68,0.5)' : 'rgba(59,130,246,0.5)'};">
                <div class="panel-header ${currentDeck === 'attack' ? 'text-red-400' : 'text-blue-400'}">
                    ${currentDeck === 'attack' ? '⚔️ Attack Deck' : '🛡️ Defense Deck'}
                    <span class="text-xs text-gray-400">(Tap to remove)</span>
                </div>
                <div class="deck-cards">
                    ${renderCurrentDeck(currentDeck === 'attack' ? attackCards : defenseCards)}
                </div>
            </div>
            
            <!-- Info Box -->
            <div class="panel mb-4 bg-gray-800/50">
                <div class="text-xs text-gray-300">
                    ${currentDeck === 'attack' 
                        ? '💡 <span class="text-red-400">Attack Deck</span> is used when YOU attack other players in PvP battles.'
                        : '💡 <span class="text-blue-400">Defense Deck</span> protects you when OTHER players attack you while you\'re away.'}
                </div>
            </div>
            
            <!-- Available Cards -->
            <div class="panel">
                <div class="panel-header">
                    Available Cards
                    <span class="text-xs text-gray-400">(Tap to add)</span>
                </div>
                <div class="card-grid max-h-64 overflow-y-auto">
                    ${renderAvailableCards(currentDeck)}
                </div>
            </div>
            
            <!-- Quick Actions -->
            <div class="grid grid-cols-2 gap-2 mt-4">
                <button class="game-btn py-2 rounded-lg text-sm" onclick="autoFillDeck()">
                    ✨ Auto-Fill Best
                </button>
                <button class="game-btn-red py-2 rounded-lg text-sm" onclick="clearCurrentDeck()">
                    🗑️ Clear Deck
                </button>
            </div>
        </div>
    `;
}

// Switch between attack and defense deck editing
function switchDeckType(type) {
    GameState.deckBuildState.currentDeck = type;
    renderDeckBuilder();
}

// Render current deck cards
function renderCurrentDeck(cards) {
    if (cards.length === 0) {
        return `
            <div class="text-center text-gray-500 py-6 w-full">
                <div class="text-4xl mb-2">📭</div>
                <div class="text-sm font-medium">No cards in deck</div>
                <div class="text-xs opacity-70">Tap cards below to add them</div>
            </div>
        `;
    }
    
    return cards.map((card, index) => `
        <div class="deck-card-slot" onclick="removeFromDeck('${card.uid}')">
            ${createCardElement(card, { size: 'small', showStats: true })}
            <div class="deck-card-remove">×</div>
            <div class="deck-card-number">${index + 1}</div>
        </div>
    `).join('');
}

// Render available cards for selection
function renderAvailableCards(deckType) {
    const currentDeckUids = deckType === 'attack' 
        ? GameState.player.attackDeck 
        : GameState.player.defenseDeck;
    
    const otherDeckUids = deckType === 'attack' 
        ? GameState.player.defenseDeck 
        : GameState.player.attackDeck;
    
    const playerRealm = GameState.player.realm;
    
    // Get all cards not in current deck, prioritize realm matches
    let availableCards = sortCards(GameState.cards).filter(c => !currentDeckUids.includes(c.uid));
    
    // Sort to show realm matches first
    availableCards = availableCards.sort((a, b) => {
        const aMatch = a.type === playerRealm ? 1 : 0;
        const bMatch = b.type === playerRealm ? 1 : 0;
        if (aMatch !== bMatch) return bMatch - aMatch;
        return 0; // Keep original rarity sort
    });
    
    if (availableCards.length === 0) {
        return `
            <div class="col-span-4 text-center text-gray-500 py-4">
                <div class="text-2xl mb-2">🎴</div>
                <div class="text-sm">No more cards available</div>
            </div>
        `;
    }
    
    return availableCards.map(card => {
        const inOtherDeck = otherDeckUids.includes(card.uid);
        const deckFull = currentDeckUids.length >= MAX_DECK_SIZE;
        const isDisabled = deckFull;
        const matchesRealm = card.type === playerRealm;
        
        return `
            <div class="available-card-slot ${isDisabled ? 'disabled' : ''} ${matchesRealm ? 'realm-match' : ''}" 
                 onclick="${isDisabled ? '' : `addToDeck('${card.uid}')`}">
                ${createCardElement(card, { size: 'small', showStats: true })}
                ${matchesRealm ? '<div class="realm-match-badge">⚡</div>' : ''}
                ${inOtherDeck ? `<div class="other-deck-badge">In ${deckType === 'attack' ? 'DEF' : 'ATK'}</div>` : ''}
            </div>
        `;
    }).join('');
}

// Add card to current deck
function addToDeck(uid) {
    const currentDeck = GameState.deckBuildState.currentDeck;
    const deckArray = currentDeck === 'attack' ? GameState.player.attackDeck : GameState.player.defenseDeck;
    
    if (deckArray.length >= MAX_DECK_SIZE) {
        showDialog('Deck Full', `Your ${currentDeck} deck can only hold ${MAX_DECK_SIZE} cards!`, '⚠️');
        return;
    }
    
    if (!deckArray.includes(uid)) {
        deckArray.push(uid);
        saveGame();
        vibrate(30);
        renderDeckBuilder();
    }
}

// Remove card from current deck
function removeFromDeck(uid) {
    const currentDeck = GameState.deckBuildState.currentDeck;
    const deckArray = currentDeck === 'attack' ? GameState.player.attackDeck : GameState.player.defenseDeck;
    
    const index = deckArray.indexOf(uid);
    if (index >= 0) {
        deckArray.splice(index, 1);
        saveGame();
        vibrate(30);
        renderDeckBuilder();
    }
}

// Auto-fill deck with best cards
function autoFillDeck() {
    const currentDeck = GameState.deckBuildState.currentDeck;
    const deckArray = currentDeck === 'attack' ? GameState.player.attackDeck : GameState.player.defenseDeck;
    
    // Clear current deck
    deckArray.length = 0;
    
    // Sort cards by power (ATK for attack deck, DEF for defense deck)
    const sortedCards = [...GameState.cards].sort((a, b) => {
        const statsA = calculateCardStats(a);
        const statsB = calculateCardStats(b);
        
        if (currentDeck === 'attack') {
            return statsB.atk - statsA.atk;
        } else {
            return statsB.def - statsA.def;
        }
    });
    
    // Add top cards up to max
    sortedCards.slice(0, MAX_DECK_SIZE).forEach(card => {
        deckArray.push(card.uid);
    });
    
    saveGame();
    vibrate([30, 50, 30]);
    
    showDialog('Deck Auto-Filled', `Added the ${MAX_DECK_SIZE} best cards for ${currentDeck}!`, '✨');
    renderDeckBuilder();
}

// Clear current deck
function clearCurrentDeck() {
    const currentDeck = GameState.deckBuildState.currentDeck;
    
    if (currentDeck === 'attack') {
        GameState.player.attackDeck = [];
    } else {
        GameState.player.defenseDeck = [];
    }
    
    saveGame();
    vibrate(30);
    renderDeckBuilder();
}

// Calculate total deck power with complex realm synergy
function calculateDeckPower(cards) {
    if (cards.length === 0) return 0;
    
    const playerRealm = GameState.player.realm;
    const realmBonus = RealmBonuses[playerRealm] || { atk: 1, def: 1, hp: 1 };
    
    let basePower = 0;
    let realmMatchCount = 0;
    const realmCounts = {};
    
    // Count cards by realm and calculate base power
    cards.forEach(card => {
        const stats = calculateCardStats(card);
        basePower += stats.atk + stats.def + Math.floor(stats.hp / 10);
        
        // Count realm matches
        realmCounts[card.type] = (realmCounts[card.type] || 0) + 1;
        if (card.type === playerRealm) {
            realmMatchCount++;
        }
    });
    
    // Calculate synergy bonuses
    let synergyMultiplier = 1.0;
    
    // 1. Cards matching player's realm: +5% per card
    synergyMultiplier += realmMatchCount * SynergyBonuses.PLAYER_REALM_MATCH;
    
    // 2. Full player realm team bonus: +25%
    if (realmMatchCount === cards.length && cards.length >= 3) {
        synergyMultiplier += SynergyBonuses.FULL_PLAYER_REALM;
    }
    
    // 3. Same realm pairs bonus: +3% per pair
    Object.values(realmCounts).forEach(count => {
        if (count >= 2) {
            const pairs = Math.floor(count / 2);
            synergyMultiplier += pairs * SynergyBonuses.SAME_REALM_PAIR;
        }
    });
    
    // 4. Full same-realm team (all 5 same realm): +15%
    const dominantRealm = Object.entries(realmCounts).find(([r, c]) => c === cards.length);
    if (dominantRealm && cards.length >= 3) {
        synergyMultiplier += SynergyBonuses.FULL_REALM_TEAM;
    }
    
    // 5. Mixed realm penalty: -5% if 3+ different realms
    if (Object.keys(realmCounts).length >= 3) {
        synergyMultiplier += SynergyBonuses.DUAL_REALM_PENALTY;
    }
    
    // Dragons count as 50% synergy with any realm
    if (realmCounts['dragon']) {
        synergyMultiplier += realmCounts['dragon'] * 0.025; // Half of normal bonus
    }
    
    return Math.floor(basePower * synergyMultiplier);
}

// Calculate detailed synergy info for display
function calculateDetailedSynergy(cards) {
    if (cards.length === 0) return { percent: 0, bonuses: [], totalBonus: 0 };
    
    const playerRealm = GameState.player.realm;
    const bonuses = [];
    let totalBonus = 0;
    
    // Count realms
    const realmCounts = {};
    let playerRealmCount = 0;
    
    cards.forEach(card => {
        realmCounts[card.type] = (realmCounts[card.type] || 0) + 1;
        if (card.type === playerRealm) playerRealmCount++;
    });
    
    // Player realm match bonus
    if (playerRealmCount > 0) {
        const bonus = playerRealmCount * 5;
        totalBonus += bonus;
        bonuses.push({ name: `${playerRealmCount}x ${playerRealm} cards`, value: `+${bonus}%`, color: 'text-green-400' });
    }
    
    // Full player realm
    if (playerRealmCount === cards.length && cards.length >= 3) {
        totalBonus += 25;
        bonuses.push({ name: 'Full realm team!', value: '+25%', color: 'text-amber-400' });
    }
    
    // Same realm pairs
    Object.entries(realmCounts).forEach(([realm, count]) => {
        if (count >= 2) {
            const pairs = Math.floor(count / 2);
            const bonus = pairs * 3;
            totalBonus += bonus;
            bonuses.push({ name: `${realm} pairs`, value: `+${bonus}%`, color: 'text-blue-400' });
        }
    });
    
    // Mixed penalty
    if (Object.keys(realmCounts).length >= 3) {
        totalBonus -= 5;
        bonuses.push({ name: 'Mixed realms', value: '-5%', color: 'text-red-400' });
    }
    
    return {
        percent: Math.min(100, Math.max(0, totalBonus + 50)), // Base 50% + bonuses
        bonuses: bonuses,
        totalBonus: totalBonus,
        playerRealmCount: playerRealmCount,
        totalCards: cards.length
    };
}

// Calculate realm synergy percentage (simplified for display)
function calculateRealmSynergy(cards) {
    if (!GameState.player.realm || cards.length === 0) return 0;
    const synergy = calculateDetailedSynergy(cards);
    return synergy.percent;
}

// Get attack deck cards
function getAttackDeck() {
    return GameState.player.attackDeck
        .map(uid => getCardByUid(uid))
        .filter(c => c);
}

// Get defense deck cards
function getDefenseDeck() {
    return GameState.player.defenseDeck
        .map(uid => getCardByUid(uid))
        .filter(c => c);
}

// Calculate combined deck stats for battle with realm bonuses and skill synergies
function calculateDeckBattleStats(cards) {
    let totalAtk = 0;
    let totalDef = 0;
    let totalHp = 0;
    let skills = [];
    let realmMatchCount = 0;
    const playerRealm = GameState.player.realm;
    const realmBonus = RealmBonuses[playerRealm] || { atk: 1, def: 1, hp: 1, skillBoost: 1 };
    
    // Get detailed synergy info
    const synergy = calculateDetailedSynergy(cards);
    
    cards.forEach(card => {
        const stats = calculateCardStats(card);
        totalAtk += stats.atk;
        totalDef += stats.def;
        totalHp += stats.hp;
        
        // Collect skills with boosted trigger chances based on synergy
        if (card.skill && card.skill !== 'None') {
            const skillData = SkillDatabase[card.skill];
            if (skillData) {
                let triggerChance = skillData.triggerChance || 0;
                let power = skillData.power || 0;
                
                // Boost skill if card matches player realm
                if (card.type === playerRealm) {
                    triggerChance *= 1.2; // +20% trigger chance
                    power = Math.floor(power * (realmBonus.skillBoost || 1));
                }
                
                // Extra boost if skill's realm affinity matches player realm
                if (skillData.realmAffinity === playerRealm) {
                    triggerChance *= 1.15; // Additional +15% trigger chance
                    power = Math.floor(power * 1.1); // +10% power
                }
                
                // Full synergy team gets skill boost
                if (synergy.playerRealmCount === cards.length && cards.length >= 3) {
                    triggerChance *= 1.25; // +25% trigger chance for full realm team
                }
                
                // God realm healing boost
                if (realmBonus.healBoost && (skillData.type === 'heal' || skillData.type === 'heal_all')) {
                    power = Math.floor(power * realmBonus.healBoost);
                }
                
                // Human counter chance
                if (realmBonus.counterChance && skillData.type === 'counter') {
                    triggerChance *= 1.5; // Humans get better counter chances
                }
                
                // Demon crit bonus for damage skills
                if (realmBonus.critChance && skillData.type === 'damage') {
                    // Demons have higher crit chance on damage skills
                    triggerChance *= 1.1;
                }
                
                skills.push({ 
                    name: card.skill, 
                    card: card.name,
                    cardImage: card.image,
                    type: skillData.type,
                    power: power,
                    triggerChance: Math.min(triggerChance, 0.25), // Cap at 25%
                    element: skillData.element,
                    realmAffinity: skillData.realmAffinity,
                    matchesPlayerRealm: card.type === playerRealm
                });
            }
        }
        
        if (card.type === playerRealm) {
            realmMatchCount++;
        }
    });
    
    // Calculate synergy multiplier
    let synergyMultiplier = 1 + (synergy.totalBonus / 100);
    
    // Apply player realm bonuses
    return {
        atk: Math.floor(totalAtk * realmBonus.atk * synergyMultiplier),
        def: Math.floor(totalDef * realmBonus.def * synergyMultiplier),
        hp: Math.floor(totalHp * realmBonus.hp * synergyMultiplier),
        skills: skills,
        synergyPercent: synergy.percent,
        synergyBonuses: synergy.bonuses,
        realmMatchCount: realmMatchCount,
        totalCards: cards.length,
        critChance: realmBonus.critChance || 0,
        counterChance: realmBonus.counterChance || 0,
        healBoost: realmBonus.healBoost || 1
    };
}

// Validate deck before battle
function validateDeckForBattle(deckType) {
    const deck = deckType === 'attack' ? getAttackDeck() : getDefenseDeck();
    
    if (deck.length === 0) {
        return {
            valid: false,
            message: `Your ${deckType} deck is empty! Add cards in Deck Builder.`
        };
    }
    
    return {
        valid: true,
        deck: deck
    };
}
