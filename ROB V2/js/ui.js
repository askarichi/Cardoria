/* ============================================
   UI RENDERING FUNCTIONS
   ============================================ */

// Update top bar UI
function updateUI() {
    const p = GameState.player;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[p.realm] || '❓';
    const realmName = { demon: 'Demon', god: 'God', man: 'Human' }[p.realm] || 'None';
    const realmColor = { demon: 'text-red-400', god: 'text-amber-400', man: 'text-blue-400' }[p.realm] || 'text-gray-400';
    
    const totalAtk = calculateTotalAtk();
    const totalDef = calculateTotalDef();
    
    $('topBar').innerHTML = `
        <div class="top-bar-container">
            <!-- Row 1: Name, Realm, Level, Clan -->
            <div class="flex items-center justify-between mb-1">
                <div class="flex items-center gap-2">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 border-2 border-amber-500 flex items-center justify-center text-xl shadow-lg">
                        ${realmEmoji}
                    </div>
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="font-bold text-amber-400 text-sm">${p.name}</span>
                            <span class="text-xs px-1.5 py-0.5 rounded bg-gray-800 ${realmColor}">${realmName}</span>
                        </div>
                        <div class="text-[10px] text-gray-400">
                            Lv.${p.level} | <span class="text-purple-400">${GameState.guild ? GameState.guild.name : 'No Clan'}</span>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col items-end gap-0.5">
                    <div class="flex items-center gap-1 text-xs">
                        <span class="text-blue-400">💎</span>
                        <span class="text-blue-300 font-bold">${formatNumber(p.gems)}</span>
                    </div>
                    <div class="flex items-center gap-1 text-xs">
                        <span class="text-yellow-400">🪙</span>
                        <span class="text-yellow-300 font-bold">${formatNumber(p.gold)}</span>
                    </div>
                </div>
            </div>
            
            <!-- Row 2: Energy Bar -->
            <div class="flex items-center gap-2 mb-1">
                <span class="text-[10px] text-green-400 w-8">⚡ENR</span>
                <div class="flex-1 h-3 bg-gray-800 rounded-full overflow-hidden border border-green-900/50">
                    <div class="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all" style="width: ${(p.energy / p.maxEnergy) * 100}%"></div>
                </div>
                <span class="text-[10px] text-green-400 font-bold w-10 text-right">${p.energy}/${p.maxEnergy}</span>
            </div>
            
            <!-- Row 3: EXP Bar -->
            <div class="flex items-center gap-2 mb-1">
                <span class="text-[10px] text-purple-400 w-8">✨EXP</span>
                <div class="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden border border-purple-900/50">
                    <div class="h-full bg-gradient-to-r from-purple-600 to-pink-500 transition-all" style="width: ${(p.exp / p.expToNext) * 100}%"></div>
                </div>
                <span class="text-[10px] text-purple-400 w-10 text-right">${Math.floor((p.exp / p.expToNext) * 100)}%</span>
            </div>
            
            <!-- Row 4: ATK & DEF Power -->
            <div class="flex items-center justify-center gap-4">
                <div class="flex items-center gap-1 px-2 py-0.5 bg-red-900/30 rounded-full border border-red-800/50">
                    <span class="text-red-400 text-xs">⚔️</span>
                    <span class="text-red-300 text-xs font-bold">${formatNumber(totalAtk)}</span>
                    <span class="text-[8px] text-red-400/70">ATK</span>
                </div>
                <div class="flex items-center gap-1 px-2 py-0.5 bg-blue-900/30 rounded-full border border-blue-800/50">
                    <span class="text-blue-400 text-xs">🛡️</span>
                    <span class="text-blue-300 text-xs font-bold">${formatNumber(totalDef)}</span>
                    <span class="text-[8px] text-blue-400/70">DEF</span>
                </div>
            </div>
        </div>
    `;
}

