/* ============================================
   BATTLE SYSTEM
   ============================================ */

let autoBattleInterval = null;
let isAutoBattling = false;

// Start a story quest
function startQuest(chapterIndex, stageIndex) {
    const stage = StoryChapters[chapterIndex].stages[stageIndex];
    
    if (!useStamina(stage.stamina)) {
        showDialog('Not Enough Energy', 'Wait for energy to recover or level up!', '⚡');
        return;
    }
    
    // Validate attack deck
    const validation = validateDeckForBattle('attack');
    if (!validation.valid) {
        showDialog('No Attack Deck!', validation.message, '🎴', () => switchTab('deck'));
        GameState.player.energy += stage.stamina; // Refund energy
        saveGame();
        return;
    }
    
    const attackDeck = validation.deck;
    const playerStats = calculateDeckBattleStats(attackDeck);
    
    GameState.battleState = {
        type: 'quest',
        chapter: chapterIndex,
        stage: stageIndex,
        playerDeck: attackDeck,
        player: {
            name: 'Your Heroes',
            image: '⚔️',
            ...playerStats,
            currentHp: playerStats.hp
        },
        enemy: {
            ...stage.enemy,
            currentHp: stage.enemy.hp,
            def: Math.floor(stage.enemy.atk / 2),
            rarity: 'QUEST ENEMY'
        },
        rewards: {
            gold: stage.gold,
            exp: stage.exp
        },
        story: stage.story
    };
    
    showBattleIntro();
}

// Start PvP Battle
function startPvPBattle() {
    // Validate attack deck
    const validation = validateDeckForBattle('attack');
    if (!validation.valid) {
        showDialog('No Attack Deck!', validation.message, '🎴', () => switchTab('deck'));
        return;
    }
    
    const attackDeck = validation.deck;
    const playerStats = calculateDeckBattleStats(attackDeck);
    
    // Generate random enemy deck (simulating another player's defense deck)
    const enemyDeckSize = randomInt(3, 5);
    const enemyCards = [];
    for (let i = 0; i < enemyDeckSize; i++) {
        const enemyBase = CardDatabase[Math.floor(Math.random() * CardDatabase.length)];
        enemyCards.push({
            ...enemyBase,
            level: Math.max(1, GameState.player.level + randomInt(-3, 3))
        });
    }
    
    const enemyStats = {
        atk: enemyCards.reduce((sum, c) => sum + c.baseAtk, 0),
        def: enemyCards.reduce((sum, c) => sum + c.baseDef, 0),
        hp: enemyCards.reduce((sum, c) => sum + c.baseHp, 0)
    };
    
    const enemyNames = ['Shadow Knight', 'Dark Mage', 'Storm Rider', 'Iron Guard', 'Phoenix Master'];
    
    GameState.battleState = {
        type: 'pvp',
        playerDeck: attackDeck,
        player: {
            name: 'Your Heroes',
            image: '⚔️',
            ...playerStats,
            currentHp: playerStats.hp
        },
        enemy: {
            name: enemyNames[Math.floor(Math.random() * enemyNames.length)] + "'s Defense",
            image: '🛡️',
            ...enemyStats,
            currentHp: enemyStats.hp,
            rarity: 'PLAYER',
            cards: enemyCards
        },
        rewards: {
            gold: 500 + GameState.player.level * 50,
            exp: 50 + GameState.player.level * 10
        }
    };
    
    showBattleIntro();
}

// Start Boss Battle
function startBossBattle() {
    // Validate attack deck
    const validation = validateDeckForBattle('attack');
    if (!validation.valid) {
        showDialog('No Attack Deck!', validation.message, '🎴', () => switchTab('deck'));
        return;
    }
    
    const attackDeck = validation.deck;
    const playerStats = calculateDeckBattleStats(attackDeck);
    
    const bosses = [
        { name: 'Ancient Dragon', hp: 5000, atk: 400, def: 250, image: '🐲' },
        { name: 'Demon King', hp: 6000, atk: 450, def: 200, image: '😈' },
        { name: 'Fallen Seraph', hp: 4500, atk: 500, def: 180, image: '👼' },
        { name: 'World Serpent', hp: 7000, atk: 350, def: 300, image: '🐍' }
    ];
    
    const boss = bosses[Math.floor(Math.random() * bosses.length)];
    
    GameState.battleState = {
        type: 'boss',
        playerDeck: attackDeck,
        player: {
            name: 'Your Heroes',
            image: '⚔️',
            ...playerStats,
            currentHp: playerStats.hp
        },
        enemy: {
            ...boss,
            currentHp: boss.hp,
            rarity: 'BOSS'
        },
        rewards: {
            gold: 2000 + GameState.player.level * 100,
            exp: 200 + GameState.player.level * 20
        }
    };
    
    showBattleIntro();
}

// Get the best card from player's collection
function getBestCard() {
    return GameState.cards.reduce((best, card) => {
        const stats = calculateCardStats(card);
        const bestStats = best ? calculateCardStats(best) : { atk: 0, def: 0 };
        return stats.atk + stats.def > bestStats.atk + bestStats.def ? card : best;
    }, null);
}

