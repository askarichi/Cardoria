/* ============================================
   ENHANCE SYSTEM
   ============================================ */

const MAX_MATERIALS = 10;

// Track scroll position and filter state
let enhanceScrollPosition = 0;
let enhanceRarityFilter = 'all';

// Render Enhance Screen
function renderEnhance() {
    const { baseCard, materials } = GameState.enhanceState;
    
    // Get cards not used as base or materials
    const usedUids = [baseCard?.uid, ...materials.map(m => m.uid)].filter(Boolean);
    let availableCards = sortCards(GameState.cards.filter(c => !usedUids.includes(c.uid)));
    
    // Apply rarity filter
    if (enhanceRarityFilter !== 'all') {
        availableCards = availableCards.filter(c => c.rarity === enhanceRarityFilter);
    }
    
    // Calculate total EXP from materials
    let totalExp = 0;
    materials.forEach(m => {
        const expValue = { N: 100, R: 300, SR: 800, SSR: 2000, UR: 5000 }[m.rarity] || 100;
        totalExp += expValue * m.level;
    });
    
    const goldCost = materials.length * 500;
    
    // Calculate levels gained preview
    let levelsPreview = 0;
    let wouldReachMax = false;
    if (baseCard) {
        const baseCardData = CardDatabase.find(c => c.id === baseCard.id);
        const maxLevel = baseCardData?.maxLevel || 99;
        let tempExp = (baseCard.exp || 0) + totalExp;
        let tempLevel = baseCard.level;
        
        while (tempLevel < maxLevel) {
            const needed = getExpToLevel(tempLevel, baseCard.rarity);
            if (tempExp >= needed) {
                tempExp -= needed;
                tempLevel++;
                levelsPreview++;
            } else {
                break;
            }
        }
        
        if (tempLevel >= maxLevel) {
            wouldReachMax = true;
        }
    }
    
    // Check if base card is already max level
    let isMaxLevel = false;
    if (baseCard) {
        const baseCardData = CardDatabase.find(c => c.id === baseCard.id);
        const maxLevel = baseCardData?.maxLevel || 99;
        isMaxLevel = baseCard.level >= maxLevel;
    }
    
    // Count available cards by rarity for filter badges
    const allAvailableCards = sortCards(GameState.cards.filter(c => !usedUids.includes(c.uid)));
    const rarityCounts = { N: 0, R: 0, SR: 0, SSR: 0, UR: 0 };
    allAvailableCards.forEach(c => rarityCounts[c.rarity]++);
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <div class="flex justify-between items-center mb-2">
                <h2 class="text-lg font-bold text-amber-400 title-text">⬆️ Enhance Cards</h2>
                <span class="text-xs text-gray-400">🪙 ${formatNumber(GameState.player.gold)}</span>
            </div>
            
            <!-- Top Section: Base Card + Materials Side by Side -->
            <div class="flex gap-2 mb-2">
                <!-- Base Card (Left) -->
                <div class="flex-shrink-0">
                    <div class="text-[10px] text-green-400 font-bold mb-1 text-center">BASE CARD</div>
                    <div class="bg-gradient-to-b from-green-900/30 to-green-950/30 rounded-xl p-2 border border-green-600/50" style="width: 90px;">
                        ${baseCard 
                            ? `
                                <div class="relative">
                                    ${createCardElement(baseCard, { size: 'small', showStats: true })}
                                    <button class="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full text-white text-xs flex items-center justify-center border border-red-400 z-20" onclick="clearEnhanceBase()">×</button>
                                </div>
                                ${isMaxLevel ? '<div class="text-[9px] text-amber-400 text-center mt-1">MAX LEVEL</div>' : ''}
                            `
                            : '<div class="w-[70px] h-[100px] border-2 border-dashed border-green-600/50 rounded-lg flex items-center justify-center text-[10px] text-green-400/50 text-center p-1">Select<br>base card</div>'
                        }
                    </div>
                </div>
                
                <!-- Materials (Right) -->
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center mb-1">
                        <div class="text-[10px] text-amber-400 font-bold">MATERIALS (${materials.length}/${MAX_MATERIALS})</div>
                        ${materials.length > 0 ? `<button class="text-[9px] text-red-400 underline" onclick="clearEnhanceMaterials()">Clear All</button>` : ''}
                    </div>
                    <div class="bg-gradient-to-b from-amber-900/20 to-amber-950/20 rounded-xl p-2 border border-amber-600/30 min-h-[100px] max-h-[100px] overflow-y-auto">
                        ${materials.length > 0 
                            ? `<div class="flex flex-wrap gap-1">
                                ${materials.map((m, index) => `
                                    <div class="relative cursor-pointer group" onclick="removeMaterial(${index})">
                                        <div class="w-9 h-9 rounded-lg border border-amber-500/50 bg-gray-800 flex items-center justify-center text-base rarity-${m.rarity}" title="${m.name} (${m.rarity})">
                                            ${m.image}
                                        </div>
                                        <div class="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full text-white text-[8px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</div>
                                        <div class="absolute bottom-0 left-0 right-0 text-[6px] text-center" style="color: ${getRarityColor(m.rarity)}">${m.rarity}</div>
                                    </div>
                                `).join('')}
                               </div>`
                            : `<div class="text-[10px] text-amber-400/50 text-center py-6">${baseCard ? 'Tap cards below to add' : 'Select base card first'}</div>`
                        }
                    </div>
                </div>
            </div>
            
            <!-- Enhancement Summary -->
            <div class="bg-gray-800/50 rounded-xl p-2 mb-2 border border-gray-700">
                <div class="grid grid-cols-3 gap-2 text-center">
                    <div>
                        <div class="text-[10px] text-gray-400">EXP Gain</div>
                        <div class="text-sm font-bold text-green-400">+${formatNumber(totalExp)}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-gray-400">Levels Up</div>
                        <div class="text-sm font-bold ${levelsPreview > 0 ? 'text-amber-400' : 'text-gray-500'}">
                            ${levelsPreview > 0 ? `+${levelsPreview}` : '-'}
                            ${wouldReachMax ? '<span class="text-[9px] text-amber-300">MAX!</span>' : ''}
                        </div>
                    </div>
                    <div>
                        <div class="text-[10px] text-gray-400">Cost</div>
                        <div class="text-sm font-bold text-yellow-400">🪙 ${formatNumber(goldCost)}</div>
                    </div>
                </div>
            </div>
            
            <!-- Enhance Button -->
            <button class="game-btn-green w-full py-2 rounded-xl text-base font-bold mb-2 ${!baseCard || materials.length === 0 || isMaxLevel ? 'opacity-50' : ''}" 
                onclick="doEnhance()" ${!baseCard || materials.length === 0 || isMaxLevel ? 'disabled' : ''}>
                ⬆️ ENHANCE ${materials.length > 0 ? `(${materials.length} cards)` : ''}
            </button>
            
            ${isMaxLevel ? '<div class="text-center text-xs text-amber-400 mb-2">⚠️ Max level! Try evolving instead.</div>' : ''}
            
            <!-- Rarity Filter -->
            <div class="flex gap-1 mb-2 overflow-x-auto pb-1">
                <button class="filter-btn px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${enhanceRarityFilter === 'all' ? 'bg-amber-600 text-white' : 'bg-gray-700 text-gray-300'}" 
                    onclick="setEnhanceFilter('all')">
                    ALL (${allAvailableCards.length})
                </button>
                ${['N', 'R', 'SR', 'SSR', 'UR'].map(r => `
                    <button class="filter-btn px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${enhanceRarityFilter === r ? 'bg-amber-600 text-white' : 'bg-gray-700'}" 
                        style="color: ${enhanceRarityFilter === r ? 'white' : getRarityColor(r)}"
                        onclick="setEnhanceFilter('${r}')" ${rarityCounts[r] === 0 ? 'disabled style="opacity:0.3"' : ''}>
                        ${r} (${rarityCounts[r]})
                    </button>
                `).join('')}
            </div>
            
            <!-- Available Cards -->
            <div class="panel">
                <div class="panel-header">
                    <span>${baseCard ? 'Tap to add materials' : 'Select base card'}</span>
                    <span class="text-xs text-gray-400">${availableCards.length} cards</span>
                </div>
                <div id="enhanceCardGrid" class="card-grid max-h-52 overflow-y-auto pb-2">
                    ${availableCards.length > 0 
                        ? availableCards.map(c => {
                            const isMaterialsFull = materials.length >= MAX_MATERIALS;
                            const canAdd = baseCard && !isMaterialsFull && !isMaxLevel;
                            const isForBase = !baseCard;
                            return `
                                <div class="cursor-pointer transition-transform active:scale-95 ${isForBase ? 'ring-2 ring-green-500/50 rounded-lg' : ''} ${!canAdd && !isForBase ? 'opacity-40' : ''}" 
                                     onclick="${isForBase ? `selectEnhanceBase('${c.uid}')` : (canAdd ? `addEnhanceMaterial('${c.uid}')` : '')}">
                                    ${createCardElement(c, { size: 'small', showStats: true })}
                                </div>
                            `;
                        }).join('')
                        : `<div class="col-span-4 text-center text-gray-500 py-4 text-sm">
                            ${enhanceRarityFilter !== 'all' ? 'No cards with this rarity' : 'No cards available'}
                           </div>`
                    }
                </div>
            </div>
        </div>
    `;
    
    // Restore scroll position
    setTimeout(() => {
        const grid = $('enhanceCardGrid');
        if (grid) {
            grid.scrollTop = enhanceScrollPosition;
        }
    }, 10);
}

// Set rarity filter
function setEnhanceFilter(rarity) {
    enhanceRarityFilter = rarity;
    enhanceScrollPosition = 0; // Reset scroll when changing filter
    renderEnhance();
}

// Select base card for enhancement
function selectEnhanceBase(uid) {
    const card = getCardByUid(uid);
    if (!card) return;
    
    // Save scroll position before re-render
    const grid = $('enhanceCardGrid');
    if (grid) enhanceScrollPosition = grid.scrollTop;
    
    GameState.enhanceState.baseCard = card;
    GameState.enhanceState.materials = [];
    vibrate(30);
    renderEnhance();
}

// Add a material card
function addEnhanceMaterial(uid) {
    const card = getCardByUid(uid);
    if (!card) return;
    
    // Save scroll position before re-render
    const grid = $('enhanceCardGrid');
    if (grid) enhanceScrollPosition = grid.scrollTop;
    
    if (GameState.enhanceState.materials.length >= MAX_MATERIALS) {
        showDialog('Max Materials', `You can only use ${MAX_MATERIALS} materials at a time!`, '⚠️');
        return;
    }
    
    // Check if base card is max level
    if (GameState.enhanceState.baseCard) {
        const baseCardData = CardDatabase.find(c => c.id === GameState.enhanceState.baseCard.id);
        const maxLevel = baseCardData?.maxLevel || 99;
        if (GameState.enhanceState.baseCard.level >= maxLevel) {
            showDialog('Max Level', 'This card is already at max level! Try evolving instead.', '⚠️');
            return;
        }
    }
    
    if (!GameState.enhanceState.materials.some(m => m.uid === card.uid)) {
        GameState.enhanceState.materials.push(card);
        vibrate(20);
        renderEnhance();
    }
}

// Remove a specific material by index
function removeMaterial(index) {
    // Save scroll position before re-render
    const grid = $('enhanceCardGrid');
    if (grid) enhanceScrollPosition = grid.scrollTop;
    
    GameState.enhanceState.materials.splice(index, 1);
    vibrate(20);
    renderEnhance();
}

// Clear base card selection
function clearEnhanceBase() {
    enhanceScrollPosition = 0;
    GameState.enhanceState.baseCard = null;
    GameState.enhanceState.materials = [];
    renderEnhance();
}

// Clear all materials
function clearEnhanceMaterials() {
    // Save scroll position before re-render
    const grid = $('enhanceCardGrid');
    if (grid) enhanceScrollPosition = grid.scrollTop;
    
    GameState.enhanceState.materials = [];
    renderEnhance();
}

// Legacy function for compatibility
function selectEnhanceCard(uid) {
    const card = getCardByUid(uid);
    if (!card) return;
    
    if (!GameState.enhanceState.baseCard) {
        selectEnhanceBase(uid);
    } else {
        addEnhanceMaterial(uid);
    }
}

// Perform enhancement
function doEnhance() {
    const { baseCard, materials } = GameState.enhanceState;
    
    if (!baseCard || materials.length === 0) return;
    
    const goldCost = materials.length * 500;
    
    if (!spendGold(goldCost)) {
        showDialog('Not Enough Gold', 'You need more gold to enhance!', '🪙');
        return;
    }
    
    // Calculate total EXP
    let totalExp = 0;
    materials.forEach(m => {
        const expValue = { N: 100, R: 300, SR: 800, SSR: 2000, UR: 5000 }[m.rarity] || 100;
        totalExp += expValue * m.level;
    });
    
    // Remove materials from collection
    materials.forEach(m => removeCard(m.uid));
    
    // Find and update base card
    const cardIndex = GameState.cards.findIndex(c => c.uid === baseCard.uid);
    if (cardIndex >= 0) {
        const card = GameState.cards[cardIndex];
        const baseCardData = CardDatabase.find(c => c.id === card.id);
        const maxLevel = baseCardData?.maxLevel || 99;
        
        card.exp = (card.exp || 0) + totalExp;
        let levelsGained = 0;
        
        // Level up as much as possible
        while (card.level < maxLevel) {
            const needed = getExpToLevel(card.level, card.rarity);
            if (card.exp >= needed) {
                card.exp -= needed;
                card.level++;
                levelsGained++;
            } else {
                break;
            }
        }
        
        // Cap exp at 0 if max level reached
        if (card.level >= maxLevel) {
            card.exp = 0;
        }
        
        // Update stats
        const stats = calculateCardStats(card);
        card.atk = stats.atk;
        card.def = stats.def;
        card.hp = stats.hp;
        
        // Reset enhance state
        GameState.enhanceState = { baseCard: null, materials: [] };
        enhanceScrollPosition = 0;
        enhanceRarityFilter = 'all';
        saveGame();
        
        // Show animation
        showEnhanceAnimation(card, levelsGained, totalExp);
    }
}

// Show enhance animation
function showEnhanceAnimation(card, levelsGained, expGained) {
    showScreen('enhanceScreen');
    
    const baseCardData = CardDatabase.find(c => c.id === card.id);
    const maxLevel = baseCardData?.maxLevel || 99;
    const isMaxLevel = card.level >= maxLevel;
    
    $('enhanceAnimation').innerHTML = `
        <div class="text-center animate-fadeIn">
            <div class="text-xl font-bold text-green-400 mb-4 title-text">ENHANCE SUCCESS!</div>
            
            <div class="relative inline-block animate-enhanceGlow rounded-xl p-2">
                ${createCardElement(card, { size: 'large' })}
            </div>
            
            <div class="mt-4 space-y-2">
                <div class="text-2xl font-bold text-green-400" style="animation: levelUp 0.5s ease-out">
                    +${formatNumber(expGained)} EXP
                </div>
                ${levelsGained > 0 ? `
                    <div class="text-xl font-bold text-amber-400">
                        Level Up! +${levelsGained}
                    </div>
                ` : ''}
                ${isMaxLevel ? `
                    <div class="text-lg font-bold text-purple-400 animate-pulse">
                        ⭐ MAX LEVEL REACHED! ⭐
                    </div>
                    <div class="text-sm text-purple-300">Ready to evolve!</div>
                ` : ''}
            </div>
            
            <button class="game-btn-primary px-8 py-3 rounded-xl mt-6" onclick="closeEnhanceAnimation()">
                CONTINUE
            </button>
        </div>
    `;
}

// Close enhance animation
function closeEnhanceAnimation() {
    showScreen('mainScreen');
    updateUI();
    switchTab('enhance');
}

// Export filter function
window.setEnhanceFilter = setEnhanceFilter;
