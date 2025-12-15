/* ============================================
   EVOLVE SYSTEM
   ============================================ */

// Create evolution preview card element
function createEvoPreviewCard(card, evolved, bothMaxLevel = false) {
    const baseCardData = CardDatabase.find(c => c.id === card.id);
    const baseName = baseCardData?.name || card.name;
    const baseImage = baseCardData?.image || card.image;
    
    // Get evolved name and image
    const displayName = getEvolvedName(baseName, evolved);
    const displayImage = getEvolvedImage(baseName, baseImage, evolved);
    
    // Calculate preview stats
    const levelBonus = 1 + (card.level - 1) * 0.1;
    const evolveBonus = 1 + evolved * 0.25;
    const maxLevelBonus = (card.evolvedAtMax || bothMaxLevel) ? 1.1 : 1;
    
    const stats = {
        atk: Math.floor(card.baseAtk * levelBonus * evolveBonus * maxLevelBonus),
        def: Math.floor(card.baseDef * levelBonus * evolveBonus * maxLevelBonus),
        hp: Math.floor(card.baseHp * levelBonus * evolveBonus * maxLevelBonus)
    };
    
    const stars = generateStarsHTML(card.rarity, 'normal');
    const evoCircles = generateEvoCirclesHTML(evolved, 4, 'normal');
    const glowClass = card.rarity === 'UR' ? 'card-glow-ur' : card.rarity === 'SSR' ? 'card-glow-ssr' : '';
    
    return `
        <div class="card card-normal ${glowClass}">
            <div class="card-display rarity-${card.rarity}">
                <div class="card-header">
                    ${stars}
                    ${evoCircles}
                </div>
                <div class="card-image text-3xl">${displayImage}</div>
                <div class="card-info">
                    <div class="text-[10px] card-name" style="color: ${getRarityColor(card.rarity)}">${displayName}</div>
                    <div class="text-[10px] text-gray-300">Lv.${card.level}</div>
                    <div class="card-stats text-[10px]">
                        <span class="stat-atk">⚔${stats.atk}</span>
                        <span class="stat-def">🛡${stats.def}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Render Evolve Screen
function renderEvolve() {
    const { card1, card2 } = GameState.evolveState;
    
    // Find cards that can be evolved (have duplicates)
    const cardCounts = {};
    GameState.cards.forEach(c => {
        cardCounts[c.id] = (cardCounts[c.id] || 0) + 1;
    });
    
    const evolvableSets = Object.entries(cardCounts)
        .filter(([id, count]) => count >= 2)
        .map(([id]) => parseInt(id));
    
    const availableCards = GameState.cards.filter(c => 
        evolvableSets.includes(c.id) && 
        (!card1 || c.uid !== card1.uid) &&
        (!card1 || c.id === card1.id) // Only show same card type if card1 is selected
    );
    
    // Calculate bonus for max level evolution
    let maxLevelBonus = false;
    let previewStats = null;
    if (card1 && card2) {
        const baseCard = CardDatabase.find(c => c.id === card1.id);
        const maxLevel = baseCard?.maxLevel || 99;
        maxLevelBonus = card1.level >= maxLevel && card2.level >= maxLevel;
        previewStats = calculateEvolvedStats(card1, card2);
    }
    
    const goldCost = card1 ? ({ N: 1000, R: 5000, SR: 20000, SSR: 100000, UR: 500000 }[card1.rarity] || 10000) : 0;
    
    // Get current stats for comparison
    let currentStats = null;
    if (card1) {
        currentStats = calculateCardStats(card1);
    }
    
    // Get base card data for names
    const baseCardData = card1 ? CardDatabase.find(c => c.id === card1.id) : null;
    const baseName = baseCardData?.name || (card1?.name || '');
    const baseImage = baseCardData?.image || (card1?.image || '');
    const currentEvolved = card1?.evolved || 0;
    const newEvolved = currentEvolved + 1;
    
    // Preview name and image
    const previewName = getEvolvedName(baseName, newEvolved);
    const previewImage = getEvolvedImage(baseName, baseImage, newEvolved);
    const currentName = getEvolvedName(baseName, currentEvolved);
    const currentImage = getEvolvedImage(baseName, baseImage, currentEvolved);
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <h2 class="text-xl font-bold text-amber-400 mb-3 title-text">🔮 Evolve Cards</h2>
            
            <div class="panel mb-3" style="border-color: rgba(168,85,247,0.5);">
                <p class="text-sm text-purple-200 mb-2">Combine two identical cards to evolve!</p>
                <p class="text-xs text-gray-400">💡 Max level cards give +10% bonus stats when evolved!</p>
            </div>
            
            <!-- Evolution Slots -->
            <div class="flex items-center justify-center gap-2 mb-3">
                <!-- Card 1 -->
                <div class="text-center flex-shrink-0">
                    <div class="mb-1 text-[10px] text-gray-400">Card 1</div>
                    ${card1 
                        ? createCardElement(card1, { size: 'small' })
                        : '<div class="w-[70px] h-[100px] border-2 border-dashed border-purple-500/50 rounded-lg flex items-center justify-center text-[10px] text-purple-400/50">Select</div>'
                    }
                    ${card1 ? `<button class="game-btn-red w-full py-0.5 rounded mt-1 text-[9px]" onclick="clearEvolveCard(1)">✕</button>` : ''}
                </div>
                
                <!-- Plus Sign -->
                <div class="text-2xl text-purple-400 flex-shrink-0">+</div>
                
                <!-- Card 2 -->
                <div class="text-center flex-shrink-0">
                    <div class="mb-1 text-[10px] text-gray-400">Card 2</div>
                    ${card2 
                        ? createCardElement(card2, { size: 'small' })
                        : '<div class="w-[70px] h-[100px] border-2 border-dashed border-purple-500/50 rounded-lg flex items-center justify-center text-[10px] text-purple-400/50">Select</div>'
                    }
                    ${card2 ? `<button class="game-btn-red w-full py-0.5 rounded mt-1 text-[9px]" onclick="clearEvolveCard(2)">✕</button>` : ''}
                </div>
                
                <!-- Equals Sign -->
                <div class="text-2xl text-amber-400 flex-shrink-0">=</div>
                
                <!-- Result Preview -->
                <div class="text-center flex-shrink-0">
                    <div class="mb-1 text-[10px] text-amber-400 font-bold">RESULT</div>
                    ${card1 && card2 
                        ? createEvoPreviewCard(card1.level >= card2.level ? card1 : card2, newEvolved, maxLevelBonus)
                        : '<div class="w-[70px] h-[100px] border-2 border-dashed border-amber-500/50 rounded-lg flex items-center justify-center text-[10px] text-amber-400/50">?</div>'
                    }
                </div>
            </div>
            
            <!-- Stat Changes Preview -->
            ${card1 && card2 && previewStats ? `
                <div class="panel mb-3" style="border-color: rgba(168,85,247,0.5);">
                    <div class="text-center mb-2">
                        <div class="flex items-center justify-center gap-2 mb-1">
                            <span class="text-xl">${currentImage}</span>
                            <span class="text-lg text-purple-400">→</span>
                            <span class="text-2xl animate-pulse-slow">${previewImage}</span>
                        </div>
                        <div class="text-xs">
                            <span class="text-gray-400">${currentName}</span>
                            <span class="text-purple-400 mx-1">→</span>
                            <span class="text-amber-400 font-bold">${previewName}</span>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-3 gap-2 text-center mb-2">
                        <div class="bg-red-900/30 rounded-lg p-1.5">
                            <div class="text-[9px] text-gray-400">ATK</div>
                            <div class="text-xs text-gray-300">${currentStats.atk}</div>
                            <div class="text-xs text-green-400 font-bold">→ ${previewStats.atk}</div>
                            <div class="text-[9px] text-green-500">+${previewStats.atk - currentStats.atk}</div>
                        </div>
                        <div class="bg-blue-900/30 rounded-lg p-1.5">
                            <div class="text-[9px] text-gray-400">DEF</div>
                            <div class="text-xs text-gray-300">${currentStats.def}</div>
                            <div class="text-xs text-green-400 font-bold">→ ${previewStats.def}</div>
                            <div class="text-[9px] text-green-500">+${previewStats.def - currentStats.def}</div>
                        </div>
                        <div class="bg-green-900/30 rounded-lg p-1.5">
                            <div class="text-[9px] text-gray-400">HP</div>
                            <div class="text-xs text-gray-300">${currentStats.hp}</div>
                            <div class="text-xs text-green-400 font-bold">→ ${previewStats.hp}</div>
                            <div class="text-[9px] text-green-500">+${previewStats.hp - currentStats.hp}</div>
                        </div>
                    </div>
                    
                    ${maxLevelBonus ? '<div class="text-xs text-green-400 text-center mb-2">✨ +10% Bonus Stats (Both Max Level!)</div>' : ''}
                    <div class="text-xs text-yellow-400 text-center">Cost: 🪙 ${goldCost.toLocaleString()}</div>
                </div>
            ` : ''}
            
            <button class="game-btn-purple w-full py-3 rounded-xl text-lg font-bold ${!card1 || !card2 ? 'opacity-50' : ''}" 
                onclick="doEvolve()" ${!card1 || !card2 ? 'disabled' : ''}>
                🔮 EVOLVE
            </button>
            
            <!-- Card Selection -->
            <div class="mt-4">
                <div class="text-sm font-bold text-gray-400 mb-2">
                    ${card1 ? 'Select duplicate card:' : 'Select a card with duplicates:'}
                </div>
                ${availableCards.length > 0 ? `
                    <div class="card-grid max-h-48 overflow-y-auto">
                        ${availableCards.map(c => {
                            const isSelected = (card1 && c.uid === card1.uid) || (card2 && c.uid === card2.uid);
                            const baseCard = CardDatabase.find(b => b.id === c.id);
                            const isMaxLevel = c.level >= (baseCard?.maxLevel || 99);
                            return `
                                <div onclick="selectEvolveCard('${c.uid}')" class="${isSelected ? 'ring-2 ring-purple-400 rounded-lg' : ''}">
                                    ${createCardElement(c, { size: 'small', showStats: true })}
                                    ${isMaxLevel ? '<div class="text-center text-[8px] text-green-400">MAX</div>' : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>
                ` : `
                    <div class="empty-state">
                        <div class="empty-state-icon">🔮</div>
                        <div class="empty-state-text">
                            ${card1 ? 'No duplicate found for this card.' : 'You need at least 2 copies of a card to evolve.'}
                        </div>
                    </div>
                `}
            </div>
        </div>
    `;
}

// Select a card for evolution
function selectEvolveCard(uid) {
    const card = getCardByUid(uid);
    if (!card) return;
    
    if (!GameState.evolveState.card1) {
        GameState.evolveState.card1 = card;
    } else if (card.uid === GameState.evolveState.card1.uid) {
        return;
    } else if (card.id === GameState.evolveState.card1.id && !GameState.evolveState.card2) {
        GameState.evolveState.card2 = card;
    }
    
    renderEvolve();
}

// Clear evolve card selection
function clearEvolveCard(slot) {
    if (slot === 1) {
        GameState.evolveState.card1 = null;
        GameState.evolveState.card2 = null;
    } else {
        GameState.evolveState.card2 = null;
    }
    renderEvolve();
}

// Perform evolution
function doEvolve() {
    const { card1, card2 } = GameState.evolveState;
    
    if (!card1 || !card2) return;
    if (card1.id !== card2.id) {
        showDialog('Error', 'Cards must be the same type to evolve!', '❌');
        return;
    }
    
    const goldCost = { N: 1000, R: 5000, SR: 20000, SSR: 100000, UR: 500000 }[card1.rarity] || 10000;
    
    if (!spendGold(goldCost)) {
        showDialog('Not Enough Gold', 'You need more gold to evolve!', '🪙');
        return;
    }
    
    // Check if both cards are max level for bonus
    const baseCardData = CardDatabase.find(c => c.id === card1.id);
    const maxLevel = baseCardData?.maxLevel || 99;
    const bothMaxLevel = card1.level >= maxLevel && card2.level >= maxLevel;
    
    // Create evolved card - use the higher level card as base
    const betterCard = card1.level >= card2.level ? card1 : card2;
    const worseCard = card1.level >= card2.level ? card2 : card1;
    
    // Store the old card state for animation
    const oldCardState = { ...betterCard };
    
    // Check if evolves to different card (transformation at max evolution)
    let evolvedCard;
    if (baseCardData?.evolvesTo && (betterCard.evolved || 0) >= 3) {
        // Transform to evolved form
        const evolvedBase = CardDatabase.find(c => c.id === baseCardData.evolvesTo);
        if (evolvedBase) {
            evolvedCard = {
                ...evolvedBase,
                uid: Date.now() + Math.random(),
                level: 1,
                exp: 0,
                evolved: 0,
                evolvedAtMax: bothMaxLevel
            };
        }
    }
    
    if (!evolvedCard) {
        // Regular evolution (increase evolution count)
        const newEvolved = Math.min((betterCard.evolved || 0) + 1, 4); // Cap at 4
        evolvedCard = {
            ...betterCard,
            uid: Date.now() + Math.random(),
            evolved: newEvolved,
            evolvedAtMax: betterCard.evolvedAtMax || bothMaxLevel
        };
    }
    
    // Update stats
    const stats = calculateCardStats(evolvedCard);
    evolvedCard.atk = stats.atk;
    evolvedCard.def = stats.def;
    evolvedCard.hp = stats.hp;
    
    // Remove both cards from collection
    removeCard(card1.uid);
    removeCard(card2.uid);
    
    // Remove cards from any decks they might be in
    GameState.player.attackDeck = GameState.player.attackDeck.filter(uid => uid !== card1.uid && uid !== card2.uid);
    GameState.player.defenseDeck = GameState.player.defenseDeck.filter(uid => uid !== card1.uid && uid !== card2.uid);
    
    // Add evolved card
    addCard(evolvedCard);
    
    // Reset evolve state
    GameState.evolveState = { card1: null, card2: null };
    
    saveGame();
    
    // Show animation with old and new card states
    showEvolveAnimation(oldCardState, evolvedCard, bothMaxLevel);
}

// Show evolution animation
function showEvolveAnimation(oldCard, newCard, hadMaxBonus) {
    showScreen('evolveScreen');
    
    // Get base data for name/image lookups
    const baseCardData = CardDatabase.find(c => c.id === newCard.id);
    const baseName = baseCardData?.name || newCard.name;
    const baseImage = baseCardData?.image || newCard.image;
    
    // Get evolved display info
    const newName = getEvolvedName(baseName, newCard.evolved || 0);
    const newImage = getEvolvedImage(baseName, baseImage, newCard.evolved || 0);
    const oldName = getEvolvedName(baseName, (oldCard.evolved || 0));
    const oldImage = getEvolvedImage(baseName, baseImage, (oldCard.evolved || 0));
    
    // Calculate stat changes
    const oldStats = calculateCardStats(oldCard);
    const newStats = calculateCardStats(newCard);
    
    $('evolveAnimation').innerHTML = `
        <div class="text-center animate-fadeIn">
            <div class="text-2xl font-bold text-purple-400 mb-4 title-text animate-titleGlow">✨ EVOLUTION COMPLETE! ✨</div>
            
            <!-- Before and After -->
            <div class="flex items-center justify-center gap-3 mb-4">
                <!-- Old Card -->
                <div class="text-center opacity-60 transform scale-75">
                    <div class="text-4xl mb-1">${oldImage}</div>
                    <div class="text-xs text-gray-400">${oldName}</div>
                </div>
                
                <!-- Arrow -->
                <div class="text-3xl text-purple-400 animate-pulse">→</div>
                
                <!-- New Card with Glow -->
                <div class="text-center animate-evolveGlow rounded-xl p-3">
                    <div class="text-6xl mb-2" style="filter: drop-shadow(0 0 20px ${getRarityColor(newCard.rarity)});">${newImage}</div>
                    <div class="text-lg font-bold" style="color: ${getRarityColor(newCard.rarity)}; text-shadow: 0 0 10px ${getRarityColor(newCard.rarity)};">${newName}</div>
                    ${generateEvoCirclesHTML(newCard.evolved || 0, 4, 'large')}
                </div>
            </div>
            
            <!-- Stat Changes -->
            <div class="bg-gray-800/70 rounded-xl p-3 mb-4 max-w-xs mx-auto">
                <div class="text-xs text-gray-400 mb-2">STAT INCREASES</div>
                <div class="grid grid-cols-3 gap-3">
                    <div class="text-center">
                        <div class="text-red-400 text-[10px]">ATK</div>
                        <div class="text-white font-bold">${newStats.atk}</div>
                        <div class="text-green-400 text-xs">+${newStats.atk - oldStats.atk}</div>
                    </div>
                    <div class="text-center">
                        <div class="text-blue-400 text-[10px]">DEF</div>
                        <div class="text-white font-bold">${newStats.def}</div>
                        <div class="text-green-400 text-xs">+${newStats.def - oldStats.def}</div>
                    </div>
                    <div class="text-center">
                        <div class="text-green-400 text-[10px]">HP</div>
                        <div class="text-white font-bold">${newStats.hp}</div>
                        <div class="text-green-400 text-xs">+${newStats.hp - oldStats.hp}</div>
                    </div>
                </div>
            </div>
            
            ${hadMaxBonus ? `
                <div class="text-sm text-green-400 mb-4 animate-pulse">
                    ✨ +10% Bonus Stats Applied! ✨
                </div>
            ` : ''}
            
            ${newCard.evolved >= 4 ? `
                <div class="text-amber-400 text-sm mb-4 animate-titleGlow">
                    👑 FINAL EVOLUTION REACHED! 👑
                </div>
            ` : ''}
            
            <button class="game-btn-primary px-8 py-3 rounded-xl font-bold" onclick="closeEvolveAnimation()">
                CONTINUE
            </button>
        </div>
    `;
}

// Close evolution animation
function closeEvolveAnimation() {
    showScreen('mainScreen');
    updateUI();
    switchTab('cards');
}