// Switch between tabs
function switchTab(tab) {
    GameState.currentTab = tab;
    
    // Update navigation button states
    $$('.nav-btn').forEach(btn => {
        const isActive = btn.dataset.tab === tab;
        btn.classList.toggle('active', isActive);
    });
    
    // Render appropriate content
    switch (tab) {
        case 'home': renderHome(); break;
        case 'quest': renderQuest(); break;
        case 'cards': renderCards(); break;
        case 'deck': renderDeckBuilder(); break;
        case 'enhance': renderEnhance(); break;
        case 'guild': renderGuild(); break;
        case 'more': renderMore(); break;
    }
}

// Render Home Screen
function renderHome() {
    const attackDeck = getAttackDeck();
    const defenseDeck = getDefenseDeck();
    const playerRealm = GameState.player.realm;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[playerRealm] || '❓';
    const realmName = getRealmName(playerRealm);
    
    // Calculate deck powers
    const attackPower = calculateDeckPower(attackDeck);
    const defensePower = calculateDeckPower(defenseDeck);
    
    // Check daily reward status
    const today = new Date().toDateString();
    const canClaimDaily = GameState.player.lastLoginDate !== today;
    const currentStreak = GameState.player.loginStreak || 0;
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <!-- Event Banner (TOP - Most Important) -->
            <div class="relative overflow-hidden rounded-xl mb-3 border border-purple-500/50 cursor-pointer" onclick="showEventDetails()">
                <div class="absolute inset-0 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900"></div>
                <div class="absolute inset-0 opacity-20">
                    <div class="absolute inset-0" style="background: url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"%3E%3Cpath fill=\"rgba(255,255,255,0.1)\" d=\"M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z\"/%3E%3C/svg%3E') center/50px repeat;"></div>
                </div>
                <div class="relative p-3 flex items-center gap-3">
                    <div class="text-3xl animate-pulse-slow">🐲</div>
                    <div class="flex-1">
                        <div class="flex items-center gap-2">
                            <span class="px-1.5 py-0.5 bg-red-500 text-white text-[8px] font-bold rounded-full animate-pulse">${t('live')}</span>
                            <span class="text-amber-400 font-bold text-xs title-text">${t('dragonRaid')}</span>
                        </div>
                        <p class="text-[10px] text-purple-200 mt-0.5">${t('dragonRaidDesc')}</p>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-[9px] text-gray-300">⏰ 2d 14h</span>
                            <span class="text-[9px] text-amber-400">🎁 3x</span>
                        </div>
                    </div>
                    <div class="text-gray-400 text-lg">›</div>
                </div>
            </div>
            
            <!-- Daily Reward Banner (if available) -->
            ${canClaimDaily ? `
                <div class="relative overflow-hidden rounded-xl mb-3 border border-amber-500/50 cursor-pointer bg-gradient-to-r from-amber-900/50 via-yellow-900/50 to-amber-900/50" onclick="checkDailyLogin()">
                    <div class="p-3 flex items-center gap-3">
                        <div class="text-3xl animate-float">🎁</div>
                        <div class="flex-1">
                            <div class="text-amber-400 font-bold text-xs title-text">Daily Reward Available!</div>
                            <p class="text-[10px] text-amber-200/70">Day ${currentStreak + 1} - Tap to claim your reward</p>
                        </div>
                        <div class="bg-amber-500 text-black text-[10px] font-bold px-2 py-1 rounded-full animate-pulse">CLAIM</div>
                    </div>
                </div>
            ` : ''}
            
            <!-- Deck Status Cards -->
            <div class="grid grid-cols-2 gap-2 mb-3">
                <div class="panel p-2 cursor-pointer hover:border-red-500/50 transition-all" onclick="switchTab('deck')" style="border-color: rgba(239,68,68,0.3);">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-red-400 text-sm">⚔️</span>
                        <span class="text-[10px] text-red-400 font-bold">ATK DECK</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <div class="flex -space-x-2">
                            ${attackDeck.length > 0 
                                ? attackDeck.slice(0, 3).map(c => `<div class="w-6 h-6 rounded-full bg-gray-800 border border-red-500/50 flex items-center justify-center text-xs">${c.image}</div>`).join('')
                                : '<div class="text-[9px] text-gray-500">Empty</div>'
                            }
                            ${attackDeck.length > 3 ? `<div class="w-6 h-6 rounded-full bg-gray-800 border border-red-500/50 flex items-center justify-center text-[8px] text-gray-400">+${attackDeck.length - 3}</div>` : ''}
                        </div>
                        <div class="text-right">
                            <div class="text-xs font-bold text-white">${formatNumber(attackPower)}</div>
                            <div class="text-[8px] text-gray-500">${attackDeck.length}/5 cards</div>
                        </div>
                    </div>
                </div>
                
                <div class="panel p-2 cursor-pointer hover:border-blue-500/50 transition-all" onclick="switchTab('deck')" style="border-color: rgba(59,130,246,0.3);">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-blue-400 text-sm">🛡️</span>
                        <span class="text-[10px] text-blue-400 font-bold">DEF DECK</span>
                    </div>
                    <div class="flex items-center justify-between">
                        <div class="flex -space-x-2">
                            ${defenseDeck.length > 0 
                                ? defenseDeck.slice(0, 3).map(c => `<div class="w-6 h-6 rounded-full bg-gray-800 border border-blue-500/50 flex items-center justify-center text-xs">${c.image}</div>`).join('')
                                : '<div class="text-[9px] text-gray-500">Empty</div>'
                            }
                            ${defenseDeck.length > 3 ? `<div class="w-6 h-6 rounded-full bg-gray-800 border border-blue-500/50 flex items-center justify-center text-[8px] text-gray-400">+${defenseDeck.length - 3}</div>` : ''}
                        </div>
                        <div class="text-right">
                            <div class="text-xs font-bold text-white">${formatNumber(defensePower)}</div>
                            <div class="text-[8px] text-gray-500">${defenseDeck.length}/5 cards</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Your Best Cards -->
            <div class="panel mb-3">
                <div class="panel-header">
                    <span class="flex items-center gap-1">
                        <span class="text-sm">🃏</span>
                        ${t('yourBestCards')}
                    </span>
                    <span class="text-[10px] text-gray-400 cursor-pointer hover:text-amber-400" onclick="switchTab('cards')">${GameState.cards.length} cards →</span>
                </div>
                <div class="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1">
                    ${GameState.cards.length > 0 
                        ? sortCards(GameState.cards).slice(0, 6).map(c => createCardElement(c, { size: 'small' })).join('') 
                        : `<div class="flex-1 text-center py-4">
                            <div class="text-2xl mb-1">🎴</div>
                            <div class="text-gray-500 text-xs">${t('noCardsYet')}</div>
                            <button class="text-amber-400 text-xs mt-1 underline" onclick="renderSummon()">Summon Now →</button>
                          </div>`}
                </div>
            </div>
            
            <!-- Quick Battle Actions -->
            <div class="grid grid-cols-2 gap-2 mb-3">
                <button class="relative overflow-hidden rounded-xl p-3 text-left transition-all active:scale-95" style="background: linear-gradient(135deg, rgba(239,68,68,0.2), rgba(185,28,28,0.3)); border: 1px solid rgba(239,68,68,0.3);" onclick="startPvPBattle()">
                    <div class="flex items-center gap-2">
                        <div class="text-2xl">⚔️</div>
                        <div>
                            <div class="text-xs font-bold text-red-400">PvP Battle</div>
                            <div class="text-[9px] text-gray-400">Fight players</div>
                        </div>
                    </div>
                </button>
                
                <button class="relative overflow-hidden rounded-xl p-3 text-left transition-all active:scale-95" style="background: linear-gradient(135deg, rgba(168,85,247,0.2), rgba(126,34,206,0.3)); border: 1px solid rgba(168,85,247,0.3);" onclick="startBossBattle()">
                    <div class="flex items-center gap-2">
                        <div class="text-2xl">🐉</div>
                        <div>
                            <div class="text-xs font-bold text-purple-400">Boss Battle</div>
                            <div class="text-[9px] text-gray-400">Raid bosses</div>
                        </div>
                    </div>
                </button>
            </div>
            
            <!-- Clan Status (if in clan) -->
            ${GameState.guild ? `
                <div class="panel p-2 cursor-pointer" onclick="switchTab('guild')">
                    <div class="flex items-center gap-3">
                        <div class="text-2xl">${GameState.guild.emblem}</div>
                        <div class="flex-1">
                            <div class="flex items-center gap-1">
                                <span class="text-xs font-bold text-purple-400">${GameState.guild.name}</span>
                                ${GameState.guild.verified ? '<span class="text-blue-400 text-[10px]">✓★</span>' : ''}
                            </div>
                            <div class="text-[9px] text-gray-400">${GameState.guild.members} members • ⚔️ ${formatNumber(GameState.guild.power)}</div>
                        </div>
                        <div class="text-gray-500">›</div>
                    </div>
                </div>
            ` : `
                <div class="panel p-2 cursor-pointer opacity-70 hover:opacity-100 transition-all" onclick="switchTab('guild')">
                    <div class="flex items-center gap-3">
                        <div class="text-2xl">🏛️</div>
                        <div class="flex-1">
                            <div class="text-xs font-bold text-gray-400">No Clan</div>
                            <div class="text-[9px] text-gray-500">Join or create a clan →</div>
                        </div>
                        <div class="text-gray-500">›</div>
                    </div>
                </div>
            `}
        </div>
    `;
    
    attachCardListeners();
}

// Render Quest Screen
function renderQuest() {
    let html = '<div class="animate-fadeIn"><h2 class="text-xl font-bold text-amber-400 mb-3 title-text">' + t('storyQuests') + '</h2>';
    
    StoryChapters.forEach((chapter, chapterIndex) => {
        const isLocked = chapterIndex > 0 && GameState.player.storyProgress < chapterIndex * 3;
        
        html += `
            <div class="mb-3 ${isLocked ? 'opacity-50' : ''}">
                <div class="bg-gradient-to-r from-gray-800 to-gray-900 rounded-t-xl p-2 border border-amber-700/50">
                    <div class="flex items-center gap-2 text-sm">
                        ${isLocked ? '🔒' : '📖'}
                        <span class="font-bold text-amber-400">${t('chapter')}${chapter.id}: ${chapter.name}</span>
                    </div>
                </div>
                <div class="bg-gray-800/50 rounded-b-xl border-x border-b border-gray-700 divide-y divide-gray-700">
        `;
        
        chapter.stages.forEach((stage, stageIndex) => {
            const stageNum = chapterIndex * 3 + stageIndex;
            const isComplete = GameState.player.storyProgress > stageNum;
            const isCurrent = GameState.player.storyProgress === stageNum;
            const stageLocked = isLocked || (stageIndex > 0 && GameState.player.storyProgress < stageNum);
            
            html += `
                <div class="p-2 flex items-center justify-between ${stageLocked ? 'opacity-50' : ''}">
                    <div class="flex items-center gap-2">
                        <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs ${isComplete ? 'bg-green-600' : isCurrent ? 'bg-amber-600' : 'bg-gray-700'}">
                            ${isComplete ? '✓' : stageIndex + 1}
                        </div>
                        <div>
                            <div class="text-sm font-semibold ${isCurrent ? 'text-amber-400' : ''}">${stage.name}</div>
                            <div class="text-[10px] text-gray-400">⚡${stage.stamina} ENR | 🪙${stage.gold} | ✨${stage.exp} EXP</div>
                        </div>
                    </div>
                    ${!stageLocked ? `<button class="game-btn px-2 py-1 rounded text-xs" onclick="startQuest(${chapterIndex}, ${stageIndex})">${isComplete ? t('replay') : t('start')}</button>` : ''}
                </div>
            `;
        });
        
        html += '</div></div>';
    });
    
    html += '</div>';
    $('mainContent').innerHTML = html;
}

// Render Cards Screen
function renderCards() {
    const sorted = sortCards(GameState.cards);
    
    let html = `
        <div class="animate-fadeIn">
            <div class="flex justify-between items-center mb-3">
                <h2 class="text-xl font-bold text-amber-400 title-text">${t('cardCollection')}</h2>
                <span class="text-xs text-gray-400">${GameState.cards.length} ${t('cardsCount')}</span>
            </div>
    `;
    
    if (sorted.length === 0) {
        html += `
            <div class="empty-state">
                <div class="empty-state-icon">🎴</div>
                <div class="empty-state-text">${t('noCardsText')}<br>${t('tryingSummoning')}</div>
                <button class="game-btn-primary px-4 py-2 rounded-lg mt-4" onclick="renderSummon()">${t('goToSummon')}</button>
            </div>
        `;
    } else {
        html += '<div class="card-grid">';
        sorted.forEach(card => {
            html += createCardElement(card, { size: 'small' });
        });
        html += '</div>';
    }
    
    html += '</div>';
    $('mainContent').innerHTML = html;
    attachCardListeners();
}

// Render Summon Screen
function renderSummon() {
    GameState.currentTab = 'summon';
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn text-center">
            <h2 class="text-xl font-bold text-amber-400 mb-3 title-text">${t('cardSummon')}</h2>
            
            <div class="relative mb-4">
                <div class="w-40 h-52 mx-auto bg-gradient-to-b from-purple-900 to-purple-950 rounded-xl border-2 border-purple-500 flex items-center justify-center animate-float">
                    <div class="text-5xl animate-pulse-slow">🎴</div>
                </div>
                <div class="absolute -inset-4 bg-purple-500/20 rounded-full blur-xl -z-10"></div>
            </div>
            
            <div class="space-y-2">
                <button class="game-btn-primary w-full py-3 rounded-xl" onclick="doSummon(1)">
                    <div class="font-bold">${t('singleSummon')}</div>
                    <div class="text-xs opacity-80">💎 5 ${t('gems')}</div>
                </button>
                <button class="game-btn-primary w-full py-3 rounded-xl" onclick="doSummon(10)">
                    <div class="font-bold">${t('tenSummon')}</div>
                    <div class="text-xs opacity-80">💎 45 ${t('gems')}</div>
                </button>
                <button class="game-btn w-full py-3 rounded-xl" onclick="doFreeSummon()">
                    <div class="font-bold">${t('freeDailySummon')}</div>
                </button>
            </div>
            
            <div class="mt-4 panel">
                <div class="text-xs font-bold text-amber-400 mb-2">${t('dropRates')}</div>
                <div class="grid grid-cols-5 gap-1 text-center text-[10px]">
                    <div><div class="text-gray-400">N</div><div>60%</div></div>
                    <div><div class="text-blue-400">R</div><div>25%</div></div>
                    <div><div class="text-purple-400">SR</div><div>10%</div></div>
                    <div><div class="text-yellow-400">SSR</div><div>4%</div></div>
                    <div><div class="text-red-400">UR</div><div>1%</div></div>
                </div>
            </div>
        </div>
    `;
}

