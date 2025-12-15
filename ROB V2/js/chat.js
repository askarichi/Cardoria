/* ============================================
   CHAT & RANKING SYSTEM
   ============================================ */

// Current active chat
let activeChatId = null;

// Simulated Players Database - Top 50 Players
const PlayersDatabase = [
    // Top 10
    { id: 0, name: 'Tyler', level: 99, realm: 'god', power: 9999999, clan: "Tyler's Vanguard", online: true, wins: 9999, losses: 0, title: 'Supreme Leader', verified: true },
    { id: 1, name: 'DragonSlayer99', level: 85, realm: 'demon', power: 2850000, clan: 'Dark Legion', online: true, wins: 1234, losses: 145, title: 'Dragon Hunter' },
    { id: 2, name: 'HolyKnight', level: 82, realm: 'god', power: 2720000, clan: 'Holy Crusaders', online: true, wins: 1198, losses: 152, title: 'Paladin' },
    { id: 3, name: 'ShadowMage', level: 80, realm: 'demon', power: 2650000, clan: 'Dark Legion', online: false, wins: 1076, losses: 161, title: 'Dark Wizard' },
    { id: 4, name: 'PhoenixRider', level: 78, realm: 'god', power: 2480000, clan: 'Phoenix Rising', online: true, wins: 956, losses: 144, title: 'Flame Master' },
    { id: 5, name: 'IronFist', level: 76, realm: 'man', power: 2350000, clan: 'Dragon Knights', online: false, wins: 945, losses: 155, title: 'Champion' },
    { id: 6, name: 'StormBringer', level: 75, realm: 'god', power: 2280000, clan: 'Celestial Order', online: true, wins: 934, losses: 148, title: 'Thunder Lord' },
    { id: 7, name: 'DarkEmpress', level: 74, realm: 'demon', power: 2220000, clan: "Tyler's Vanguard", online: true, wins: 928, losses: 142, title: 'Queen of Shadows' },
    { id: 8, name: 'LightBearer', level: 73, realm: 'god', power: 2180000, clan: 'Holy Crusaders', online: false, wins: 915, losses: 158, title: 'Light Bringer' },
    { id: 9, name: 'ThunderGod', level: 72, realm: 'god', power: 2120000, clan: 'Celestial Order', online: true, wins: 908, losses: 162, title: 'Storm King' },
    
    // Top 11-20
    { id: 10, name: 'BloodRaven', level: 71, realm: 'demon', power: 2050000, clan: 'Shadow Wolves', online: false, wins: 898, losses: 171, title: 'Blood Hunter' },
    { id: 11, name: 'SilverArrow', level: 70, realm: 'man', power: 1980000, clan: 'Dragon Knights', online: true, wins: 892, losses: 148, title: 'Marksman' },
    { id: 12, name: 'MoonWalker', level: 69, realm: 'god', power: 1920000, clan: 'Mystic Sages', online: false, wins: 885, losses: 155, title: 'Night Walker' },
    { id: 13, name: 'FireLord', level: 68, realm: 'demon', power: 1880000, clan: 'Phoenix Rising', online: true, wins: 878, losses: 162, title: 'Inferno' },
    { id: 14, name: 'FrostQueen', level: 67, realm: 'god', power: 1820000, clan: 'Celestial Order', online: false, wins: 872, losses: 168, title: 'Ice Empress' },
    { id: 15, name: 'WarChief', level: 66, realm: 'man', power: 1760000, clan: 'Shadow Wolves', online: true, wins: 865, losses: 175, title: 'Warlord' },
    { id: 16, name: 'NightStalker', level: 65, realm: 'demon', power: 1700000, clan: 'Dark Legion', online: true, wins: 858, losses: 182, title: 'Assassin' },
    { id: 17, name: 'SunPriest', level: 64, realm: 'god', power: 1650000, clan: 'Holy Crusaders', online: false, wins: 845, losses: 178, title: 'High Priest' },
    { id: 18, name: 'SteelGuard', level: 63, realm: 'man', power: 1600000, clan: 'Dragon Knights', online: true, wins: 832, losses: 185, title: 'Defender' },
    { id: 19, name: 'VoidWalker', level: 62, realm: 'demon', power: 1550000, clan: 'Dark Legion', online: false, wins: 825, losses: 192, title: 'Void Master' },
    
    // Top 21-30
    { id: 20, name: 'DivineSword', level: 61, realm: 'god', power: 1500000, clan: 'Celestial Order', online: true, wins: 818, losses: 188, title: 'Blade Master' },
    { id: 21, name: 'IronShield', level: 60, realm: 'man', power: 1450000, clan: 'Dragon Knights', online: false, wins: 805, losses: 195, title: 'Guardian' },
    { id: 22, name: 'DemonHeart', level: 59, realm: 'demon', power: 1400000, clan: 'Shadow Wolves', online: true, wins: 798, losses: 202, title: 'Dark Heart' },
    { id: 23, name: 'AngelWings', level: 58, realm: 'god', power: 1350000, clan: 'Holy Crusaders', online: true, wins: 785, losses: 198, title: 'Seraph' },
    { id: 24, name: 'BattleKing', level: 57, realm: 'man', power: 1300000, clan: 'Phoenix Rising', online: false, wins: 772, losses: 205, title: 'Conqueror' },
    { id: 25, name: 'ShadowBlade', level: 56, realm: 'demon', power: 1250000, clan: 'Dark Legion', online: true, wins: 765, losses: 212, title: 'Shadow Assassin' },
    { id: 26, name: 'HolyLight', level: 55, realm: 'god', power: 1200000, clan: 'Mystic Sages', online: false, wins: 752, losses: 208, title: 'Light Mage' },
    { id: 27, name: 'WarHammer', level: 54, realm: 'man', power: 1150000, clan: 'Dragon Knights', online: true, wins: 745, losses: 215, title: 'Crusher' },
    { id: 28, name: 'DarkFlame', level: 53, realm: 'demon', power: 1100000, clan: 'Shadow Wolves', online: false, wins: 732, losses: 222, title: 'Flame Demon' },
    { id: 29, name: 'StarGazer', level: 52, realm: 'god', power: 1050000, clan: 'Celestial Order', online: true, wins: 725, losses: 218, title: 'Astrologer' },
    
    // Top 31-50
    { id: 30, name: 'LionHeart', level: 51, realm: 'man', power: 1000000, clan: 'Phoenix Rising', online: false, wins: 712, losses: 225 },
    { id: 31, name: 'SnakeEyes', level: 50, realm: 'demon', power: 950000, clan: 'Dark Legion', online: true, wins: 698, losses: 232 },
    { id: 32, name: 'CloudRunner', level: 49, realm: 'god', power: 900000, clan: 'Holy Crusaders', online: true, wins: 685, losses: 228 },
    { id: 33, name: 'StoneWall', level: 48, realm: 'man', power: 850000, clan: 'Dragon Knights', online: false, wins: 672, losses: 235 },
    { id: 34, name: 'NightShade', level: 47, realm: 'demon', power: 800000, clan: 'Shadow Wolves', online: true, wins: 658, losses: 242 },
    { id: 35, name: 'MorningStar', level: 46, realm: 'god', power: 750000, clan: 'Mystic Sages', online: false, wins: 645, losses: 238 },
    { id: 36, name: 'AxeMaster', level: 45, realm: 'man', power: 700000, clan: 'Phoenix Rising', online: true, wins: 632, losses: 245 },
    { id: 37, name: 'BloodMoon', level: 44, realm: 'demon', power: 650000, clan: 'Dark Legion', online: false, wins: 618, losses: 252 },
    { id: 38, name: 'SkyWatcher', level: 43, realm: 'god', power: 600000, clan: 'Celestial Order', online: true, wins: 605, losses: 248 },
    { id: 39, name: 'EarthShaker', level: 42, realm: 'man', power: 550000, clan: 'Dragon Knights', online: false, wins: 592, losses: 255 },
    { id: 40, name: 'SoulReaper', level: 41, realm: 'demon', power: 500000, clan: 'Shadow Wolves', online: true, wins: 578, losses: 262 },
    { id: 41, name: 'WindDancer', level: 40, realm: 'god', power: 450000, clan: 'Holy Crusaders', online: true, wins: 565, losses: 258 },
    { id: 42, name: 'ShieldMaiden', level: 39, realm: 'man', power: 400000, clan: 'Phoenix Rising', online: false, wins: 552, losses: 265 },
    { id: 43, name: 'HellSpawn', level: 38, realm: 'demon', power: 350000, clan: 'Dark Legion', online: true, wins: 538, losses: 272 },
    { id: 44, name: 'Archangel', level: 37, realm: 'god', power: 300000, clan: 'Mystic Sages', online: false, wins: 525, losses: 268 },
    { id: 45, name: 'KnightErrant', level: 36, realm: 'man', power: 250000, clan: 'Dragon Knights', online: true, wins: 512, losses: 275 },
    { id: 46, name: 'DemonLord', level: 35, realm: 'demon', power: 200000, clan: 'Shadow Wolves', online: false, wins: 498, losses: 282 },
    { id: 47, name: 'Crusader', level: 34, realm: 'god', power: 150000, clan: 'Holy Crusaders', online: true, wins: 485, losses: 278 },
    { id: 48, name: 'Gladiator', level: 33, realm: 'man', power: 100000, clan: 'Phoenix Rising', online: false, wins: 472, losses: 285 },
    { id: 49, name: 'Imp', level: 32, realm: 'demon', power: 50000, clan: null, online: true, wins: 458, losses: 292 }
];