// Show Battle Intro Screen - Side by Side Layout (Heroes LEFT, Enemy RIGHT)
function showBattleIntro() {
    showScreen('battleScreen');
    stopAutoBattle();
    
    const { player, enemy, playerDeck, story, type } = GameState.battleState;
    const playerRealm = GameState.player.realm;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[playerRealm] || '❓';
    const realmName = { demon: 'Demon', god: 'God', man: 'Human' }[playerRealm] || 'Unknown';
    
    // Generate scattered positions for intro
    const heroPositions = generateScatteredPositions(playerDeck ? playerDeck.length : 1, 'left');
    
    // Get synergy bonuses for display
    const synergyBonuses = player.synergyBonuses || [];
    
    $('battleContent').innerHTML = `
        <div class="flex flex-col h-full bg-gradient-to-b from-red-950/30 via-purple-950/20 to-black overflow-hidden">
            <!-- Story Text -->
            ${story ? `
                <div class="flex-shrink-0 p-2 text-center bg-black/30">
                    <p class="text-amber-200 italic text-xs animate-fadeIn">"${story}"</p>
                </div>
            ` : ''}
            
            <!-- VS Screen - Scattered Layout -->
            <div class="flex-1 relative overflow-hidden" style="min-height: 220px;">
                <!-- Background Effects -->
                <div class="absolute inset-0 pointer-events-none overflow-hidden">
                    <div class="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-blue-600/20 rounded-full blur-2xl"></div>
                    <div class="absolute top-1/2 right-1/4 translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-red-600/20 rounded-full blur-2xl"></div>
                </div>
                
                <!-- Battle Field -->
                <div class="absolute inset-0">
                    <!-- LEFT: Player Heroes (scattered) -->
                    <div class="absolute left-0 top-0 bottom-0 w-[45%]">
                        ${playerDeck ? playerDeck.map((c, i) => {
                            const pos = heroPositions[i];
                            return `
                                <div class="absolute animate-slideRight" 
                                     style="left: ${pos.x}%; top: ${pos.y}%; transform: translate(-50%, -50%); z-index: ${10 + i}; animation-delay: ${i * 0.1}s;">
                                    <div class="text-3xl ${c.type === playerRealm ? 'ring-2 ring-amber-400/60 rounded-full bg-amber-900/30' : ''} p-1" 
                                         style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.6));">
                                        ${c.image}
                                    </div>
                                </div>
                            `;
                        }).join('') : `<div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl">${player.image}</div>`}
                    </div>
                    
                    <!-- CENTER: VS Badge -->
                    <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                        <div class="text-4xl font-black text-amber-500 animate-pulse" style="text-shadow: 0 0 20px rgba(255,165,0,0.8);">
                            ⚔️
                        </div>
                    </div>
                    
                    <!-- RIGHT: Enemy -->
                    <div class="absolute right-0 top-0 bottom-0 w-[45%] flex items-center justify-center">
                        <div class="text-6xl animate-slideLeft animate-float" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.6)) drop-shadow(0 0 15px rgba(255,0,0,0.4));">
                            ${enemy.image}
                        </div>
                    </div>
                </div>
                
                <!-- Stats Overlay -->
                <div class="absolute bottom-2 left-2 right-2 flex justify-between pointer-events-none">
                    <!-- Player Stats -->
                    <div class="bg-black/60 rounded-lg px-2 py-1 backdrop-blur-sm">
                        <div class="text-[10px] font-bold text-green-400">${player.name}</div>
                        <div class="text-[8px] text-gray-300">${realmEmoji} ${realmName} | ${player.synergyPercent || 0}% Synergy</div>
                        <div class="text-[9px] text-green-300">❤️${formatNumber(player.hp)} ⚔️${formatNumber(player.atk)} 🛡️${formatNumber(player.def)}</div>
                        ${synergyBonuses.length > 0 ? `
                            <div class="text-[7px] mt-1 space-y-0.5">
                                ${synergyBonuses.slice(0, 2).map(b => `<div class="${b.color}">${b.name}: ${b.value}</div>`).join('')}
                            </div>
                        ` : ''}
                    </div>
                    
                    <!-- Enemy Stats -->
                    <div class="bg-black/60 rounded-lg px-2 py-1 backdrop-blur-sm text-right">
                        <div class="text-[10px] font-bold text-red-400">${enemy.name}</div>
                        <div class="text-[8px] text-red-300">${enemy.rarity || 'ENEMY'}</div>
                        <div class="text-[9px] text-red-300">❤️${formatNumber(enemy.hp)} ⚔️${formatNumber(enemy.atk)}</div>
                    </div>
                </div>
            </div>
            
            <!-- Battle Start Buttons -->
            <div class="flex-shrink-0 p-3 bg-gradient-to-t from-black to-transparent">
                <div class="relative max-w-xs mx-auto">
                    <button class="game-btn-primary w-full py-4 rounded-xl text-xl font-bold shadow-xl" onclick="startBattleFromIntro()" style="animation: pulse 2s infinite;">
                        ⚔️ START BATTLE
                    </button>
                    <button class="absolute top-1.5 right-1.5 px-2 py-1 rounded text-xs font-bold bg-green-700/90 border border-green-500 text-white hover:bg-green-600 transition-all" onclick="startAutoBattleFromIntro()">
                        🤖 AUTO
                    </button>
                </div>
                <button class="w-full mt-2 py-1 text-gray-500 text-xs hover:text-gray-300 transition-colors" onclick="fleeBattle()">
                    ← Retreat
                </button>
            </div>
        </div>
    `;
}

// Start battle from intro
function startBattleFromIntro() {
    renderBattleScreen();
}

// Start auto battle from intro
function startAutoBattleFromIntro() {
    renderBattleScreen();
    setTimeout(() => toggleAutoBattle(), 500);
}

// Render Battle Screen - Side by Side Layout (Heroes LEFT, Enemy RIGHT)
function renderBattleScreen() {
    showScreen('battleScreen');
    
    const { player, enemy, playerDeck } = GameState.battleState;
    const playerRealm = GameState.player.realm;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[playerRealm] || '❓';
    
    // Generate scattered positions for heroes
    const heroPositions = generateScatteredPositions(playerDeck ? playerDeck.length : 1, 'left');
    
    $('battleContent').innerHTML = `
        <div id="battleArena" class="flex flex-col h-full relative overflow-hidden bg-gradient-to-b from-gray-900 via-purple-950/30 to-gray-900">
            <!-- Damage Numbers Container -->
            <div id="damageNumbers" class="absolute inset-0 pointer-events-none z-50 overflow-hidden"></div>
            
            <!-- Skill Effect Container -->
            <div id="skillEffects" class="absolute inset-0 pointer-events-none z-40 overflow-hidden"></div>
            
            <!-- HP Bars Section -->
            <div class="flex-shrink-0 p-2 pt-3">
                <div class="flex gap-2">
                    <!-- Player HP -->
                    <div class="flex-1">
                        <div class="flex items-center gap-1 mb-1">
                            <span class="text-sm">${realmEmoji}</span>
                            <span class="text-[10px] text-green-400 font-bold truncate">YOUR HEROES</span>
                            ${player.synergyPercent > 0 ? `<span class="text-[8px] text-amber-400 bg-amber-900/30 px-1 rounded">⚡${player.synergyPercent}%</span>` : ''}
                        </div>
                        <div class="w-full h-3 bg-gray-800/80 rounded-full overflow-hidden border border-green-900/50">
                            <div id="playerHpBar" class="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all duration-300" style="width: ${(player.currentHp / player.hp) * 100}%"></div>
                        </div>
                        <div id="playerHpText" class="text-[9px] text-green-300 mt-0.5 font-bold">${formatNumber(player.currentHp)} / ${formatNumber(player.hp)}</div>
                    </div>
                    
                    <!-- VS -->
                    <div class="flex-shrink-0 flex items-center px-1">
                        <span class="text-amber-500 text-sm font-bold">⚔️</span>
                    </div>
                    
                    <!-- Enemy HP -->
                    <div class="flex-1">
                        <div class="flex items-center justify-end gap-1 mb-1">
                            <span class="text-[10px] text-red-400 font-bold truncate">${enemy.name}</span>
                            <span class="text-[8px] text-red-300 bg-red-900/30 px-1 rounded">${enemy.rarity || 'ENEMY'}</span>
                        </div>
                        <div class="w-full h-3 bg-gray-800/80 rounded-full overflow-hidden border border-red-900/50">
                            <div id="enemyHpBar" class="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-300" style="width: ${(enemy.currentHp / enemy.hp) * 100}%"></div>
                        </div>
                        <div id="enemyHpText" class="text-[9px] text-red-300 mt-0.5 font-bold text-right">${formatNumber(enemy.currentHp)} / ${formatNumber(enemy.hp)}</div>
                    </div>
                </div>
            </div>
            
            <!-- Battle Arena - Scattered Characters -->
            <div class="flex-1 relative overflow-hidden" style="min-height: 200px;">
                <!-- Background Effects -->
                <div class="absolute inset-0 pointer-events-none">
                    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-purple-600/15 rounded-full blur-2xl"></div>
                </div>
                
                <!-- Battle Field Container -->
                <div id="battleField" class="absolute inset-0">
                    
                    <!-- LEFT SIDE: Player Heroes (scattered) -->
                    <div id="playerSprites" class="absolute left-0 top-0 bottom-0 w-1/2">
                        ${playerDeck ? playerDeck.map((c, i) => {
                            const pos = heroPositions[i];
                            // Get evolved name and image
                            const baseCardData = CardDatabase.find(card => card.id === c.id);
                            const baseName = baseCardData?.name || c.name;
                            const baseImage = baseCardData?.image || c.image;
                            const displayImage = getEvolvedImage(baseName, baseImage, c.evolved || 0);
                            const displayName = getEvolvedName(baseName, c.evolved || 0);
                            
                            return `
                                <div class="hero-sprite absolute transition-all duration-200" 
                                     data-hero="${i}" 
                                     data-skill="${c.skill}"
                                     data-card-name="${displayName}"
                                     data-card-image="${displayImage}"
                                     style="left: ${pos.x}%; top: ${pos.y}%; transform: translate(-50%, -50%); z-index: ${10 + i};">
                                    <div class="text-2xl ${c.type === playerRealm ? 'ring-2 ring-amber-400/60 rounded-full bg-amber-900/30' : ''} p-1" 
                                         style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.6));">
                                        ${displayImage}
                                    </div>
                                    <div class="absolute -bottom-3 left-1/2 -translate-x-1/2 text-[7px] text-white bg-black/80 px-1 rounded whitespace-nowrap">
                                        ${displayName.split(' ')[0].substring(0, 6)}
                                    </div>
                                </div>
                            `;
                        }).join('') : `<div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl">${player.image}</div>`}
                    </div>
                    
                    <!-- CENTER: VS Divider Line -->
                    <div class="absolute left-1/2 top-1/4 bottom-1/4 w-px bg-gradient-to-b from-transparent via-amber-500/30 to-transparent"></div>
                    <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                        <div class="text-2xl font-black text-amber-500/80">⚔️</div>
                    </div>
                    
                    <!-- RIGHT SIDE: Enemy -->
                    <div id="enemySection" class="absolute right-0 top-0 bottom-0 w-1/2 flex items-center justify-center">
                        <div id="enemySprite" class="text-5xl transition-all duration-200" style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.5)) drop-shadow(0 0 10px rgba(255,50,50,0.3));">
                            ${enemy.image}
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Bottom Section: Attack Button -->
            <div class="flex-shrink-0 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent p-3 pt-4">
                <!-- Attack Button with Auto -->
                <div class="relative max-w-xs mx-auto">
                    <button id="attackBtn" class="game-btn-primary w-full py-4 rounded-xl text-2xl font-bold shadow-xl active:scale-95 transition-transform" onclick="doBattleAction('attack')">
                        ⚔️ ATTACK
                    </button>
                    <button id="autoBtn" class="absolute top-1.5 right-1.5 px-2 py-1 rounded text-xs font-bold bg-gray-700/90 border border-gray-500 text-gray-300 hover:bg-green-700 hover:border-green-500 hover:text-white transition-all" onclick="toggleAutoBattle()">
                        <span id="autoText">🤖 AUTO</span>
                    </button>
                </div>
                
                <!-- Minimal Battle Log -->
                <div id="battleLog" class="mt-2 text-center text-[10px] text-gray-400 h-4 overflow-hidden">
                    <div class="text-amber-400">⚔️ Battle Start!</div>
                </div>
            </div>
        </div>
    `;
}

// Generate scattered positions for characters
function generateScatteredPositions(count, side) {
    const positions = [];
    const usedAreas = [];
    
    for (let i = 0; i < count; i++) {
        let attempts = 0;
        let pos;
        
        do {
            // Generate random position within bounds
            pos = {
                x: 25 + Math.random() * 50, // 25% to 75% of the half
                y: 25 + Math.random() * 50  // 25% to 75% vertically
            };
            attempts++;
        } while (isTooClose(pos, usedAreas, 20) && attempts < 20);
        
        usedAreas.push(pos);
        positions.push(pos);
    }
    
    return positions;
}

// Check if position is too close to existing positions
function isTooClose(pos, existing, minDist) {
    for (const p of existing) {
        const dist = Math.sqrt(Math.pow(pos.x - p.x, 2) + Math.pow(pos.y - p.y, 2));
        if (dist < minDist) return true;
    }
    return false;
}

// Toggle Auto Battle
function toggleAutoBattle() {
    isAutoBattling = !isAutoBattling;
    const autoBtn = $('autoBtn');
    const autoText = $('autoText');
    
    if (isAutoBattling) {
        autoBtn.classList.remove('bg-gray-700', 'border-gray-500', 'text-gray-300');
        autoBtn.classList.add('bg-green-600', 'border-green-400', 'text-white');
        autoText.textContent = '🤖 STOP';
        doAutoBattleTurn();
    } else {
        stopAutoBattle();
    }
}

// Stop Auto Battle
function stopAutoBattle() {
    isAutoBattling = false;
    if (autoBattleInterval) {
        clearTimeout(autoBattleInterval);
        autoBattleInterval = null;
    }
    const autoBtn = $('autoBtn');
    const autoText = $('autoText');
    if (autoBtn) {
        autoBtn.classList.remove('bg-green-600', 'border-green-400', 'text-white');
        autoBtn.classList.add('bg-gray-700', 'border-gray-500', 'text-gray-300');
    }
    if (autoText) autoText.textContent = '🤖 AUTO';
}

// Auto battle turn
function doAutoBattleTurn() {
    if (!isAutoBattling) return;
    
    doBattleAction('attack');
    
    // Schedule next turn
    autoBattleInterval = setTimeout(() => {
        if (isAutoBattling && GameState.battleState) {
            doAutoBattleTurn();
        }
    }, 1500);
}

// Show damage number floating up - MORE EPIC with varied styles
function showDamageNumber(damage, isEnemy = true, isCrit = false, isHeal = false) {
    const container = $('damageNumbers');
    if (!container) return;
    
    // If enemy is attacking (isEnemy = false), show damage on EACH hero
    if (!isEnemy && !isHeal) {
        showDamageOnEachHero(damage, isCrit);
        return;
    }
    
    // Calculate size based on damage - bigger damage = bigger number
    const baseSize = 18;
    const damageScale = Math.min(damage / 200, 2.5); // Cap at 2.5x
    const size = Math.floor(baseSize + damageScale * 14);
    
    // Position on enemy (right side)
    const xPos = 60 + Math.random() * 25;
    const yPos = 25 + Math.random() * 30;
    
    // Color based on damage type
    let color = '#ff4444';
    let glowColor = '#ff0000';
    let prefix = '-';
    
    if (isHeal) {
        color = '#44ffaa';
        glowColor = '#00ffaa';
        prefix = '+';
    }
    
    if (isCrit) {
        color = '#ffdd00';
        glowColor = '#ffaa00';
    }
    
    // Create main damage number
    const dmgEl = document.createElement('div');
    dmgEl.className = 'damage-number';
    dmgEl.style.cssText = `
        position: absolute;
        left: ${xPos}%;
        top: ${yPos}%;
        font-size: ${size}px;
        font-weight: 900;
        font-family: 'Cinzel', serif;
        color: ${color};
        text-shadow: 
            -2px -2px 0 #000,
            2px -2px 0 #000,
            -2px 2px 0 #000,
            2px 2px 0 #000,
            0 0 10px ${glowColor},
            0 0 20px ${glowColor};
        pointer-events: none;
        z-index: 100;
        animation: damageFloat 1s ease-out forwards;
        letter-spacing: 2px;
    `;
    
    // Format damage with commas for large numbers
    const formattedDamage = Math.floor(damage).toLocaleString();
    dmgEl.textContent = prefix + formattedDamage;
    
    // Add CRIT text for critical hits
    if (isCrit) {
        const critLabel = document.createElement('div');
        critLabel.style.cssText = `
            position: absolute;
            left: ${xPos}%;
            top: ${yPos - 8}%;
            font-size: 14px;
            font-weight: bold;
            color: #ff6600;
            text-shadow: 0 0 8px #ff6600, 0 0 15px #ff3300;
            pointer-events: none;
            z-index: 101;
            animation: damageFloat 1s ease-out forwards;
        `;
        critLabel.textContent = '💥 CRITICAL!';
        container.appendChild(critLabel);
        setTimeout(() => critLabel.remove(), 1000);
    }
    
    // Add heal indicator
    if (isHeal) {
        const healLabel = document.createElement('div');
        healLabel.style.cssText = `
            position: absolute;
            left: ${xPos}%;
            top: ${yPos - 6}%;
            font-size: 12px;
            font-weight: bold;
            color: #44ffaa;
            text-shadow: 0 0 8px #00ff88;
            pointer-events: none;
            z-index: 101;
            animation: damageFloat 1s ease-out forwards;
        `;
        healLabel.textContent = '💚 HEAL';
        container.appendChild(healLabel);
        setTimeout(() => healLabel.remove(), 1000);
    }
    
    container.appendChild(dmgEl);
    setTimeout(() => dmgEl.remove(), 1000);
    
    // Add hit sparks for enemy damage
    if (!isHeal) {
        const sparkCount = isCrit ? 6 : 4;
        for (let i = 0; i < sparkCount; i++) {
            const spark = document.createElement('div');
            spark.textContent = ['✦', '✧', '⚡', '💥'][Math.floor(Math.random() * 4)];
            spark.style.cssText = `
                position: absolute;
                left: ${xPos + (Math.random() - 0.5) * 15}%;
                top: ${yPos + (Math.random() - 0.5) * 15}%;
                font-size: ${10 + Math.random() * 8}px;
                color: ${isCrit ? '#ffdd00' : '#ffffff'};
                pointer-events: none;
                z-index: 99;
                animation: sparkle 0.6s ease-out forwards;
                animation-delay: ${Math.random() * 0.15}s;
            `;
            container.appendChild(spark);
            setTimeout(() => spark.remove(), 700);
        }
    }
}

// Show damage numbers on EACH hero when enemy attacks
function showDamageOnEachHero(totalDamage, isCrit) {
    const container = $('damageNumbers');
    const playerSprites = $('playerSprites');
    if (!container || !playerSprites) return;
    
    const heroes = playerSprites.querySelectorAll('.hero-sprite');
    const heroCount = heroes.length;
    if (heroCount === 0) return;
    
    // Distribute damage among heroes with some variance
    const baseDamagePerHero = Math.floor(totalDamage / heroCount);
    
    heroes.forEach((hero, index) => {
        const rect = hero.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        
        // Get hero position
        const heroX = ((rect.left - containerRect.left + rect.width/2) / containerRect.width) * 100;
        const heroY = ((rect.top - containerRect.top) / containerRect.height) * 100;
        
        // Variance in damage display (-20% to +20%)
        const variance = 0.8 + Math.random() * 0.4;
        const heroDamage = Math.floor(baseDamagePerHero * variance);
        
        // Size based on damage
        const baseSize = 14;
        const damageScale = Math.min(heroDamage / 100, 2);
        const size = Math.floor(baseSize + damageScale * 10);
        
        // Stagger the appearance
        setTimeout(() => {
            // Main damage number
            const dmgEl = document.createElement('div');
            dmgEl.className = 'damage-number';
            
            const color = isCrit ? '#ffdd00' : '#ff4444';
            const glowColor = isCrit ? '#ffaa00' : '#ff0000';
            
            dmgEl.style.cssText = `
                position: absolute;
                left: ${heroX + (Math.random() - 0.5) * 8}%;
                top: ${heroY - 5}%;
                font-size: ${size}px;
                font-weight: 900;
                font-family: 'Cinzel', serif;
                color: ${color};
                text-shadow: 
                    -2px -2px 0 #000,
                    2px -2px 0 #000,
                    -2px 2px 0 #000,
                    2px 2px 0 #000,
                    0 0 8px ${glowColor},
                    0 0 15px ${glowColor};
                pointer-events: none;
                z-index: 100;
                animation: damageFloat 1.2s ease-out forwards;
                letter-spacing: 1px;
            `;
            dmgEl.textContent = '-' + heroDamage.toLocaleString();
            container.appendChild(dmgEl);
            setTimeout(() => dmgEl.remove(), 1200);
            
            // Add small hit effect emoji
            const hitEmoji = document.createElement('div');
            const emojis = ['💢', '💥', '⚡', '✦', '🔥'];
            hitEmoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            hitEmoji.style.cssText = `
                position: absolute;
                left: ${heroX}%;
                top: ${heroY + 5}%;
                font-size: ${12 + Math.random() * 8}px;
                pointer-events: none;
                z-index: 99;
                animation: sparkle 0.8s ease-out forwards;
            `;
            container.appendChild(hitEmoji);
            setTimeout(() => hitEmoji.remove(), 800);
            
        }, index * 60); // Stagger by 60ms each
    });
    
    // Show CRIT label if critical
    if (isCrit) {
        setTimeout(() => {
            const critLabel = document.createElement('div');
            critLabel.style.cssText = `
                position: absolute;
                left: 25%;
                top: 20%;
                font-size: 18px;
                font-weight: 900;
                color: #ff6600;
                text-shadow: 0 0 10px #ff6600, 0 0 20px #ff3300, 2px 2px 0 #000;
                pointer-events: none;
                z-index: 102;
                animation: damageFloat 1.2s ease-out forwards;
            `;
            critLabel.textContent = '💥 CRITICAL HIT!';
            container.appendChild(critLabel);
            setTimeout(() => critLabel.remove(), 1200);
        }, 100);
    }
}

// Show attack slash/energy animation - Compact and contained
function showAttackAnimation(isEnemy = false, isCrit = false) {
    const container = $('skillEffects');
    if (!container) return;
    
    // If enemy is attacking, show effects on EACH hero
    if (!isEnemy) {
        showAttackOnEachHero(isCrit);
        return;
    }
    
    // When player attacks enemy - single target on the right
    const xPos = '72%';
    const yPos = '45%';
    
    // Create slash effects
    const colors = isCrit 
        ? ['#ffcc00', '#ff8800', '#ffffff'] 
        : ['#ff3333', '#ff6666', '#ffffff'];
    
    // Create X-slash pattern
    const slashAngles = isCrit ? [-45, 45, 0] : [-45, 45];
    slashAngles.forEach((angle, i) => {
        const slash = document.createElement('div');
        slash.style.cssText = `
            position: absolute;
            left: ${xPos};
            top: ${yPos};
            width: 60px;
            height: ${isCrit ? 5 : 4}px;
            margin-left: -30px;
            margin-top: -2px;
            background: linear-gradient(90deg, 
                transparent 0%, 
                ${colors[0]} 20%, 
                ${colors[2]} 50%, 
                ${colors[0]} 80%, 
                transparent 100%);
            transform: rotate(${angle}deg);
            pointer-events: none;
            z-index: 45;
            border-radius: 2px;
            box-shadow: 0 0 10px ${colors[0]};
            animation: slashFade 0.35s ease-out forwards;
            animation-delay: ${i * 0.05}s;
        `;
        container.appendChild(slash);
        setTimeout(() => slash.remove(), 450);
    });
    
    // Energy burst
    const burst = document.createElement('div');
    const burstSize = isCrit ? 60 : 45;
    burst.style.cssText = `
        position: absolute;
        left: ${xPos};
        top: ${yPos};
        width: ${burstSize}px;
        height: ${burstSize}px;
        margin-left: -${burstSize/2}px;
        margin-top: -${burstSize/2}px;
        background: radial-gradient(circle, 
            ${colors[2]}88 0%, 
            ${colors[0]}44 40%, 
            transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        z-index: 44;
        animation: energyBurst 0.4s ease-out forwards;
    `;
    container.appendChild(burst);
    setTimeout(() => burst.remove(), 500);
    
    // Impact ring
    const ring = document.createElement('div');
    ring.style.cssText = `
        position: absolute;
        left: ${xPos};
        top: ${yPos};
        width: 20px;
        height: 20px;
        margin-left: -10px;
        margin-top: -10px;
        border: 2px solid ${colors[0]};
        border-radius: 50%;
        pointer-events: none;
        z-index: 43;
        animation: impactRing 0.4s ease-out forwards;
    `;
    container.appendChild(ring);
    setTimeout(() => ring.remove(), 500);
    
    // Hit sparks
    const sparkCount = isCrit ? 6 : 4;
    for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement('div');
        const angle = (i / sparkCount) * 360 + Math.random() * 45;
        const distance = 20 + Math.random() * 25;
        
        spark.textContent = isCrit ? '✨' : '✦';
        spark.style.cssText = `
            position: absolute;
            left: ${xPos};
            top: ${yPos};
            font-size: ${isCrit ? 14 : 10}px;
            pointer-events: none;
            z-index: 46;
            animation: sparkExplode 0.4s ease-out forwards;
            --angle: ${angle}deg;
            --distance: ${distance}px;
        `;
        container.appendChild(spark);
        setTimeout(() => spark.remove(), 500);
    }
}

// Show attack effects on EACH hero when enemy attacks
function showAttackOnEachHero(isCrit) {
    const container = $('skillEffects');
    const playerSprites = $('playerSprites');
    if (!container || !playerSprites) return;
    
    const heroes = playerSprites.querySelectorAll('.hero-sprite');
    const colors = isCrit 
        ? ['#ff0000', '#ff4444', '#ffffff'] 
        : ['#ff6600', '#ff9944', '#ffcc88'];
    
    // Show effects on each hero with slight delay
    heroes.forEach((hero, index) => {
        const rect = hero.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        
        // Get hero position relative to container
        const heroX = ((rect.left - containerRect.left + rect.width/2) / containerRect.width) * 100;
        const heroY = ((rect.top - containerRect.top + rect.height/2) / containerRect.height) * 100;
        
        setTimeout(() => {
            // Slash effect on each hero
            const slashAngles = isCrit ? [-30, 30] : [randomInt(-60, 60)];
            slashAngles.forEach((angle, i) => {
                const slash = document.createElement('div');
                slash.style.cssText = `
                    position: absolute;
                    left: ${heroX}%;
                    top: ${heroY}%;
                    width: 50px;
                    height: ${isCrit ? 5 : 4}px;
                    margin-left: -25px;
                    margin-top: -2px;
                    background: linear-gradient(90deg, 
                        transparent 0%, 
                        ${colors[0]} 20%, 
                        ${colors[2]} 50%, 
                        ${colors[0]} 80%, 
                        transparent 100%);
                    transform: rotate(${angle}deg);
                    pointer-events: none;
                    z-index: 45;
                    border-radius: 2px;
                    box-shadow: 0 0 12px ${colors[0]};
                    animation: slashFade 0.4s ease-out forwards;
                `;
                container.appendChild(slash);
                setTimeout(() => slash.remove(), 500);
            });
            
            // Impact burst on each hero
            const burst = document.createElement('div');
            const burstSize = isCrit ? 50 : 40;
            burst.style.cssText = `
                position: absolute;
                left: ${heroX}%;
                top: ${heroY}%;
                width: ${burstSize}px;
                height: ${burstSize}px;
                margin-left: -${burstSize/2}px;
                margin-top: -${burstSize/2}px;
                background: radial-gradient(circle, 
                    ${colors[2]}aa 0%, 
                    ${colors[0]}66 40%, 
                    transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 44;
                animation: energyBurst 0.5s ease-out forwards;
            `;
            container.appendChild(burst);
            setTimeout(() => burst.remove(), 600);
            
            // Sparks on each hero
            const sparkCount = isCrit ? 5 : 3;
            for (let j = 0; j < sparkCount; j++) {
                const spark = document.createElement('div');
                const sparkAngle = (j / sparkCount) * 360 + Math.random() * 60;
                const distance = 15 + Math.random() * 20;
                
                spark.textContent = ['💥', '✦', '⚡', '✨'][Math.floor(Math.random() * 4)];
                spark.style.cssText = `
                    position: absolute;
                    left: ${heroX}%;
                    top: ${heroY}%;
                    font-size: ${isCrit ? 12 : 10}px;
                    pointer-events: none;
                    z-index: 46;
                    animation: sparkExplode 0.5s ease-out forwards;
                    --angle: ${sparkAngle}deg;
                    --distance: ${distance}px;
                `;
                container.appendChild(spark);
                setTimeout(() => spark.remove(), 600);
            }
            
            // Flash the hero
            hero.style.filter = 'brightness(3) saturate(0)';
            setTimeout(() => {
                hero.style.filter = '';
            }, 150);
            
        }, index * 80); // Stagger the effects
    });
    
    // Screen shake for enemy attack
    shakeScreen(isCrit ? 'heavy' : 'normal');
}

// Show enemy hit reaction - Flash white and shake
function showEnemyHitReaction() {
    const enemySprite = $('enemySprite');
    if (!enemySprite) return;
    
    // Add hit class for animation
    enemySprite.classList.add('hit');
    
    // Add a flash overlay on the enemy
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at center, rgba(255,255,255,0.8) 0%, transparent 70%);
        pointer-events: none;
        animation: fadeOut 0.3s ease-out forwards;
    `;
    enemySprite.parentElement.appendChild(flash);
    
    setTimeout(() => {
        enemySprite.classList.remove('hit');
        flash.remove();
    }, 400);
}

// Show player attack animation - Heroes lunge RIGHT toward enemy
function showPlayerAttackAnimation() {
    const playerSprites = $('playerSprites');
    if (!playerSprites) return;
    
    // Animate all heroes lunging forward (to the right toward enemy)
    const heroes = playerSprites.querySelectorAll('.hero-sprite');
    heroes.forEach((hero, i) => {
        setTimeout(() => {
            // Quick lunge to the right
            hero.style.transition = 'transform 0.15s ease-out';
            hero.style.transform = hero.style.transform + ' translateX(20px) scale(1.2)';
            
            setTimeout(() => {
                hero.style.transform = hero.style.transform.replace(' translateX(20px) scale(1.2)', '');
            }, 150);
        }, i * 30);
    });
}

// Show skill activation effect - Compact and Epic
function showSkillEffect(skill, heroIndex) {
    const container = $('skillEffects');
    if (!container) return;
    
    // Get effect type based on skill
    const effects = {
        'damage': { icon: '💥', color: '#ff4444', particles: ['🔥', '💫', '✨'], name: 'explosion' },
        'heal': { icon: '💚', color: '#44ff88', particles: ['💚', '✨', '🌟'], name: 'heal' },
        'lifesteal': { icon: '🧛', color: '#ff44ff', particles: ['💀', '💜', '✨'], name: 'drain' },
        'buff_atk': { icon: '⚔️', color: '#ff8844', particles: ['⚔️', '🔥', '✨'], name: 'power' },
        'buff_def': { icon: '🛡️', color: '#4488ff', particles: ['🛡️', '💎', '✨'], name: 'shield' },
        'debuff_atk': { icon: '⬇️', color: '#ff44ff', particles: ['💀', '💜', '✨'], name: 'curse' }
    };
    
    const effect = effects[skill.type] || effects['damage'];
    
    // Create compact skill overlay
    const overlay = document.createElement('div');
    overlay.className = 'skill-overlay';
    overlay.style.cssText = `
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at center, ${effect.color}50 0%, rgba(0,0,0,0.85) 60%);
        z-index: 60;
        animation: fadeIn 0.2s ease-out;
        overflow: hidden;
    `;
    
    // Create compact skill banner
    overlay.innerHTML = `
        <div class="skill-activation text-center px-3" style="max-width: 250px;">
            <!-- Card Image with glow -->
            <div class="relative inline-block mb-2">
                <div class="text-4xl" style="filter: drop-shadow(0 0 15px ${effect.color});">
                    ${skill.cardImage}
                </div>
                <div class="absolute inset-0 -m-3 border-2 border-dashed rounded-full animate-spin" style="border-color: ${effect.color}; animation-duration: 2s;"></div>
            </div>
            
            <!-- Card name -->
            <div class="text-sm font-bold text-white mb-1" style="text-shadow: 0 0 10px ${effect.color};">
                ${skill.card}
            </div>
            
            <!-- Skill name -->
            <div class="text-lg font-black tracking-wide" style="color: ${effect.color}; text-shadow: 0 0 15px ${effect.color};">
                ${effect.icon} ${skill.name.toUpperCase()} ${effect.icon}
            </div>
            
            <!-- Power indicator -->
            ${skill.power > 0 ? `
                <div class="mt-2 inline-block px-2 py-1 rounded-full text-xs" style="background: ${effect.color}30; border: 1px solid ${effect.color};">
                    <span class="text-white font-bold">POWER: ${skill.power}</span>
                </div>
            ` : ''}
        </div>
    `;
    
    container.appendChild(overlay);
    
    // Subtle screen flash
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: absolute;
        inset: 0;
        background: ${effect.color};
        opacity: 0.4;
        z-index: 59;
        animation: screenFlash 0.3s ease-out;
    `;
    container.appendChild(flash);
    
    // Contained particle burst
    for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        const angle = (i / 8) * 360;
        const delay = Math.random() * 0.1;
        const emoji = effect.particles[Math.floor(Math.random() * effect.particles.length)];
        const distance = 30 + Math.random() * 40;
        
        particle.textContent = emoji;
        particle.style.cssText = `
            position: absolute;
            left: 50%;
            top: 50%;
            font-size: ${10 + Math.random() * 6}px;
            pointer-events: none;
            z-index: 61;
            animation: skillParticleExpand 0.8s ${delay}s ease-out forwards;
            --angle: ${angle}deg;
            --distance: ${distance}px;
        `;
        container.appendChild(particle);
        
        setTimeout(() => particle.remove(), 1000);
    }
    
    // Single compact energy wave
    const wave = document.createElement('div');
    wave.style.cssText = `
        position: absolute;
        left: 50%;
        top: 50%;
        width: 30px;
        height: 30px;
        margin-left: -15px;
        margin-top: -15px;
        border: 2px solid ${effect.color};
        border-radius: 50%;
        z-index: 58;
        animation: energyWave 0.6s ease-out forwards;
    `;
    container.appendChild(wave);
    setTimeout(() => wave.remove(), 800);
    
    // Remove overlay after animation (1.2 seconds - faster)
    setTimeout(() => {
        overlay.style.animation = 'fadeOut 0.2s ease-out forwards';
        setTimeout(() => {
            overlay.remove();
            flash.remove();
        }, 200);
    }, 1200);
}

// Screen shake effect
function shakeScreen(intensity = 'normal') {
    const arena = $('battleArena');
    if (!arena) return;
    
    const shakeClass = intensity === 'heavy' ? 'shake-heavy' : 'shake-normal';
    arena.classList.add(shakeClass);
    setTimeout(() => arena.classList.remove(shakeClass), 300);
}

// Try to trigger skills from deck
function tryTriggerSkills(skills, log, target, isPlayer = true) {
    let triggeredSkills = [];
    
    skills.forEach((skill, index) => {
        if (skill.triggerChance > 0 && Math.random() < skill.triggerChance) {
            triggeredSkills.push({ skill, index });
        }
    });
    
    return { triggeredSkills };
}

// Process triggered skills with animations
async function processTriggeredSkills(triggeredSkills, log, target, player, isPlayerSkill) {
    let totalDamage = 0;
    let totalHeal = 0;
    let atkBuff = 0;
    let defBuff = 0;
    let defDebuff = 0;
    let atkDebuff = 0;
    
    for (const { skill, index } of triggeredSkills) {
        // Show skill effect animation
        showSkillEffect(skill, index);
        await delay(1800); // Wait for the animation to complete
        
        const colorClass = isPlayerSkill ? 'text-purple-400' : 'text-orange-400';
        const skillPower = skill.power || 0;
        
        switch (skill.type) {
            case 'damage':
                totalDamage += skillPower;
                log.innerHTML += `<div class="${colorClass}">💥 ${skill.cardImage} <span class="text-yellow-400">${skill.name}</span>! (+${skillPower} dmg)</div>`;
                showDamageNumber(skillPower, true, true);
                shakeScreen('heavy');
                break;
                
            case 'heal':
                totalHeal += skillPower;
                log.innerHTML += `<div class="${colorClass}">💚 ${skill.cardImage} <span class="text-green-400">${skill.name}</span>! (+${skillPower} heal)</div>`;
                showDamageNumber(skillPower, false, false, true);
                break;
                
            case 'heal_all':
                totalHeal += skillPower;
                log.innerHTML += `<div class="${colorClass}">💚💚 ${skill.cardImage} <span class="text-green-400">${skill.name}</span>! (Team +${skillPower} heal)</div>`;
                showDamageNumber(skillPower, false, false, true);
                break;
                
            case 'lifesteal':
                totalDamage += skillPower;
                const healAmount = Math.floor(skillPower * 0.5);
                totalHeal += healAmount;
                log.innerHTML += `<div class="${colorClass}">🧛 ${skill.cardImage} <span class="text-red-400">${skill.name}</span>! (+${skillPower} dmg, +${healAmount} heal)</div>`;
                showDamageNumber(skillPower, true, true);
                setTimeout(() => showDamageNumber(healAmount, false, false, true), 300);
                shakeScreen('heavy');
                break;
                
            case 'sacrifice_damage':
                const sacrificeDmg = skill.selfDamage || Math.floor(skillPower * 0.3);
                totalDamage += skillPower;
                player.currentHp = Math.max(1, player.currentHp - sacrificeDmg);
                log.innerHTML += `<div class="${colorClass}">💀 ${skill.cardImage} <span class="text-red-500">${skill.name}</span>! (+${skillPower} dmg, -${sacrificeDmg} HP sacrifice)</div>`;
                showDamageNumber(skillPower, true, true);
                shakeScreen('heavy');
                break;
                
            case 'buff_atk':
                atkBuff += skillPower;
                log.innerHTML += `<div class="${colorClass}">⚔️ ${skill.cardImage} <span class="text-red-300">${skill.name}</span>! (+${skillPower} ATK)</div>`;
                break;
                
            case 'buff_def':
                defBuff += skillPower;
                log.innerHTML += `<div class="${colorClass}">🛡️ ${skill.cardImage} <span class="text-blue-300">${skill.name}</span>! (+${skillPower} DEF)</div>`;
                break;
                
            case 'buff_all':
                atkBuff += Math.floor(skillPower * 0.5);
                defBuff += Math.floor(skillPower * 0.5);
                totalHeal += Math.floor(skillPower * 0.3);
                log.innerHTML += `<div class="${colorClass}">✨ ${skill.cardImage} <span class="text-amber-400">${skill.name}</span>! (All stats boosted!)</div>`;
                break;
                
            case 'debuff_atk':
                if (target) {
                    target.atk = Math.max(0, target.atk - skillPower);
                    atkDebuff += skillPower;
                }
                log.innerHTML += `<div class="${colorClass}">⬇️ ${skill.cardImage} <span class="text-pink-400">${skill.name}</span>! (-${skillPower} Enemy ATK)</div>`;
                break;
                
            case 'debuff_def':
                if (target) {
                    target.def = Math.max(0, target.def - skillPower);
                    defDebuff += skillPower;
                }
                log.innerHTML += `<div class="${colorClass}">⬇️ ${skill.cardImage} <span class="text-purple-400">${skill.name}</span>! (-${skillPower} Enemy DEF)</div>`;
                break;
                
            case 'debuff_all':
                if (target) {
                    target.atk = Math.max(0, target.atk - Math.floor(skillPower * 0.5));
                    target.def = Math.max(0, target.def - Math.floor(skillPower * 0.5));
                }
                log.innerHTML += `<div class="${colorClass}">☠️ ${skill.cardImage} <span class="text-purple-500">${skill.name}</span>! (Enemy weakened!)</div>`;
                break;
                
            case 'counter':
                // Counter adds damage based on enemy's attack
                const counterDmg = Math.floor(target.atk * 0.5) + skillPower;
                totalDamage += counterDmg;
                log.innerHTML += `<div class="${colorClass}">🔄 ${skill.cardImage} <span class="text-blue-400">${skill.name}</span>! (Counter +${counterDmg} dmg)</div>`;
                showDamageNumber(counterDmg, true, true);
                shakeScreen('normal');
                break;
                
            case 'team_damage':
                // Damage based on number of same-realm cards
                const teamBonus = player.realmMatchCount || 1;
                const teamDmg = skillPower * (1 + teamBonus * 0.2);
                totalDamage += Math.floor(teamDmg);
                log.innerHTML += `<div class="${colorClass}">👥 ${skill.cardImage} <span class="text-amber-400">${skill.name}</span>! (Team attack +${Math.floor(teamDmg)} dmg)</div>`;
                showDamageNumber(Math.floor(teamDmg), true, true);
                shakeScreen('heavy');
                break;
                
            case 'desperation':
                // More damage when HP is low
                const hpPercent = player.currentHp / player.hp;
                const desperationMult = hpPercent < 0.3 ? 2.0 : hpPercent < 0.5 ? 1.5 : 1.0;
                const despDmg = Math.floor(skillPower * desperationMult);
                totalDamage += despDmg;
                log.innerHTML += `<div class="${colorClass}">💢 ${skill.cardImage} <span class="text-red-500">${skill.name}</span>! (Desperation +${despDmg} dmg!)</div>`;
                showDamageNumber(despDmg, true, true);
                shakeScreen('heavy');
                break;
                
            case 'random_buff':
                // Random beneficial effect
                const effects = ['atk', 'def', 'heal'];
                const effect = effects[Math.floor(Math.random() * effects.length)];
                if (effect === 'atk') atkBuff += skillPower;
                else if (effect === 'def') defBuff += skillPower;
                else totalHeal += skillPower;
                log.innerHTML += `<div class="${colorClass}">🎲 ${skill.cardImage} <span class="text-amber-400">${skill.name}</span>! (Random ${effect} boost!)</div>`;
                break;
                
            case 'steal_buff':
                // Steal enemy stats
                if (target) {
                    const stolen = Math.floor(skillPower * 0.5);
                    target.atk = Math.max(0, target.atk - stolen);
                    atkBuff += stolen;
                }
                log.innerHTML += `<div class="${colorClass}">😈 ${skill.cardImage} <span class="text-purple-400">${skill.name}</span>! (Stole enemy power!)</div>`;
                break;
        }
        
        log.scrollTop = log.scrollHeight;
        await delay(500);
    }
    
    return { damage: totalDamage, heal: totalHeal, atkBuff, defBuff, defDebuff, atkDebuff };
}

// Execute battle action
async function doBattleAction(action) {
    if (!GameState.battleState) return;
    
    const { player, enemy } = GameState.battleState;
    const log = $('battleLog');
    
    // Disable buttons during action
    const attackBtn = $('attackBtn');
    if (attackBtn) attackBtn.disabled = true;
    
    // Check for skill triggers
    const skillCheck = tryTriggerSkills(player.skills || [], log, enemy, true);
    
    // Process triggered skills with animations
    let skillEffects = { damage: 0, heal: 0, atkBuff: 0, defBuff: 0 };
    if (skillCheck.triggeredSkills.length > 0) {
        skillEffects = await processTriggeredSkills(skillCheck.triggeredSkills, log, enemy, player, true);
    }
    
    // Apply skill buffs
    const buffedAtk = player.atk + skillEffects.atkBuff;
    const buffedDef = player.def + skillEffects.defBuff;
    
    // Apply skill heal
    if (skillEffects.heal > 0) {
        player.currentHp = Math.min(player.hp, player.currentHp + skillEffects.heal);
        $('playerHpBar').style.width = `${(player.currentHp / player.hp) * 100}%`;
        updateHpDisplay();
    }
    
    // Calculate player damage
    let playerDamage = Math.max(10, buffedAtk - enemy.def / 2 + randomInt(-10, 20)) + skillEffects.damage;
    const isCrit = Math.random() < 0.15;
    if (isCrit) playerDamage = Math.floor(playerDamage * 1.5);
    
    // Show player attack animation
    showPlayerAttackAnimation();
    await delay(150);
    
    // Show attack slash animation on enemy
    showAttackAnimation(true, isCrit);
    
    // Show enemy hit reaction
    showEnemyHitReaction();
    
    // Show damage and shake
    showDamageNumber(playerDamage, true, isCrit);
    shakeScreen(isCrit ? 'heavy' : 'normal');
    vibrate(isCrit ? [50, 30, 50] : 30);
    
    log.innerHTML += `<div class="text-blue-400">⚔️ Your heroes attack for <span class="${isCrit ? 'text-yellow-400 font-bold' : ''}">${Math.floor(playerDamage)}${isCrit ? ' CRIT!' : ''}</span></div>`;
    
    // Apply damage to enemy
    enemy.currentHp = Math.max(0, enemy.currentHp - Math.floor(playerDamage));
    $('enemyHpBar').style.width = `${(enemy.currentHp / enemy.hp) * 100}%`;
    updateHpDisplay();
    log.scrollTop = log.scrollHeight;
    
    // Check if enemy is defeated
    if (enemy.currentHp <= 0) {
        stopAutoBattle();
        await delay(500);
        endBattle(true);
        return;
    }
    
    // Enemy's turn
    await delay(700);
    
    let enemyDamage = Math.max(5, enemy.atk - buffedDef / 2 + randomInt(-5, 15));
    const enemyCrit = Math.random() < 0.1;
    if (enemyCrit) enemyDamage = Math.floor(enemyDamage * 1.4);
    
    // Animate enemy lunge attack (moves left toward heroes)
    const enemySprite = $('enemySprite');
    if (enemySprite) {
        enemySprite.style.transition = 'transform 0.15s ease-out';
        enemySprite.style.transform = 'scale(1.4) translateX(-30px)';
        
        setTimeout(() => {
            enemySprite.style.transform = '';
            
            // Show attack effects on each hero AFTER enemy lunges
            showAttackAnimation(false, enemyCrit);
            
            // Show damage numbers on each hero
            showDamageNumber(enemyDamage, false, enemyCrit);
            
            // Screen shake
            shakeScreen(enemyCrit ? 'heavy' : 'normal');
            vibrate(enemyCrit ? [50, 30, 50] : 30);
        }, 150);
    }
    
    player.currentHp = Math.max(0, player.currentHp - Math.floor(enemyDamage));
    
    // Delay HP bar update to sync with visual effects
    setTimeout(() => {
        $('playerHpBar').style.width = `${(player.currentHp / player.hp) * 100}%`;
        updateHpDisplay();
    }, 200);
    
    log.innerHTML += `<div class="text-red-400">💢 ${enemy.name} attacks for <span class="${enemyCrit ? 'text-orange-400 font-bold' : ''}">${Math.floor(enemyDamage)}${enemyCrit ? ' CRIT!' : ''}</span></div>`;
    log.scrollTop = log.scrollHeight;
    
    // Re-enable buttons
    if (attackBtn) attackBtn.disabled = false;
    
    // Check if player is defeated
    if (player.currentHp <= 0) {
        stopAutoBattle();
        await delay(500);
        endBattle(false);
    }
}

// Update HP display
function updateHpDisplay() {
    const { player, enemy } = GameState.battleState;
    const playerHpText = document.getElementById('playerHpText');
    const enemyHpText = document.getElementById('enemyHpText');
    if (playerHpText) playerHpText.textContent = `${formatNumber(player.currentHp)} / ${formatNumber(player.hp)}`;
    if (enemyHpText) enemyHpText.textContent = `${formatNumber(enemy.currentHp)} / ${formatNumber(enemy.hp)}`;
}

// End the battle
function endBattle(victory) {
    const { rewards, type, chapter, stage } = GameState.battleState;
    
    if (victory) {
        GameState.player.gold += rewards.gold;
        GameState.player.battleWins++;
        addExp(rewards.exp);
        
        // Update story progress
        if (type === 'quest') {
            const stageNum = chapter * 3 + stage;
            if (GameState.player.storyProgress === stageNum) {
                GameState.player.storyProgress++;
            }
        }
        
        saveGame();
        
        showDialog(
            'Victory!',
            `+${rewards.gold} 🪙 Gold<br>+${rewards.exp} ✨ EXP`,
            '🏆',
            () => {
                showScreen('mainScreen');
                updateUI();
                switchTab(type === 'quest' ? 'quest' : 'home');
            }
        );
    } else {
        GameState.player.battleLosses++;
        saveGame();
        
        showDialog(
            'Defeat...',
            'Train harder and try again!',
            '💀',
            () => {
                showScreen('mainScreen');
                updateUI();
                switchTab('home');
            }
        );
    }
}

// Flee from battle
function fleeBattle() {
    showDialog(
        'Escaped!',
        'You fled from the battle...',
        '🏃',
        () => {
            showScreen('mainScreen');
            updateUI();
            switchTab('home');
        }
    );
}