// Render More Screen
function renderMore() {
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <h2 class="text-xl font-bold text-amber-400 mb-3 title-text">${t('moreMenu')}</h2>
            
            <div class="space-y-2">
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="renderSummon()">
                    <span class="text-2xl">✨</span>
                    <div>
                        <div class="font-bold text-amber-400">${t('summon')}</div>
                        <div class="text-xs text-gray-400">${t('getNewCards')}</div>
                    </div>
                </button>
                
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="renderEvolve()">
                    <span class="text-2xl">🔮</span>
                    <div>
                        <div class="font-bold text-amber-400">${t('evolve')}</div>
                        <div class="text-xs text-gray-400">${t('combineDuplicates')}</div>
                    </div>
                </button>
                
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="renderBattleMenu()">
                    <span class="text-2xl">⚔️</span>
                    <div>
                        <div class="font-bold text-amber-400">${t('battle')}</div>
                        <div class="text-xs text-gray-400">${t('pvpBoss')}</div>
                    </div>
                </button>
                
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="showRankingsPage()">
                    <span class="text-2xl">🏆</span>
                    <div>
                        <div class="font-bold text-amber-400">Rankings</div>
                        <div class="text-xs text-gray-400">View top players</div>
                    </div>
                </button>
                
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="openChat()">
                    <span class="text-2xl">💬</span>
                    <div>
                        <div class="font-bold text-amber-400">Messages</div>
                        <div class="text-xs text-gray-400">Chat with players</div>
                    </div>
                </button>
                
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="showPlayerStats()">
                    <span class="text-2xl">📊</span>
                    <div>
                        <div class="font-bold text-amber-400">${t('stats')}</div>
                        <div class="text-xs text-gray-400">${t('viewProgress')}</div>
                    </div>
                </button>
                
                <button class="menu-item w-full p-3 rounded-xl text-left flex items-center gap-3" onclick="showSettings()">
                    <span class="text-2xl">⚙️</span>
                    <div>
                        <div class="font-bold text-amber-400">${t('settings')}</div>
                        <div class="text-xs text-gray-400">${t('gameOptions')}</div>
                    </div>
                </button>
            </div>
        </div>
    `;
}

// Show Player Stats
function showPlayerStats() {
    const p = GameState.player;
    const totalPower = calculateTotalPower();
    const winRate = p.battleWins + p.battleLosses > 0 
        ? Math.floor((p.battleWins / (p.battleWins + p.battleLosses)) * 100) 
        : 0;
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-lg font-bold text-amber-400 mb-4 title-text">${t('playerStats')}</div>
            <div class="space-y-2 text-left">
                <div class="flex justify-between border-b border-gray-700 pb-1">
                    <span class="text-gray-400">${t('playerLevel')}</span>
                    <span class="font-bold">${p.level}</span>
                </div>
                <div class="flex justify-between border-b border-gray-700 pb-1">
                    <span class="text-gray-400">${t('totalCards')}</span>
                    <span class="font-bold">${GameState.cards.length}</span>
                </div>
                <div class="flex justify-between border-b border-gray-700 pb-1">
                    <span class="text-gray-400">${t('totalPower')}</span>
                    <span class="font-bold text-amber-400">${formatNumber(totalPower)}</span>
                </div>
                <div class="flex justify-between border-b border-gray-700 pb-1">
                    <span class="text-gray-400">${t('battleWins')}</span>
                    <span class="font-bold text-green-400">${p.battleWins}</span>
                </div>
                <div class="flex justify-between border-b border-gray-700 pb-1">
                    <span class="text-gray-400">${t('battleLosses')}</span>
                    <span class="font-bold text-red-400">${p.battleLosses}</span>
                </div>
                <div class="flex justify-between border-b border-gray-700 pb-1">
                    <span class="text-gray-400">${t('winRate')}</span>
                    <span class="font-bold">${winRate}%</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-400">${t('storyProgress')}</span>
                    <span class="font-bold">${p.storyProgress}/${StoryChapters.length * 3}</span>
                </div>
            </div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Show Settings
function showSettings() {
    const lang = GameState.player.language || 'en';
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-lg font-bold text-amber-400 mb-4 title-text">${t('settingsTitle')}</div>
            <div class="space-y-3">
                <!-- Language Selection -->
                <div class="panel p-3">
                    <div class="text-sm text-gray-400 mb-2">${t('language')}</div>
                    <div class="flex justify-center gap-3">
                        <button class="lang-btn px-4 py-2 rounded-lg border-2 ${lang === 'en' ? 'active' : ''}" onclick="changeLanguage('en')">
                            <span class="text-lg">🇬🇧</span>
                            <span class="text-sm ml-1">English</span>
                        </button>
                        <button class="lang-btn px-4 py-2 rounded-lg border-2 ${lang === 'ru' ? 'active' : ''}" onclick="changeLanguage('ru')">
                            <span class="text-lg">🇷🇺</span>
                            <span class="text-sm ml-1">Русский</span>
                        </button>
                    </div>
                </div>
                
                <button class="game-btn-red w-full py-3 rounded-lg text-lg font-bold" id="resetGameBtn">
                    🔄 ${t('resetGame')}
                </button>
                
                <div class="text-xs text-gray-500 mt-4">
                    Rage of Bahamut Clone v2.0<br>
                    © 2024 Card Battle
                </div>
            </div>
        </div>
    `;
    
    // Add click handler directly
    document.getElementById('resetGameBtn').addEventListener('click', function() {
        $('cardModal').classList.add('hidden');
        setTimeout(function() {
            resetGame();
        }, 100);
    });
    
    $('cardModal').classList.remove('hidden');
}