// Chat state
const ChatState = {
    conversations: {},
    unreadCount: 0,
    currentChat: null,
    currentTab: 'rankings'
};

// Open chat modal
function openChat() {
    $('chatModal').classList.remove('hidden');
    renderChatSplitView($('chatContent'));
}

// Close chat modal
function closeChat() {
    $('chatModal').classList.add('hidden');
}

// Switch chat tabs - no longer needed but kept for compatibility
function switchChatTab(tab) {
    // Always render the split view for messages
    renderChatSplitView($('chatContent'));
}

// Render chat tab content
function renderChatTab(tab) {
    renderChatSplitView($('chatContent'));
}

// Render Chat Split View (Left: conversations, Right: active chat)
function renderChatSplitView(container) {
    const conversations = Object.values(ChatState.conversations);
    const invitations = GameState.player.clanInvitations || [];
    
    container.innerHTML = `
        <div class="chat-split-container">
            <!-- Left Panel: Conversations List -->
            <div class="chat-left-panel">
                <div class="chat-left-header">💬 Chats</div>
                <div class="conversations-list" id="conversationsList">
                    ${conversations.length > 0 ? conversations.map(conv => {
                        const player = conv.player;
                        const lastMsg = conv.messages[conv.messages.length - 1];
                        const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[player.realm] || '👤';
                        const isActive = activeChatId === player.id;
                        const hasUnread = conv.unread > 0;
                        
                        return `
                            <div class="conversation-item ${isActive ? 'active' : ''} ${hasUnread ? 'has-unread' : ''}" 
                                 onclick="selectConversation(${player.id})">
                                <div class="conversation-avatar">
                                    ${realmIcon}
                                    ${hasUnread ? '<div class="unread-dot"></div>' : ''}
                                    ${player.online ? '<span class="online-dot-small"></span>' : ''}
                                </div>
                                <div class="conversation-info">
                                    <div class="conversation-name">${player.name}</div>
                                    <div class="conversation-preview">
                                        ${lastMsg ? (lastMsg.fromMe ? 'You: ' : '') + lastMsg.text.substring(0, 20) + (lastMsg.text.length > 20 ? '...' : '') : 'Start chatting...'}
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('') : `
                        <div class="no-conversations">
                            <div class="icon">💬</div>
                            <div class="text">No messages yet</div>
                            <div class="text" style="font-size: 9px; margin-top: 8px; color: #6b7280;">Go to Rankings to find players</div>
                        </div>
                    `}
                </div>
                <button class="find-players-btn" onclick="closeChat(); showRankingsPage();">
                    🔍 Find Players in Rankings
                </button>
            </div>
            
            <!-- Right Panel: Active Chat -->
            <div class="chat-right-panel" id="chatRightPanel">
                ${activeChatId !== null ? renderActiveChatContent() : `
                    <div class="no-chat-selected">
                        <div class="icon">💬</div>
                        <div class="title">Select a conversation</div>
                        <div class="subtitle">Choose a message from the left<br>or find players in Rankings</div>
                    </div>
                `}
            </div>
        </div>
    `;
}

// Render active chat content (right panel)
function renderActiveChatContent() {
    const conv = ChatState.conversations[activeChatId];
    if (!conv) return '';
    
    const player = conv.player;
    const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[player.realm] || '👤';
    
    return `
        <div class="chat-right-header">
            <div class="avatar">${realmIcon}</div>
            <div class="info">
                <div class="name">${player.name} ${player.verified ? '<span class="verified-small">✓★</span>' : ''}</div>
                <div class="status ${player.online ? 'online' : 'offline'}">${player.online ? '● Online' : '○ Offline'}</div>
            </div>
        </div>
        <div class="chat-messages-container" id="chatMessagesContainer">
            ${conv.messages.length > 0 ? conv.messages.map(msg => `
                <div class="chat-message ${msg.fromMe ? 'sent' : 'received'}">
                    <div class="message-bubble">${msg.text}</div>
                    <div class="message-time">${msg.time}</div>
                </div>
            `).join('') : `
                <div class="no-chat-selected" style="flex:1;">
                    <div class="icon">👋</div>
                    <div class="title">Say hello!</div>
                    <div class="subtitle">Start a conversation with ${player.name}</div>
                </div>
            `}
        </div>
        <div class="chat-input-container">
            <input type="text" id="chatInput" placeholder="Type a message..." class="chat-input" 
                   onkeypress="if(event.key==='Enter')sendMessage()">
            <button class="send-btn" onclick="sendMessage()">➤</button>
        </div>
    `;
}

// Select a conversation
function selectConversation(playerId) {
    activeChatId = playerId;
    
    // Mark as read
    if (ChatState.conversations[playerId]) {
        ChatState.conversations[playerId].unread = 0;
    }
    
    // Re-render the split view
    renderChatSplitView($('chatContent'));
    
    // Scroll to bottom of messages
    setTimeout(() => {
        const container = $('chatMessagesContainer');
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, 50);
}

// Render Rankings Tab with beautiful design
function renderRankings(container) {
    const playerPower = calculateTotalPower();
    const playerRank = PlayersDatabase.filter(p => p.power > playerPower).length + 1;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[GameState.player.realm] || '❓';
    const realmName = { demon: 'Demon', god: 'God', man: 'Human' }[GameState.player.realm] || 'Unknown';
    
    container.innerHTML = `
        <div class="rankings-container" style="height: calc(100vh - 110px); overflow-y: auto; -webkit-overflow-scrolling: touch;">
            <!-- Your Rank Card -->
            <div class="your-rank-card">
                <div class="your-rank-header">
                    <span class="text-amber-400 font-bold">YOUR RANKING</span>
                    <span class="text-xs text-gray-400">${realmEmoji} ${realmName}</span>
                </div>
                <div class="your-rank-content">
                    <div class="your-rank-position">
                        <div class="rank-number">#${playerRank}</div>
                        <div class="rank-tier ${playerRank <= 10 ? 'tier-legend' : playerRank <= 50 ? 'tier-master' : playerRank <= 100 ? 'tier-diamond' : 'tier-gold'}">
                            ${playerRank <= 10 ? '🏆 LEGEND' : playerRank <= 50 ? '💎 MASTER' : playerRank <= 100 ? '🥇 DIAMOND' : '🥈 GOLD'}
                        </div>
                    </div>
                    <div class="your-rank-stats">
                        <div class="rank-stat">
                            <span class="stat-label">Power</span>
                            <span class="stat-value text-amber-400">${formatNumber(playerPower)}</span>
                        </div>
                        <div class="rank-stat">
                            <span class="stat-label">Level</span>
                            <span class="stat-value">${GameState.player.level}</span>
                        </div>
                        <div class="rank-stat">
                            <span class="stat-label">Wins</span>
                            <span class="stat-value text-green-400">${GameState.player.battleWins}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Top 3 Podium -->
            <div class="podium-container">
                <div class="podium-title">🏆 TOP CHAMPIONS 🏆</div>
                <div class="podium">
                    <!-- 2nd Place -->
                    <div class="podium-player second" onclick="event.stopPropagation(); showPlayerProfile(${PlayersDatabase[1].id})" style="cursor:pointer;">
                        <div class="podium-avatar">
                            <span class="realm-icon">${{ demon: '😈', god: '👼', man: '🛡️' }[PlayersDatabase[1].realm]}</span>
                            ${PlayersDatabase[1].online ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="podium-name">${PlayersDatabase[1].name}</div>
                        <div class="podium-power">${formatNumber(PlayersDatabase[1].power)}</div>
                        <div class="podium-stand second-stand">
                            <span class="podium-rank">2</span>
                        </div>
                    </div>
                    
                    <!-- 1st Place -->
                    <div class="podium-player first" onclick="event.stopPropagation(); showPlayerProfile(${PlayersDatabase[0].id})" style="cursor:pointer;">
                        <div class="podium-crown">👑</div>
                        <div class="podium-avatar legendary">
                            <span class="realm-icon">${{ demon: '😈', god: '👼', man: '🛡️' }[PlayersDatabase[0].realm]}</span>
                            ${PlayersDatabase[0].verified ? '<span class="verified-badge">✓</span>' : ''}
                            ${PlayersDatabase[0].online ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="podium-name legendary-name">
                            ${PlayersDatabase[0].name}
                            ${PlayersDatabase[0].verified ? '<span class="verified-star">★</span>' : ''}
                        </div>
                        <div class="podium-title-text">${PlayersDatabase[0].title || ''}</div>
                        <div class="podium-power legendary-power">${formatNumber(PlayersDatabase[0].power)}</div>
                        <div class="podium-stand first-stand">
                            <span class="podium-rank">1</span>
                        </div>
                    </div>
                    
                    <!-- 3rd Place -->
                    <div class="podium-player third" onclick="event.stopPropagation(); showPlayerProfile(${PlayersDatabase[2].id})" style="cursor:pointer;">
                        <div class="podium-avatar">
                            <span class="realm-icon">${{ demon: '😈', god: '👼', man: '🛡️' }[PlayersDatabase[2].realm]}</span>
                            ${PlayersDatabase[2].online ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="podium-name">${PlayersDatabase[2].name}</div>
                        <div class="podium-power">${formatNumber(PlayersDatabase[2].power)}</div>
                        <div class="podium-stand third-stand">
                            <span class="podium-rank">3</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Rankings List -->
            <div class="rankings-list">
                <div class="rankings-header">
                    <span class="rank-col">Rank</span>
                    <span class="player-col">Player</span>
                    <span class="power-col">Power</span>
                </div>
                
                ${PlayersDatabase.slice(3, 50).map((player, index) => {
                    const rank = index + 4;
                    const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[player.realm];
                    const winRate = Math.round((player.wins / (player.wins + player.losses)) * 100);
                    
                    return `
                        <div class="ranking-row ${rank <= 10 ? 'top-ten' : ''}" style="cursor:pointer;" onclick="showPlayerProfile(${player.id})"
                            <div class="rank-col">
                                <span class="rank-badge ${rank <= 10 ? 'rank-gold' : rank <= 25 ? 'rank-silver' : 'rank-bronze'}">${rank}</span>
                            </div>
                            <div class="player-col">
                                <div class="player-avatar-small">
                                    ${realmIcon}
                                    ${player.online ? '<span class="online-dot-small"></span>' : ''}
                                </div>
                                <div class="player-info">
                                    <div class="player-name-row">
                                        <span class="player-name">${player.name}</span>
                                        ${player.verified ? '<span class="verified-small">✓★</span>' : ''}
                                    </div>
                                    <div class="player-details">
                                        <span>Lv.${player.level}</span>
                                        <span class="win-rate ${winRate >= 70 ? 'high' : winRate >= 50 ? 'mid' : 'low'}">${winRate}% WR</span>
                                    </div>
                                </div>
                            </div>
                            <div class="power-col">
                                <span class="power-value">${formatNumber(player.power)}</span>
                                <span class="power-icon">⚔️</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

// Show player profile modal
function showPlayerProfile(playerId) {
    const player = PlayersDatabase.find(p => p.id === playerId);
    if (!player) return;
    
    // Close chat modal first so the profile appears on top
    $('chatModal').classList.add('hidden');
    
    const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[player.realm];
    const realmName = { demon: 'Demon', god: 'God', man: 'Human' }[player.realm];
    const realmColor = { demon: 'text-red-400', god: 'text-amber-400', man: 'text-blue-400' }[player.realm];
    const winRate = Math.round((player.wins / (player.wins + player.losses)) * 100);
    const rank = PlayersDatabase.findIndex(p => p.id === playerId) + 1;
    
    $('cardModalContent').innerHTML = `
        <div class="player-profile">
            <!-- Header -->
            <div class="profile-header ${player.verified ? 'verified-player' : ''}">
                <div class="profile-avatar-large">
                    ${realmIcon}
                    ${player.online ? '<div class="online-indicator">ONLINE</div>' : '<div class="offline-indicator">OFFLINE</div>'}
                </div>
                <div class="profile-name-section">
                    <div class="profile-name ${player.verified ? 'legendary-name' : ''}">
                        ${player.name}
                        ${player.verified ? '<span class="verified-badge-large">✓★</span>' : ''}
                    </div>
                    ${player.title ? `<div class="profile-title">${player.title}</div>` : ''}
                    <div class="profile-realm ${realmColor}">${realmIcon} ${realmName} Realm</div>
                </div>
            </div>
            
            <!-- Rank Badge -->
            <div class="profile-rank-display">
                <div class="rank-emblem ${rank === 1 ? 'rank-1' : rank <= 3 ? 'rank-top3' : rank <= 10 ? 'rank-top10' : ''}">
                    ${rank === 1 ? '👑' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '🏅'}
                    <span class="rank-num">#${rank}</span>
                </div>
                <div class="rank-tier-name">
                    ${rank === 1 ? 'SUPREME CHAMPION' : rank <= 3 ? 'TOP CHAMPION' : rank <= 10 ? 'LEGEND' : rank <= 25 ? 'MASTER' : rank <= 50 ? 'DIAMOND' : 'GOLD'}
                </div>
            </div>
            
            <!-- Stats Grid -->
            <div class="profile-stats-grid">
                <div class="profile-stat">
                    <div class="stat-icon">⚔️</div>
                    <div class="stat-value text-amber-400">${formatNumber(player.power)}</div>
                    <div class="stat-label">Power</div>
                </div>
                <div class="profile-stat">
                    <div class="stat-icon">📊</div>
                    <div class="stat-value">${player.level}</div>
                    <div class="stat-label">Level</div>
                </div>
                <div class="profile-stat">
                    <div class="stat-icon">🏆</div>
                    <div class="stat-value text-green-400">${player.wins}</div>
                    <div class="stat-label">Wins</div>
                </div>
                <div class="profile-stat">
                    <div class="stat-icon">💀</div>
                    <div class="stat-value text-red-400">${player.losses}</div>
                    <div class="stat-label">Losses</div>
                </div>
            </div>
            
            <!-- Win Rate Bar -->
            <div class="winrate-section">
                <div class="winrate-label">Win Rate: <span class="${winRate >= 70 ? 'text-green-400' : winRate >= 50 ? 'text-amber-400' : 'text-red-400'}">${winRate}%</span></div>
                <div class="winrate-bar">
                    <div class="winrate-fill" style="width: ${winRate}%"></div>
                </div>
            </div>
            
            <!-- Clan Info -->
            ${player.clan ? `
                <div class="profile-clan">
                    <span class="clan-icon">🏛️</span>
                    <span class="clan-name">${player.clan}</span>
                    ${player.clan === "Tyler's Vanguard" ? '<span class="verified-small">✓★</span>' : ''}
                </div>
            ` : '<div class="profile-clan no-clan">No Clan</div>'}
            
            <!-- Action Buttons -->
            <div class="profile-actions">
                <button class="game-btn-primary flex-1 py-2 rounded-lg" onclick="startChatWithPlayer(${player.id})">
                    💬 Message
                </button>
                <button class="game-btn flex-1 py-2 rounded-lg" onclick="challengePlayer(${player.id})">
                    ⚔️ Challenge
                </button>
            </div>
            
            ${GameState.guild && (GameState.player.guildRole === 'owner' || GameState.player.guildRole === 'general') ? `
                <button class="game-btn-purple w-full py-2 rounded-lg mt-2" onclick="invitePlayerFromProfile(${player.id}, '${player.name}')">
                    ✉️ Invite to ${GameState.guild.name}
                </button>
            ` : ''}
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Start chat with a player
function startChatWithPlayer(playerId) {
    const player = PlayersDatabase.find(p => p.id === playerId);
    if (!player) return;
    
    // Close the card modal first
    $('cardModal').classList.add('hidden');
    
    // Initialize conversation if needed
    if (!ChatState.conversations[playerId]) {
        ChatState.conversations[playerId] = {
            player: player,
            messages: [],
            unread: 0
        };
    }
    
    // Set active chat
    activeChatId = playerId;
    ChatState.currentChat = playerId;
    
    // Open chat modal
    $('chatModal').classList.remove('hidden');
    
    // Render the chat split view
    renderChatSplitView($('chatContent'));
    
    // Scroll to bottom of messages
    setTimeout(() => {
        const container = $('chatMessagesContainer');
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, 100);
}

// Send message
function sendMessage() {
    const input = $('chatInput');
    if (!input) return;
    
    const text = input.value.trim();
    if (!text || activeChatId === null) return;
    
    const conv = ChatState.conversations[activeChatId];
    if (!conv) return;
    
    // Add my message
    conv.messages.push({
        text: text,
        fromMe: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    
    input.value = '';
    
    // Re-render the chat
    renderChatSplitView($('chatContent'));
    
    // Scroll to bottom
    setTimeout(() => {
        const container = $('chatMessagesContainer');
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, 50);
    
    // Simulate reply after a delay
    if (conv.player.online) {
        setTimeout(() => {
            const replies = [
                "Hey! Nice to meet you!",
                "What's up?",
                "Want to battle sometime?",
                "Your deck is impressive!",
                "GG! Good fight!",
                "Join my clan!",
                "Let's team up for raids!",
                "How long have you been playing?",
                "Nice cards you got there!",
                "💪 Let's get stronger together!"
            ];
            
            conv.messages.push({
                text: replies[Math.floor(Math.random() * replies.length)],
                fromMe: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            
            // If viewing this chat, update it
            if (activeChatId === conv.player.id) {
                renderChatSplitView($('chatContent'));
                setTimeout(() => {
                    const container = $('chatMessagesContainer');
                    if (container) {
                        container.scrollTop = container.scrollHeight;
                    }
                }, 50);
            } else {
                // Otherwise mark as unread
                conv.unread++;
            }
        }, 1000 + Math.random() * 2000);
    }
}

// Challenge player to battle
function challengePlayer(playerId) {
    const player = PlayersDatabase.find(p => p.id === playerId);
    if (!player) return;
    
    // Close both modals
    $('cardModal').classList.add('hidden');
    $('chatModal').classList.add('hidden');
    
    // Validate attack deck
    const validation = validateDeckForBattle('attack');
    if (!validation.valid) {
        showDialog('No Attack Deck!', validation.message, '🎴', () => switchTab('deck'));
        return;
    }
    
    const attackDeck = validation.deck;
    const playerStats = calculateDeckBattleStats(attackDeck);
    
    // Create enemy from player data
    const enemyStats = {
        atk: Math.floor(player.power * 0.4),
        def: Math.floor(player.power * 0.3),
        hp: Math.floor(player.power * 0.5)
    };
    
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
            name: `${player.name}'s Defense`,
            image: { demon: '😈', god: '👼', man: '🛡️' }[player.realm],
            ...enemyStats,
            currentHp: enemyStats.hp,
            rarity: `Rank #${PlayersDatabase.findIndex(p => p.id === playerId) + 1}`
        },
        rewards: {
            gold: 1000 + player.level * 100,
            exp: 100 + player.level * 20
        }
    };
    
    showBattleIntro();
}

// Render clan members tab
function renderClanMembers(container) {
    if (!GameState.guild) {
        container.innerHTML = `
            <div class="no-clan-message">
                <div class="text-5xl mb-4">🏛️</div>
                <div class="text-lg text-gray-400 mb-4">You're not in a clan</div>
                <button class="game-btn-primary px-6 py-2 rounded-lg" onclick="closeChat(); switchTab('guild');">
                    Find a Clan
                </button>
            </div>
        `;
        return;
    }
    
    const guild = GameState.guild;
    
    // Generate fake clan members based on clan
    const clanMembers = PlayersDatabase.filter(p => p.clan === guild.name).slice(0, 10);
    
    // Add current player
    const playerMember = {
        id: -1,
        name: GameState.player.name + ' (You)',
        level: GameState.player.level,
        realm: GameState.player.realm,
        power: calculateTotalPower(),
        online: true,
        isYou: true
    };
    
    container.innerHTML = `
        <div class="clan-members-container">
            <div class="clan-header-card">
                <div class="text-3xl mb-2">${guild.emblem}</div>
                <div class="clan-name-large">${guild.name} ${guild.verified ? '<span class="verified-small">✓★</span>' : ''}</div>
                <div class="clan-stats-row">
                    <span>👥 ${guild.members} Members</span>
                    <span>⚔️ ${formatNumber(guild.power)} Power</span>
                </div>
            </div>
            
            <div class="members-list">
                ${[playerMember, ...clanMembers].map((member, index) => {
                    const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[member.realm];
                    return `
                        <div class="member-row ${member.isYou ? 'is-you' : ''}" onclick="${member.isYou ? '' : `showPlayerProfile(${member.id})`}">
                            <div class="member-avatar">
                                ${realmIcon}
                                ${member.online ? '<span class="online-dot-small"></span>' : ''}
                            </div>
                            <div class="member-info">
                                <div class="member-name">${member.name} ${member.verified ? '<span class="verified-small">✓★</span>' : ''}</div>
                                <div class="member-level">Lv.${member.level}</div>
                            </div>
                            <div class="member-power">⚔️ ${formatNumber(member.power)}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

// Update unread count
function updateUnreadCount() {
    const total = Object.values(ChatState.conversations).reduce((sum, conv) => sum + (conv.unread || 0), 0);
    ChatState.unreadCount = total;
}

// Invite player to clan from their profile
function invitePlayerFromProfile(playerId, playerName) {
    if (!GameState.guild) {
        showDialog('No Clan', 'You need to be in a clan to invite players!', '⚠️');
        return;
    }
    
    if (GameState.player.guildRole !== 'owner' && GameState.player.guildRole !== 'general') {
        showDialog('No Permission', 'Only owners and generals can invite players!', '⚠️');
        return;
    }
    
    $('cardModal').classList.add('hidden');
    
    // Use the sendClanInvite function from guild.js
    sendClanInvite(playerId, playerName);
}

// Show Rankings Page in main content
function showRankingsPage() {
    GameState.currentTab = 'rankings';
    
    // Update navigation button states
    $$('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    renderRankingsInMain();
}

// Render Rankings in main content area
function renderRankingsInMain() {
    const playerPower = calculateTotalPower();
    const playerRank = PlayersDatabase.filter(p => p.power > playerPower).length + 1;
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' }[GameState.player.realm] || '❓';
    const realmName = { demon: 'Demon', god: 'God', man: 'Human' }[GameState.player.realm] || 'Unknown';
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <div class="flex justify-between items-center mb-3">
                <h2 class="text-xl font-bold text-amber-400 title-text">🏆 Top Rankings</h2>
                <span class="text-xs text-gray-400">Your Rank: #${playerRank}</span>
            </div>
            
            <!-- Your Rank Card -->
            <div class="your-rank-card mb-3">
                <div class="your-rank-header">
                    <span class="text-amber-400 font-bold">YOUR RANKING</span>
                    <span class="text-xs text-gray-400">${realmEmoji} ${realmName}</span>
                </div>
                <div class="your-rank-content">
                    <div class="your-rank-position">
                        <div class="rank-number">#${playerRank}</div>
                        <div class="rank-tier ${playerRank <= 10 ? 'tier-legend' : playerRank <= 50 ? 'tier-master' : playerRank <= 100 ? 'tier-diamond' : 'tier-gold'}">
                            ${playerRank <= 10 ? '🏆 LEGEND' : playerRank <= 50 ? '💎 MASTER' : playerRank <= 100 ? '🥇 DIAMOND' : '🥈 GOLD'}
                        </div>
                    </div>
                    <div class="your-rank-stats">
                        <div class="rank-stat">
                            <span class="stat-label">Power</span>
                            <span class="stat-value text-amber-400">${formatNumber(playerPower)}</span>
                        </div>
                        <div class="rank-stat">
                            <span class="stat-label">Level</span>
                            <span class="stat-value">${GameState.player.level}</span>
                        </div>
                        <div class="rank-stat">
                            <span class="stat-label">Wins</span>
                            <span class="stat-value text-green-400">${GameState.player.battleWins}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Top 3 Podium -->
            <div class="podium-container mb-3">
                <div class="podium">
                    <!-- 2nd Place -->
                    <div class="podium-player second" onclick="showPlayerProfile(${PlayersDatabase[1].id})" style="cursor:pointer;">
                        <div class="podium-avatar">
                            <span class="realm-icon">${{ demon: '😈', god: '👼', man: '🛡️' }[PlayersDatabase[1].realm]}</span>
                            ${PlayersDatabase[1].online ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="podium-name">${PlayersDatabase[1].name}</div>
                        <div class="podium-power">${formatNumber(PlayersDatabase[1].power)}</div>
                        <div class="podium-stand second-stand">
                            <span class="podium-rank">2</span>
                        </div>
                    </div>
                    
                    <!-- 1st Place -->
                    <div class="podium-player first" onclick="showPlayerProfile(${PlayersDatabase[0].id})" style="cursor:pointer;">
                        <div class="podium-crown">👑</div>
                        <div class="podium-avatar legendary">
                            <span class="realm-icon">${{ demon: '😈', god: '👼', man: '🛡️' }[PlayersDatabase[0].realm]}</span>
                            ${PlayersDatabase[0].verified ? '<span class="verified-badge">✓</span>' : ''}
                            ${PlayersDatabase[0].online ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="podium-name legendary-name">
                            ${PlayersDatabase[0].name}
                            ${PlayersDatabase[0].verified ? '<span class="verified-star">★</span>' : ''}
                        </div>
                        <div class="podium-title-text">${PlayersDatabase[0].title || ''}</div>
                        <div class="podium-power legendary-power">${formatNumber(PlayersDatabase[0].power)}</div>
                        <div class="podium-stand first-stand">
                            <span class="podium-rank">1</span>
                        </div>
                    </div>
                    
                    <!-- 3rd Place -->
                    <div class="podium-player third" onclick="showPlayerProfile(${PlayersDatabase[2].id})" style="cursor:pointer;">
                        <div class="podium-avatar">
                            <span class="realm-icon">${{ demon: '😈', god: '👼', man: '🛡️' }[PlayersDatabase[2].realm]}</span>
                            ${PlayersDatabase[2].online ? '<span class="online-dot"></span>' : ''}
                        </div>
                        <div class="podium-name">${PlayersDatabase[2].name}</div>
                        <div class="podium-power">${formatNumber(PlayersDatabase[2].power)}</div>
                        <div class="podium-stand third-stand">
                            <span class="podium-rank">3</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Rankings List -->
            <div class="rankings-list" style="max-height: calc(100vh - 420px); overflow-y: auto;">
                <div class="rankings-header">
                    <span class="rank-col">Rank</span>
                    <span class="player-col">Player</span>
                    <span class="power-col">Power</span>
                </div>
                
                ${PlayersDatabase.slice(3, 50).map((player, index) => {
                    const rank = index + 4;
                    const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[player.realm];
                    const winRate = Math.round((player.wins / (player.wins + player.losses)) * 100);
                    
                    return `
                        <div class="ranking-row ${rank <= 10 ? 'top-ten' : ''}" style="cursor:pointer;" onclick="showPlayerProfile(${player.id})">
                            <div class="rank-col">
                                <span class="rank-badge ${rank <= 10 ? 'rank-gold' : rank <= 25 ? 'rank-silver' : 'rank-bronze'}">${rank}</span>
                            </div>
                            <div class="player-col">
                                <div class="player-avatar-small">
                                    ${realmIcon}
                                    ${player.online ? '<span class="online-dot-small"></span>' : ''}
                                </div>
                                <div class="player-info">
                                    <div class="player-name-row">
                                        <span class="player-name">${player.name}</span>
                                        ${player.verified ? '<span class="verified-small">✓★</span>' : ''}
                                    </div>
                                    <div class="player-details">
                                        <span>Lv.${player.level}</span>
                                        <span class="win-rate ${winRate >= 70 ? 'high' : winRate >= 50 ? 'mid' : 'low'}">${winRate}% WR</span>
                                    </div>
                                </div>
                            </div>
                            <div class="power-col">
                                <span class="power-value">${formatNumber(player.power)}</span>
                                <span class="power-icon">⚔️</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}
