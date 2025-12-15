/* ============================================
   SUMMON SYSTEM
   ============================================ */

// Perform summon
function doSummon(count) {
    const cost = count === 1 ? 5 : 45;
    
    if (!spendGems(cost)) {
        showDialog('Not Enough Gems', 'You need more gems to summon!', '💎');
        return;
    }
    
    lastSummonType = count;
    
    const cards = [];
    
    for (let i = 0; i < count; i++) {
        let card;
        
        // Guaranteed SR+ on 10th card of multi-summon
        if (count === 10 && i === 9) {
            const roll = Math.random();
            if (roll < 0.1) {
                card = getRandomCard('SSR');
            } else {
                card = getRandomCard('SR');
            }
        } else {
            card = getRandomCard();
        }
        
        cards.push(card);
        addCard(card);
    }
    
    showSummonAnimation(cards, count);
}

// Free daily summon
function doFreeSummon() {
    const today = new Date().toDateString();
    
    if (GameState.player.lastFreeSummon === today) {
        showDialog('Already Claimed', 'Come back tomorrow for another free summon!', '⏰');
        return;
    }
    
    GameState.player.lastFreeSummon = today;
    lastSummonType = 'free';
    saveGame();
    
    const card = getRandomCard();
    addCard(card);
    
    showSummonAnimation([card], 'free');
}