// Change language from settings
function changeLanguage(lang) {
    GameState.player.language = lang;
    saveGame();
    $('cardModal').classList.add('hidden');
    updateUI();
    switchTab(GameState.currentTab);
    
    // Show confirmation
    const msg = lang === 'ru' ? 'Язык изменён на Русский!' : 'Language changed to English!';
    showDialog(lang === 'ru' ? 'Язык' : 'Language', msg, '🌐');
}

// Show Event Details
function showEventDetails() {
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-5xl mb-3 animate-float">🐲</div>
            <div class="text-xl font-bold text-amber-400 mb-2 title-text">DRAGON RAID EVENT</div>
            <div class="flex justify-center gap-2 mb-3">
                <span class="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">LIVE</span>
                <span class="text-xs text-gray-400">⏰ 2d 14h remaining</span>
            </div>
            
            <div class="text-left bg-gray-800/50 rounded-lg p-3 mb-4">
                <p class="text-sm text-gray-300 mb-3">The Ancient Dragon has awakened! Join forces with your guild to defeat this legendary beast and earn exclusive rewards!</p>
                
                <div class="text-xs font-bold text-amber-400 mb-2">EVENT REWARDS:</div>
                <div class="space-y-2 text-xs">
                    <div class="flex items-center gap-2">
                        <span class="text-lg">🏆</span>
                        <span class="text-gray-300">Top 100: <span class="text-red-400">UR Dragon Lord Card</span></span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-lg">🥈</span>
                        <span class="text-gray-300">Top 1000: <span class="text-amber-400">SSR Dragon Knight Card</span></span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-lg">🎁</span>
                        <span class="text-gray-300">Participation: <span class="text-purple-400">SR Dragon Egg + 500 Gems</span></span>
                    </div>
                </div>
            </div>
            
            <div class="grid grid-cols-3 gap-2 mb-4">
                <div class="bg-gray-800/50 rounded-lg p-2 text-center">
                    <div class="text-lg font-bold text-amber-400">3x</div>
                    <div class="text-[10px] text-gray-400">EXP Bonus</div>
                </div>
                <div class="bg-gray-800/50 rounded-lg p-2 text-center">
                    <div class="text-lg font-bold text-amber-400">2x</div>
                    <div class="text-[10px] text-gray-400">Gold Drops</div>
                </div>
                <div class="bg-gray-800/50 rounded-lg p-2 text-center">
                    <div class="text-lg font-bold text-amber-400">50%</div>
                    <div class="text-[10px] text-gray-400">Stamina Cost</div>
                </div>
            </div>
            
            <button class="game-btn-primary w-full py-3 rounded-xl font-bold" onclick="startEventBattle()">
                ⚔️ ENTER RAID
            </button>
            <p class="text-[10px] text-gray-500 mt-2">Requires 5 energy per attempt</p>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Start Event Battle (Dragon Raid)
function startEventBattle() {
    $('cardModal').classList.add('hidden');
    
    // Check energy
    if (GameState.player.energy < 5) {
        showDialog('Not Enough Energy', 'You need 5 energy to enter the Dragon Raid!', '⚡');
        return;
    }
    
    // Validate attack deck
    const validation = validateDeckForBattle('attack');
    if (!validation.valid) {
        showDialog('No Attack Deck!', validation.message, '🎴', () => switchTab('deck'));
        return;
    }
    
    const attackDeck = validation.deck;
    const playerStats = calculateDeckBattleStats(attackDeck);
    
    // Use energy
    useStamina(5);
    
    // Create dragon boss
    GameState.battleState = {
        type: 'event',
        playerDeck: attackDeck,
        player: {
            name: 'Your Heroes',
            image: '⚔️',
            ...playerStats,
            currentHp: playerStats.hp
        },
        enemy: {
            name: 'Ancient Dragon',
            image: '🐲',
            hp: 10000,
            atk: 600,
            def: 350,
            currentHp: 10000,
            rarity: 'EVENT BOSS'
        },
        rewards: {
            gold: 5000 + GameState.player.level * 200,
            exp: 500 + GameState.player.level * 50
        },
        story: 'The Ancient Dragon awakens from its thousand-year slumber! Brave heroes, the fate of the realm rests in your hands!'
    };
    
    showBattleIntro();
}

// Claim Daily Reward
function claimDailyReward() {
    const today = new Date().toDateString();
    
    if (GameState.player.lastDailyReward === today) {
        showDialog('Already Claimed', 'Come back tomorrow for more rewards!', '⏰');
        return;
    }
    
    GameState.player.lastDailyReward = today;
    GameState.player.gems += 50;
    GameState.player.gold += 2000;
    saveGame();
    updateUI();
    
    showDialog('Daily Reward!', '+50 💎 Gems<br>+2000 🪙 Gold', '🎁');
}

// Render Battle Menu
function renderBattleMenu() {
    const attackDeck = getAttackDeck();
    const defenseDeck = getDefenseDeck();
    const attackPower = calculateDeckPower(attackDeck);
    const defensePower = calculateDeckPower(defenseDeck);
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <h2 class="text-xl font-bold text-amber-400 mb-3 title-text">${t('battleArena')}</h2>
            
            <!-- Attack Deck Preview -->
            <div class="panel mb-3" style="border-color: rgba(220,38,38,0.5);">
                <div class="panel-header text-red-400">
                    ⚔️ ${t('attackDeck')}
                    <span class="text-xs text-gray-400">${t('power')}: ${formatNumber(attackPower)}</span>
                </div>
                <div class="flex justify-center gap-1 flex-wrap">
                    ${attackDeck.length > 0 
                        ? attackDeck.map(c => createCardElement(c, { size: 'small' })).join('') 
                        : '<div class="text-gray-500 text-xs py-4">' + t('noCardsInDeck') + '! <button class="text-amber-400 underline" onclick="switchTab(\'deck\')">' + t('deck') + '</button></div>'}
                </div>
            </div>
            
            <!-- Defense Deck Preview -->
            <div class="panel mb-3" style="border-color: rgba(59,130,246,0.5);">
                <div class="panel-header text-blue-400">
                    🛡️ ${t('defenseDeck')}
                    <span class="text-xs text-gray-400">${t('power')}: ${formatNumber(defensePower)}</span>
                </div>
                <div class="flex justify-center gap-1 flex-wrap">
                    ${defenseDeck.length > 0 
                        ? defenseDeck.map(c => createCardElement(c, { size: 'small' })).join('') 
                        : '<div class="text-gray-500 text-xs py-4">' + t('noCardsInDeck') + '! <button class="text-amber-400 underline" onclick="switchTab(\'deck\')">' + t('deck') + '</button></div>'}
                </div>
            </div>
            
            <div class="space-y-2 mb-3">
                <button class="game-btn-primary w-full py-3 rounded-xl" onclick="startPvPBattle()" ${attackDeck.length < 1 ? 'disabled' : ''}>
                    <div class="font-bold">${t('pvpBattle')}</div>
                    <div class="text-xs opacity-80">${t('pvpBattleDesc')}</div>
                </button>
                <button class="game-btn w-full py-3 rounded-xl" onclick="startBossBattle()" ${attackDeck.length < 1 ? 'disabled' : ''}>
                    <div class="font-bold">${t('bossBattle')}</div>
                    <div class="text-xs opacity-80">${t('bossBattleDesc')}</div>
                </button>
                <button class="game-btn-blue w-full py-3 rounded-xl" onclick="switchTab('deck')">
                    <div class="font-bold">${t('editDecks')}</div>
                    <div class="text-xs opacity-80">${t('editDecksDesc')}</div>
                </button>
            </div>
            
            <div class="panel">
                <div class="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <div class="text-xl font-bold text-green-400">${GameState.player.battleWins}</div>
                        <div class="text-xs text-gray-400">${t('wins')}</div>
                    </div>
                    <div>
                        <div class="text-xl font-bold text-red-400">${GameState.player.battleLosses}</div>
                        <div class="text-xs text-gray-400">${t('losses')}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    attachCardListeners();
}