// Show summon animation
function showSummonAnimation(cards, summonCount = 1) {
    showScreen('summonScreen');
    
    // Determine highest rarity for background effect
    const rarityOrder = { 'UR': 5, 'SSR': 4, 'SR': 3, 'R': 2, 'N': 1 };
    const highestRarity = cards.reduce((highest, card) => {
        return rarityOrder[card.rarity] > rarityOrder[highest] ? card.rarity : highest;
    }, 'N');
    
    const bgColors = {
        'UR': 'radial-gradient(circle, rgba(255,69,0,0.3) 0%, rgba(139,0,0,0.2) 50%, rgba(0,0,0,0.95) 100%)',
        'SSR': 'radial-gradient(circle, rgba(255,215,0,0.3) 0%, rgba(184,134,11,0.2) 50%, rgba(0,0,0,0.95) 100%)',
        'SR': 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(88,28,135,0.2) 50%, rgba(0,0,0,0.95) 100%)',
        'R': 'radial-gradient(circle, rgba(59,130,246,0.3) 0%, rgba(30,64,175,0.2) 50%, rgba(0,0,0,0.95) 100%)',
        'N': 'radial-gradient(circle, rgba(107,114,128,0.3) 0%, rgba(55,65,81,0.2) 50%, rgba(0,0,0,0.95) 100%)'
    };
    
    // Add rarity breakdown summary
    const rarityCounts = cards.reduce((acc, card) => {
        acc[card.rarity] = (acc[card.rarity] || 0) + 1;
        return acc;
    }, {});
    
    let html = `
        <div class="absolute inset-0" style="background: ${bgColors[highestRarity]}"></div>
        
        <!-- Title -->
        <div class="absolute top-4 left-0 right-0 text-center z-20">
            <h2 class="text-2xl font-bold text-amber-400 title-text animate-titleGlow">✨ SUMMON RESULTS ✨</h2>
            <p class="text-sm text-amber-200/70 mt-1">${cards.length} card${cards.length > 1 ? 's' : ''} obtained!</p>
            
            <!-- Rarity Summary -->
            <div class="flex justify-center gap-2 mt-2 flex-wrap px-4">
                ${Object.entries(rarityCounts).sort((a, b) => rarityOrder[b[0]] - rarityOrder[a[0]]).map(([rarity, count]) => `
                    <div class="px-2 py-1 rounded-full text-xs font-bold" style="background: ${getRarityColor(rarity)}30; color: ${getRarityColor(rarity)}; border: 1px solid ${getRarityColor(rarity)}50;">
                        ${rarity} ×${count}
                    </div>
                `).join('')}
            </div>
        </div>
        
        <!-- Cards Container -->
        <div class="relative z-10 flex flex-wrap justify-center gap-3 p-4 pt-28 pb-24 max-h-full overflow-y-auto content-start" id="summonedCardsContainer">
    `;
    
    cards.forEach((card, index) => {
        const delay = index * 0.15;
        
        html += `
            <div class="summon-card-reveal" style="
                opacity: 0;
                transform: scale(0.5) translateY(30px);
                animation: summonReveal 0.5s ${delay}s forwards;
            ">
                ${createCardElement(card, { size: 'small', showStats: true, showEvoCircles: true })}
                <div class="text-center mt-1">
                    <div class="text-[9px] px-2 py-0.5 rounded-full inline-block font-bold" style="background: ${getRarityColor(card.rarity)}30; color: ${getRarityColor(card.rarity)}; border: 1px solid ${getRarityColor(card.rarity)}50;">${card.rarity}</div>
                </div>
            </div>
        `;
    });
    
    const buttonDelay = Math.min(cards.length * 0.15 + 0.8, 2.5);
    const isFree = summonCount === 'free';
    const summonCost = isFree ? 0 : (summonCount === 1 ? 5 : 45);
    const canAffordSingle = GameState.player.gems >= 5;
    const canAfford10x = GameState.player.gems >= 45;
    
    html += `
        </div>
        
        <!-- Action Buttons -->
        <div class="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-20">
            <div class="grid grid-cols-3 gap-2" style="opacity: 0; animation: fadeIn 0.5s ${buttonDelay}s forwards;">
                <button class="game-btn py-3 rounded-xl text-sm font-bold" 
                        onclick="closeSummonAndStay()">
                    ← BACK
                </button>
                <button class="game-btn-primary py-3 rounded-xl text-sm font-bold ${!canAffordSingle ? 'opacity-50' : ''}" 
                        onclick="doSummonFromResult(1)" ${!canAffordSingle ? 'disabled' : ''}>
                    <div>1x</div>
                    <div class="text-[10px] opacity-80">💎 5</div>
                </button>
                <button class="game-btn-primary py-3 rounded-xl text-sm font-bold ${!canAfford10x ? 'opacity-50' : ''}" 
                        onclick="doSummonFromResult(10)" ${!canAfford10x ? 'disabled' : ''}>
                    <div>10x</div>
                    <div class="text-[10px] opacity-80">💎 45</div>
                </button>
            </div>
            <div class="text-center mt-2 text-xs text-gray-400" style="opacity: 0; animation: fadeIn 0.5s ${buttonDelay + 0.2}s forwards;">
                💎 ${GameState.player.gems.toLocaleString()} gems remaining
            </div>
        </div>
    `;
    
    // Add special particle effects for high rarity
    if (highestRarity === 'UR' || highestRarity === 'SSR') {
        html += `
            <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                ${Array(25).fill().map(() => `
                    <div style="
                        position: absolute;
                        left: ${Math.random() * 100}%;
                        top: ${Math.random() * 100}%;
                        width: ${3 + Math.random() * 5}px;
                        height: ${3 + Math.random() * 5}px;
                        background: ${highestRarity === 'UR' ? '#ff4500' : '#ffd700'};
                        border-radius: 50%;
                        animation: sparkle 2s ${Math.random() * 2}s infinite;
                    "></div>
                `).join('')}
            </div>
        `;
    }
    
    $('summonAnimation').innerHTML = html;
}

// Close summon screen
function closeSummon() {
    showScreen('mainScreen');
    updateUI();
    switchTab('cards');
}

// Close summon and go back to summon page
function closeSummonAndStay() {
    showScreen('mainScreen');
    updateUI();
    renderSummon();
}

// Summon from result screen (direct summon without going back)
function doSummonFromResult(count) {
    const cost = count === 1 ? 5 : 45;
    
    if (GameState.player.gems < cost) {
        showDialog('Not Enough Gems', 'You need more gems to summon!', '💎');
        return;
    }
    
    // Spend gems
    GameState.player.gems -= cost;
    saveGame();
    
    lastSummonType = count;
    
    const cards = [];
    
    for (let i = 0; i < count; i++) {
        let card;
        
        // Guaranteed SR+ on 10th card of multi-summon
        if (count === 10 && i === 9) {
            const roll = Math.random();
            if (roll < 0.1) {
                card = getRandomCard('SSR');
            } else {
                card = getRandomCard('SR');
            }
        } else {
            card = getRandomCard();
        }
        
        cards.push(card);
        addCard(card);
    }
    
    // Directly show animation without going through main screen
    showSummonAnimation(cards, count);
}

// Track last summon type
let lastSummonType = 1;
