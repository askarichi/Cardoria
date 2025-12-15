/* ============================================
   CLAN SYSTEM (renamed from Guild)
   ============================================ */

// Render Clan Screen
function renderGuild() {
    if (GameState.guild) {
        renderGuildHome();
    } else {
        renderGuildList();
    }
}

// Render Clan List (when not in a clan)
function renderGuildList() {
    // Check for pending invitations
    const invitations = GameState.player.clanInvitations || [];
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <h2 class="text-xl font-bold text-amber-400 mb-3 title-text">🏛️ Clans</h2>
            
            <!-- Pending Invitations -->
            ${invitations.length > 0 ? `
                <div class="mb-3">
                    <div class="text-sm text-amber-400 mb-2">📬 Pending Invitations:</div>
                    ${invitations.map((inv, idx) => `
                        <div class="bg-gradient-to-r from-purple-900/50 to-amber-900/30 rounded-xl p-3 border border-purple-500/50 mb-2">
                            <div class="flex items-center gap-3">
                                <div class="text-2xl">${inv.emblem || '🏛️'}</div>
                                <div class="flex-1">
                                    <div class="font-bold text-purple-400">${inv.clanName}</div>
                                    <div class="text-xs text-gray-400">Invited by ${inv.invitedBy}</div>
                                </div>
                                <div class="flex gap-2">
                                    <button class="game-btn-green px-3 py-1 rounded text-xs" onclick="acceptClanInvitation(${idx})">
                                        ✓ Join
                                    </button>
                                    <button class="game-btn-red px-2 py-1 rounded text-xs" onclick="declineClanInvitation(${idx})">
                                        ✗
                                    </button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            <div class="flex gap-2 mb-3">
                <button class="game-btn-primary flex-1 py-2 rounded-lg text-sm" onclick="showCreateGuild()">
                    ➕ Create Clan
                </button>
            </div>
            
            <div class="text-sm text-gray-400 mb-2">Top Clans:</div>
            
            <div class="space-y-2">
                ${ClanDatabase.map(clan => `
                    <div class="guild-banner rounded-xl p-3 border ${clan.isTop ? 'border-amber-500 bg-gradient-to-r from-amber-900/30 to-purple-900/30' : 'border-purple-600/50'}">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <div class="text-3xl">${clan.emblem}</div>
                                <div>
                                    <div class="font-bold text-amber-400 flex items-center gap-2">
                                        ${clan.name}
                                        ${clan.verified ? '<span class="text-blue-400 text-sm" title="Verified Official Clan">✓★</span>' : ''}
                                    </div>
                                    <div class="text-xs text-gray-400">Lv.${clan.level} | ${clan.members}/${clan.maxMembers} members</div>
                                    <div class="text-xs text-purple-400">⚔️ ${formatNumber(clan.power)} power</div>
                                    ${clan.isTop ? '<div class="text-xs text-amber-400">👑 #1 Top Clan</div>' : ''}
                                </div>
                            </div>
                            <button class="game-btn-purple px-3 py-1 rounded text-xs" 
                                onclick="applyToClan(${clan.id})" 
                                ${clan.members >= clan.maxMembers ? 'disabled' : ''}>
                                ${clan.members >= clan.maxMembers ? 'Full' : 'Apply'}
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Accept a clan invitation
function acceptClanInvitation(index) {
    const invitations = GameState.player.clanInvitations || [];
    const inv = invitations[index];
    
    if (!inv) return;
    
    // Remove from invitations
    GameState.player.clanInvitations.splice(index, 1);
    
    // Join the clan
    const clan = ClanDatabase.find(c => c.id === inv.clanId) || {
        id: inv.clanId,
        name: inv.clanName,
        emblem: inv.emblem || '🏛️',
        level: 5,
        members: 10,
        maxMembers: 30,
        power: 50000,
        leader: inv.invitedBy,
        desc: 'A growing clan',
        verified: false
    };
    
    GameState.guild = {
        ...clan,
        members: clan.members + 1
    };
    GameState.player.guildRole = 'member';
    
    saveGame();
    updateUI();
    
    showDialog('Joined Clan!', `Welcome to <span class="text-purple-400">${inv.clanName}</span>!`, '🏛️', () => {
        renderGuild();
    });
}

// Decline a clan invitation
function declineClanInvitation(index) {
    const invitations = GameState.player.clanInvitations || [];
    
    if (invitations[index]) {
        GameState.player.clanInvitations.splice(index, 1);
        saveGame();
        renderGuild();
    }
}

// Render Clan Home (when in a clan)
function renderGuildHome() {
    const guild = GameState.guild;
    const playerPower = calculateTotalPower();
    
    $('mainContent').innerHTML = `
        <div class="animate-fadeIn">
            <!-- Clan Banner -->
            <div class="guild-banner rounded-xl p-4 border ${guild.verified ? 'border-amber-500' : 'border-purple-600/50'} mb-3">
                <div class="flex items-center gap-3 mb-3">
                    <div class="text-5xl">${guild.emblem}</div>
                    <div>
                        <div class="text-xl font-bold text-amber-400 title-text flex items-center gap-2">
                            ${guild.name}
                            ${guild.verified ? '<span class="text-blue-400 text-lg" title="Verified Official Clan">✓★</span>' : ''}
                        </div>
                        <div class="text-sm text-gray-400">Lv.${guild.level} | Leader: ${guild.leader}</div>
                        ${guild.isTop ? '<div class="text-xs text-amber-400">👑 #1 Top Clan</div>' : ''}
                    </div>
                </div>
                <div class="text-sm text-gray-300 italic">"${guild.desc}"</div>
            </div>
            
            <!-- Clan Stats -->
            <div class="grid grid-cols-3 gap-2 mb-3">
                <div class="panel text-center">
                    <div class="text-xl font-bold text-purple-400">${guild.members}</div>
                    <div class="text-xs text-gray-400">Members</div>
                </div>
                <div class="panel text-center">
                    <div class="text-xl font-bold text-amber-400">${formatNumber(guild.power)}</div>
                    <div class="text-xs text-gray-400">Total Power</div>
                </div>
                <div class="panel text-center">
                    <div class="text-xl font-bold text-green-400">${formatNumber(playerPower)}</div>
                    <div class="text-xs text-gray-400">Your Power</div>
                </div>
            </div>
            
            <!-- Clan Actions -->
            <div class="space-y-2 mb-3">
                <button class="game-btn-primary w-full py-3 rounded-xl" onclick="startGuildBattle()">
                    <div class="font-bold">⚔️ Clan Battle</div>
                    <div class="text-xs opacity-80">Fight for your clan!</div>
                </button>
                <button class="game-btn w-full py-3 rounded-xl" onclick="showGuildMembers()">
                    <div class="font-bold">👥 View Members</div>
                </button>
                <div class="grid grid-cols-2 gap-2">
                    <button class="game-btn w-full py-3 rounded-xl" onclick="donateToGuild()">
                        <div class="font-bold">🪙 Donate Gold</div>
                        <div class="text-xs opacity-80">Help clan grow!</div>
                    </button>
                    <button class="game-btn-purple w-full py-3 rounded-xl" onclick="donateGemsToGuild()">
                        <div class="font-bold">💎 Donate Gems</div>
                        <div class="text-xs opacity-80">Premium support!</div>
                    </button>
                </div>
            </div>
            
            <button class="game-btn-red w-full py-2 rounded-lg text-sm" onclick="confirmLeaveGuild()">
                Leave Clan
            </button>
        </div>
    `;
}

// Show Create Clan Modal
function showCreateGuild() {
    const cost = 10000;
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-3xl mb-3">🏛️</div>
            <div class="text-lg font-bold text-amber-400 mb-3 title-text">Create a Clan</div>
            
            <input type="text" id="guildNameInput" 
                placeholder="Enter clan name" 
                class="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white mb-3 text-center" 
                maxlength="20">
            
            <div class="text-sm text-gray-400 mb-3">Cost: 🪙 ${formatNumber(cost)} Gold</div>
            
            <button class="game-btn-primary w-full py-3 rounded-lg" onclick="createGuild(${cost})">
                Create Clan
            </button>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Create Clan
function createGuild(cost) {
    const nameInput = $('guildNameInput');
    const name = nameInput.value.trim();
    
    if (!name) {
        showDialog('Error', 'Please enter a clan name!', '❌');
        return;
    }
    
    if (name.length < 3) {
        showDialog('Error', 'Clan name must be at least 3 characters!', '❌');
        return;
    }
    
    if (!spendGold(cost)) {
        showDialog('Not Enough Gold', 'You need more gold to create a clan!', '🪙');
        return;
    }
    
    const emblems = ['🏰', '⚔️', '🛡️', '🐉', '🔥', '✨', '🦅', '🦁', '🐺', '⚡'];
    
    GameState.guild = {
        id: Date.now(),
        name: name,
        emblem: emblems[Math.floor(Math.random() * emblems.length)],
        level: 1,
        members: 1,
        maxMembers: 30,
        power: calculateTotalPower(),
        leader: GameState.player.name,
        desc: 'A newly formed clan seeking glory!',
        verified: false,
        isTop: false
    };
    
    // Set player as owner
    GameState.player.guildRole = 'owner';
    
    // Initialize applications array
    GameState.player.clanApplications = [];
    
    // If creating "Bitgraf" clan, add test applications
    if (name.toLowerCase() === 'bitgraf') {
        GameState.player.clanApplications = [
            { 
                name: 'StormBringer', 
                level: 75, 
                realm: 'god', 
                power: 2280000, 
                message: 'I would love to join Bitgraf! I\'m a strong God realm player.'
            },
            { 
                name: 'NightStalker', 
                level: 65, 
                realm: 'demon', 
                power: 1700000, 
                message: 'Looking for an active clan. I play daily!'
            },
            { 
                name: 'SteelGuard', 
                level: 63, 
                realm: 'man', 
                power: 1600000, 
                message: 'Human realm tank player here. Great defender!'
            },
            { 
                name: 'MoonWalker', 
                level: 69, 
                realm: 'god', 
                power: 1920000, 
                message: ''
            },
            { 
                name: 'FireLord', 
                level: 68, 
                realm: 'demon', 
                power: 1880000, 
                message: 'Ready to dominate with Bitgraf!'
            }
        ];
    }
    
    saveGame();
    $('cardModal').classList.add('hidden');
    updateUI();
    
    const appCount = GameState.player.clanApplications.length;
    const appMsg = appCount > 0 ? `<br><br>📬 You already have <span class="text-green-400">${appCount} applications</span> waiting!` : '';
    
    showDialog('Clan Created!', `Welcome to <span class="text-amber-400">${name}</span>!<br>Recruit members and grow stronger!${appMsg}`, '🏛️', () => renderGuild());
}

// Join Clan
function joinGuild(guildId) {
    const clan = ClanDatabase.find(g => g.id === guildId);
    
    if (!clan) return;
    if (clan.members >= clan.maxMembers) {
        showDialog('Clan Full', 'This clan has no open spots!', '❌');
        return;
    }
    
    GameState.guild = {
        ...clan,
        members: clan.members + 1
    };
    
    // Set player role as member
    GameState.player.guildRole = 'member';
    
    saveGame();
    updateUI();
    
    const verifiedBadge = clan.verified ? ' ✓★' : '';
    showDialog('Joined Clan!', `Welcome to <span class="text-amber-400">${clan.name}${verifiedBadge}</span>!`, '🏛️', () => renderGuild());
}

// Confirm Leave Clan
function confirmLeaveGuild() {
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-3xl mb-3">⚠️</div>
            <div class="text-lg font-bold text-amber-400 mb-3">Leave Clan?</div>
            <p class="text-gray-300 mb-4">Are you sure you want to leave <span class="text-amber-400">${GameState.guild.name}</span>?</p>
            <div class="flex gap-2">
                <button class="game-btn flex-1 py-2 rounded-lg" onclick="$('cardModal').classList.add('hidden')">Cancel</button>
                <button class="game-btn-red flex-1 py-2 rounded-lg" onclick="leaveGuild()">Leave</button>
            </div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Leave Clan
function leaveGuild() {
    GameState.guild = null;
    GameState.player.guildRole = null;
    saveGame();
    updateUI();
    
    $('cardModal').classList.add('hidden');
    showDialog('Left Clan', 'You have left the clan.', '👋', () => renderGuild());
}

// Start Clan Battle
function startGuildBattle() {
    // Validate attack deck
    const validation = validateDeckForBattle('attack');
    if (!validation.valid) {
        showDialog('No Attack Deck!', validation.message, '🎴', () => switchTab('deck'));
        return;
    }
    
    const attackDeck = validation.deck;
    const playerStats = calculateDeckBattleStats(attackDeck);
    
    const rivals = [
        { name: 'Rival Clan Champion', hp: 8000, atk: 480, def: 320, image: '🏴' },
        { name: 'Enemy Warlord', hp: 10000, atk: 550, def: 380, image: '⚔️' },
        { name: 'Dark Clan Master', hp: 12000, atk: 620, def: 280, image: '💀' }
    ];
    
    const enemy = rivals[Math.floor(Math.random() * rivals.length)];
    
    GameState.battleState = {
        type: 'guild',
        playerDeck: attackDeck,
        player: {
            name: 'Your Heroes',
            image: '⚔️',
            ...playerStats,
            currentHp: playerStats.hp
        },
        enemy: {
            ...enemy,
            currentHp: enemy.hp,
            rarity: 'CLAN BOSS'
        },
        rewards: {
            gold: 5000 + GameState.player.level * 200,
            exp: 500 + GameState.player.level * 50
        }
    };
    
    showBattleIntro();
}

// Show Clan Members with promotion and invite features
function showGuildMembers() {
    const guild = GameState.guild;
    const isOwner = GameState.player.guildRole === 'owner';
    const isGeneral = GameState.player.guildRole === 'general';
    const canManage = isOwner || isGeneral;
    
    // Get pending applications
    const applications = GameState.player.clanApplications || [];
    
    // Initialize and get member data with tracked roles
    const memberData = initClanMembersData();
    
    // Generate member list with tracked roles
    const members = [
        { name: GameState.player.name, isYou: true, role: GameState.player.guildRole || 'member', power: calculateTotalPower(), id: -1 }
    ];
    
    // Add simulated members with tracked roles
    const simMembers = Object.entries(memberData).map(([id, data]) => ({
        name: data.name,
        role: data.role,
        power: data.power,
        id: parseInt(id)
    }));
    
    members.push(...simMembers.slice(0, guild.members - 1));
    
    // If it's Tyler's Vanguard, show Tyler as owner
    const isTylersVanguard = guild.verified && guild.name === "Tyler's Vanguard";
    if (isTylersVanguard) {
        members.unshift({ name: 'Tyler', role: 'owner', power: 9999999, id: 0, verified: true });
    }
    
    $('cardModalContent').innerHTML = `
        <div>
            <div class="text-lg font-bold text-amber-400 mb-3 text-center title-text flex items-center justify-center gap-2">
                👥 Clan Members
                ${guild.verified ? '<span class="text-blue-400 text-sm">✓★</span>' : ''}
            </div>
            <div class="text-sm text-gray-400 text-center mb-3">${guild.members}/${guild.maxMembers} members</div>
            
            ${canManage ? `
                <div class="grid grid-cols-2 gap-2 mb-3">
                    <button class="game-btn-purple py-2 rounded-lg text-xs" onclick="showInvitePlayer()">
                        ✉️ Invite Player
                    </button>
                    <button class="game-btn py-2 rounded-lg text-xs ${applications.length > 0 ? 'animate-pulse' : ''}" onclick="showClanApplications()">
                        📋 Applications ${applications.length > 0 ? `<span class="bg-red-500 text-white px-1.5 rounded-full">${applications.length}</span>` : ''}
                    </button>
                </div>
            ` : ''}
            
            <div class="space-y-2 max-h-60 overflow-y-auto">
                ${members.map(member => {
                    const roleIcon = member.role === 'owner' ? '👑' : member.role === 'general' ? '⚔️' : '👤';
                    const roleColor = member.role === 'owner' ? 'text-amber-400' : member.role === 'general' ? 'text-blue-400' : 'text-gray-400';
                    const roleBadge = member.role === 'owner' ? 'owner' : member.role === 'general' ? 'general' : 'member';
                    const bgClass = member.role === 'owner' ? 'bg-gradient-to-r from-amber-900/50 to-purple-900/50 border border-amber-500/50' : 
                                   member.role === 'general' ? 'bg-gradient-to-r from-blue-900/30 to-gray-800 border border-blue-500/30' : 'bg-gray-800';
                    
                    return `
                        <div class="${bgClass} rounded-lg p-2 flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full ${member.role === 'owner' ? 'bg-amber-600' : member.role === 'general' ? 'bg-blue-600' : 'bg-purple-600'} flex items-center justify-center text-xl">
                                ${roleIcon}
                            </div>
                            <div class="flex-1">
                                <div class="font-bold text-sm ${roleColor} flex items-center gap-1">
                                    ${member.name}${member.isYou ? ' (You)' : ''}
                                    ${member.verified ? '<span class="text-blue-400 text-xs">✓★</span>' : ''}
                                    <span class="clan-role-badge ${roleBadge}">${member.role}</span>
                                </div>
                                <div class="text-xs text-gray-400">
                                    ${member.role === 'owner' ? 'Clan Leader' : member.role === 'general' ? 'General' : 'Member'}
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <div class="text-xs ${roleColor}">⚔️ ${formatNumber(member.power)}</div>
                                ${isOwner && !member.isYou && member.role === 'member' ? `
                                    <button class="text-xs bg-blue-600 px-2 py-1 rounded" onclick="promoteMember(${member.id}, '${member.name}')">
                                        ⬆️
                                    </button>
                                ` : ''}
                                ${isOwner && !member.isYou && member.role === 'general' ? `
                                    <button class="text-xs bg-orange-600 px-2 py-1 rounded" onclick="demoteMember(${member.id}, '${member.name}')">
                                        ⬇️
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Show pending clan applications
function showClanApplications() {
    const applications = GameState.player.clanApplications || [];
    
    $('cardModalContent').innerHTML = `
        <div>
            <div class="text-lg font-bold text-amber-400 mb-3 text-center title-text">
                📋 Pending Applications
            </div>
            
            ${applications.length > 0 ? `
                <div class="space-y-2 max-h-80 overflow-y-auto">
                    ${applications.map((app, index) => {
                        const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[app.realm] || '👤';
                        return `
                            <div class="bg-gray-800 rounded-lg p-3">
                                <div class="flex items-center gap-3 mb-2">
                                    <div class="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-2xl">
                                        ${realmIcon}
                                    </div>
                                    <div class="flex-1">
                                        <div class="font-bold text-white">${app.name}</div>
                                        <div class="text-xs text-gray-400">Lv.${app.level} | ⚔️ ${formatNumber(app.power)}</div>
                                    </div>
                                </div>
                                ${app.message ? `<div class="text-xs text-gray-300 mb-2 italic">"${app.message}"</div>` : ''}
                                <div class="flex gap-2">
                                    <button class="game-btn-green flex-1 py-2 rounded-lg text-xs" onclick="acceptApplication(${index})">
                                        ✓ Accept
                                    </button>
                                    <button class="game-btn-red flex-1 py-2 rounded-lg text-xs" onclick="declineApplication(${index})">
                                        ✗ Decline
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            ` : `
                <div class="text-center py-8">
                    <div class="text-4xl mb-3">📭</div>
                    <div class="text-gray-400">No pending applications</div>
                </div>
            `}
            
            <button class="game-btn w-full py-2 rounded-lg mt-4" onclick="showGuildMembers()">
                ← Back to Members
            </button>
        </div>
    `;
}

// Accept a clan application
function acceptApplication(index) {
    const applications = GameState.player.clanApplications || [];
    const app = applications[index];
    
    if (!app) return;
    
    // Check if clan is full
    if (GameState.guild && GameState.guild.members >= GameState.guild.maxMembers) {
        showDialog('Clan Full!', 'Your clan has reached maximum capacity.', '⚠️');
        return;
    }
    
    // Close the current modal first for clean transition
    $('cardModal').classList.add('hidden');
    
    // Remove from applications
    GameState.player.clanApplications.splice(index, 1);
    
    // Add to clan members data
    const memberData = initClanMembersData();
    const newMemberId = Object.keys(memberData).length + 10;
    memberData[newMemberId] = {
        name: app.name,
        role: 'member',
        power: app.power || 50000
    };
    
    // Add to clan
    if (GameState.guild) {
        GameState.guild.members = Math.min(GameState.guild.members + 1, GameState.guild.maxMembers);
        GameState.guild.power += app.power || 50000;
    }
    
    saveGame();
    updateUI();
    
    // Show epic confirmation with animation
    setTimeout(() => {
        showDialog(
            '🎉 New Member Joined!', 
            `<div class="text-center animate-fadeIn">
                <div class="relative inline-block mb-3">
                    <div class="text-5xl animate-float">${{demon: '😈', god: '👼', man: '🛡️'}[app.realm] || '👤'}</div>
                    <div class="absolute -top-1 -right-1 text-2xl">✨</div>
                </div>
                <div class="text-xl text-amber-400 font-bold mb-1">${app.name}</div>
                <div class="text-sm text-gray-400 mb-3">Lv.${app.level} • ⚔️ ${formatNumber(app.power)}</div>
                
                <div class="bg-green-900/30 border border-green-500/50 rounded-lg p-3 mb-3">
                    <div class="text-green-400 font-bold">✓ Successfully Joined!</div>
                    <div class="text-xs text-green-300 mt-1">Now a member of ${GameState.guild.name}</div>
                </div>
                
                <div class="text-xs text-gray-500">
                    Clan Members: ${GameState.guild.members}/${GameState.guild.maxMembers}
                </div>
            </div>`, 
            '🎉', 
            () => {
                // Check if more applications pending
                if (GameState.player.clanApplications.length > 0) {
                    showClanApplications();
                } else {
                    showGuildMembers();
                }
            }
        );
    }, 100);
}

// Decline a clan application
function declineApplication(index) {
    const applications = GameState.player.clanApplications || [];
    const app = applications[index];
    
    if (!app) return;
    
    const playerName = app.name;
    const playerRealm = app.realm;
    
    // Close the current modal first
    $('cardModal').classList.add('hidden');
    
    // Remove from applications
    GameState.player.clanApplications.splice(index, 1);
    saveGame();
    
    setTimeout(() => {
        showDialog(
            '❌ Application Declined', 
            `<div class="text-center">
                <div class="text-4xl mb-3 opacity-50">${{demon: '😈', god: '👼', man: '🛡️'}[playerRealm] || '👤'}</div>
                <div class="text-lg text-red-400">${playerName}</div>
                <div class="text-sm text-gray-400 mt-2">Application has been declined</div>
            </div>`, 
            '❌', 
            () => {
                if (GameState.player.clanApplications.length > 0) {
                    showClanApplications();
                } else {
                    showGuildMembers();
                }
            }
        );
    }, 100);
}

// Apply to join a clan
function applyToClan(clanId) {
    const clan = ClanDatabase.find(c => c.id === clanId);
    if (!clan) return;
    
    if (GameState.guild) {
        showDialog('Already in Clan', 'You must leave your current clan first!', '⚠️');
        return;
    }
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-3xl mb-3">${clan.emblem}</div>
            <div class="text-lg font-bold text-amber-400 mb-2">${clan.name}</div>
            <p class="text-gray-400 text-sm mb-4">Send an application to join this clan</p>
            
            <textarea id="applicationMessage" 
                placeholder="Write a message (optional)..." 
                class="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white mb-4 text-sm resize-none" 
                rows="3" maxlength="100"></textarea>
            
            <div class="flex gap-2">
                <button class="game-btn flex-1 py-2 rounded-lg" onclick="$('cardModal').classList.add('hidden')">
                    Cancel
                </button>
                <button class="game-btn-primary flex-1 py-2 rounded-lg" onclick="sendClanApplication(${clanId})">
                    ✉️ Send Application
                </button>
            </div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Send clan application
function sendClanApplication(clanId) {
    const clan = ClanDatabase.find(c => c.id === clanId);
    if (!clan) return;
    
    const message = $('applicationMessage')?.value || '';
    
    $('cardModal').classList.add('hidden');
    
    // Simulate application sent - in real game this would go to clan owner
    showDialog(
        'Application Sent!',
        `Your application to join <span class="text-amber-400">${clan.name}</span> has been sent!<br><br>You'll be notified when they respond.`,
        '✉️'
    );
}

// Simulated members database to track promotions
let clanMembersData = {};

// Initialize clan members data
function initClanMembersData() {
    if (!clanMembersData[GameState.guild?.id]) {
        clanMembersData[GameState.guild?.id] = {
            1: { name: 'DragonSlayer99', role: 'general', power: 85000 },
            2: { name: 'HolyKnight', role: 'member', power: 72000 },
            3: { name: 'ShadowMage', role: 'member', power: 68000 },
            4: { name: 'PhoenixRider', role: 'member', power: 55000 },
            5: { name: 'StormBringer', role: 'member', power: 48000 }
        };
    }
    return clanMembersData[GameState.guild?.id];
}

// Promote member to General
function promoteMember(memberId, memberName) {
    const members = initClanMembersData();
    
    if (members[memberId]) {
        members[memberId].role = 'general';
    }
    
    // Close the current modal
    $('cardModal').classList.add('hidden');
    
    // Show confirmation with animation
    setTimeout(() => {
        showDialog(
            '⬆️ Promoted to General!', 
            `<div class="text-center">
                <div class="text-4xl mb-3">⚔️</div>
                <div class="text-lg text-blue-400 font-bold">${memberName}</div>
                <div class="text-sm text-gray-400 mt-2">Is now a <span class="text-blue-400 font-bold">General</span></div>
                <div class="text-xs text-gray-500 mt-3">They can now invite players and manage applications.</div>
            </div>`, 
            '⬆️', 
            () => {
                showGuildMembers();
            }
        );
    }, 100);
}

// Demote member to regular Member
function demoteMember(memberId, memberName) {
    const members = initClanMembersData();
    
    if (members[memberId]) {
        members[memberId].role = 'member';
    }
    
    // Close the current modal
    $('cardModal').classList.add('hidden');
    
    // Show confirmation
    setTimeout(() => {
        showDialog(
            '⬇️ Demoted to Member', 
            `<div class="text-center">
                <div class="text-4xl mb-3">👤</div>
                <div class="text-lg text-gray-400 font-bold">${memberName}</div>
                <div class="text-sm text-gray-400 mt-2">Is now a regular <span class="text-gray-300">Member</span></div>
            </div>`, 
            '⬇️', 
            () => {
                showGuildMembers();
            }
        );
    }, 100);
}

// Show invite player modal - Full list of invitable players
function showInvitePlayer() {
    $('cardModal').classList.add('hidden');
    
    // Get list of players who can be invited
    const invitablePlayers = PlayersDatabase.filter(p => !p.clan || p.clan !== GameState.guild?.name).slice(0, 20);
    
    setTimeout(() => {
        $('cardModalContent').innerHTML = `
            <div>
                <div class="text-lg font-bold text-purple-400 mb-3 text-center title-text">
                    ✉️ Invite Player to Clan
                </div>
                <p class="text-sm text-gray-400 text-center mb-3">Select a player to invite</p>
                
                <div class="space-y-2 max-h-80 overflow-y-auto">
                    ${invitablePlayers.map(player => {
                        const realmIcon = { demon: '😈', god: '👼', man: '🛡️' }[player.realm] || '👤';
                        return `
                            <div class="bg-gray-800 rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:bg-gray-700 transition-all" onclick="sendClanInvite(${player.id}, '${player.name}')">
                                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center text-xl">
                                    ${realmIcon}
                                </div>
                                <div class="flex-1">
                                    <div class="font-bold text-sm text-white">${player.name}</div>
                                    <div class="text-xs text-gray-400">Lv.${player.level} | ${player.clan || 'No Clan'}</div>
                                </div>
                                <div class="text-xs text-purple-400">⚔️ ${formatNumber(player.power)}</div>
                                <button class="game-btn-purple px-3 py-1 rounded text-xs">
                                    Invite
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <button class="game-btn w-full py-2 rounded-lg mt-4" onclick="$('cardModal').classList.add('hidden'); showGuildMembers();">
                    ← Back to Members
                </button>
            </div>
        `;
        
        $('cardModal').classList.remove('hidden');
    }, 100);
}

// Send clan invite to a player - they automatically join for testing
function sendClanInvite(playerId, playerName) {
    $('cardModal').classList.add('hidden');
    
    // Find the player in the database
    const player = PlayersDatabase ? PlayersDatabase.find(p => p.id === playerId) : null;
    
    // Add player to member data
    const memberData = initClanMembersData();
    const newMemberId = Object.keys(memberData).length + 100;
    memberData[newMemberId] = {
        name: playerName,
        role: 'member',
        power: player?.power || 50000
    };
    
    // Simulate the player joining (for testing)
    if (GameState.guild && player) {
        GameState.guild.members = Math.min(GameState.guild.members + 1, GameState.guild.maxMembers);
        GameState.guild.power += player.power || 50000;
        saveGame();
    }
    
    const realmIcon = player ? {demon: '😈', god: '👼', man: '🛡️'}[player.realm] || '👤' : '👤';
    
    setTimeout(() => {
        showDialog(
            '🎉 Player Joined!',
            `<div class="text-center animate-fadeIn">
                <div class="relative inline-block mb-3">
                    <div class="text-5xl animate-float">${realmIcon}</div>
                    <div class="absolute -top-1 -right-1 text-2xl">✨</div>
                </div>
                <div class="text-xl text-amber-400 font-bold mb-1">${playerName}</div>
                <div class="text-sm text-gray-400 mb-3">Lv.${player?.level || '?'} • ⚔️ ${formatNumber(player?.power || 50000)}</div>
                
                <div class="bg-green-900/30 border border-green-500/50 rounded-lg p-3 mb-3">
                    <div class="text-green-400 font-bold">✓ Invitation Accepted!</div>
                    <div class="text-xs text-green-300 mt-1">Now a member of <span class="text-purple-400">${GameState.guild.name}</span></div>
                </div>
                
                <div class="text-xs text-gray-500">
                    Clan Members: ${GameState.guild.members}/${GameState.guild.maxMembers}
                </div>
            </div>`,
            '🎉',
            () => {
                updateUI();
            }
        );
    }, 100);
}

// Check for pending clan invitations (called when opening chat)
function checkClanInvitations() {
    const invitations = GameState.player.clanInvitations || [];
    return invitations;
}

// Accept clan invitation
function acceptClanInvite(clanId, clanName) {
    // Leave current clan if in one
    if (GameState.guild) {
        GameState.guild = null;
    }
    
    // Join new clan
    const clan = ClanDatabase.find(c => c.id === clanId) || {
        id: clanId,
        name: clanName,
        emblem: '🏛️',
        level: 5,
        members: 15,
        maxMembers: 30,
        power: 50000,
        leader: 'Unknown',
        desc: 'A growing clan',
        verified: false
    };
    
    GameState.guild = {
        ...clan,
        members: clan.members + 1
    };
    GameState.player.guildRole = 'member';
    
    // Remove invitation
    GameState.player.clanInvitations = (GameState.player.clanInvitations || []).filter(i => i.clanId !== clanId);
    
    saveGame();
    updateUI();
    
    showDialog('Joined Clan!', `Welcome to <span class="text-purple-400">${clanName}</span>!`, '🏛️');
}

// Decline clan invitation
function declineClanInvite(clanId) {
    GameState.player.clanInvitations = (GameState.player.clanInvitations || []).filter(i => i.clanId !== clanId);
    saveGame();
}

// Donate Gold to Clan
function donateToGuild() {
    const donationAmount = 1000;
    
    if (GameState.player.gold < donationAmount) {
        showDialog('Not Enough Gold', `You need at least 🪙 ${donationAmount} to donate!`, '🪙');
        return;
    }
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-3xl mb-3">🪙</div>
            <div class="text-lg font-bold text-amber-400 mb-3 title-text">Donate Gold to Clan</div>
            
            <p class="text-gray-300 mb-3">Donate gold to increase clan power!</p>
            
            <div class="grid grid-cols-2 gap-2 mb-3">
                <button class="game-btn py-2 rounded-lg" onclick="processDonation(1000, 'gold')">
                    <div>🪙 1,000</div>
                    <div class="text-xs text-purple-400">+500 power</div>
                </button>
                <button class="game-btn py-2 rounded-lg" onclick="processDonation(5000, 'gold')" ${GameState.player.gold < 5000 ? 'disabled' : ''}>
                    <div>🪙 5,000</div>
                    <div class="text-xs text-purple-400">+3,000 power</div>
                </button>
                <button class="game-btn py-2 rounded-lg" onclick="processDonation(10000, 'gold')" ${GameState.player.gold < 10000 ? 'disabled' : ''}>
                    <div>🪙 10,000</div>
                    <div class="text-xs text-purple-400">+7,000 power</div>
                </button>
                <button class="game-btn py-2 rounded-lg" onclick="processDonation(50000, 'gold')" ${GameState.player.gold < 50000 ? 'disabled' : ''}>
                    <div>🪙 50,000</div>
                    <div class="text-xs text-purple-400">+40,000 power</div>
                </button>
            </div>
            
            <div class="text-xs text-gray-400">Your gold: 🪙 ${formatNumber(GameState.player.gold)}</div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Donate Gems to Clan
function donateGemsToGuild() {
    const donationAmount = 10;
    
    if (GameState.player.gems < donationAmount) {
        showDialog('Not Enough Gems', `You need at least 💎 ${donationAmount} to donate!`, '💎');
        return;
    }
    
    $('cardModalContent').innerHTML = `
        <div class="text-center">
            <div class="text-3xl mb-3">💎</div>
            <div class="text-lg font-bold text-purple-400 mb-3 title-text">Donate Gems to Clan</div>
            
            <p class="text-gray-300 mb-3">Premium gems give massive power boost!</p>
            
            <div class="grid grid-cols-2 gap-2 mb-3">
                <button class="game-btn-purple py-2 rounded-lg" onclick="processDonation(10, 'gems')">
                    <div>💎 10</div>
                    <div class="text-xs text-amber-400">+2,000 power</div>
                </button>
                <button class="game-btn-purple py-2 rounded-lg" onclick="processDonation(50, 'gems')" ${GameState.player.gems < 50 ? 'disabled' : ''}>
                    <div>💎 50</div>
                    <div class="text-xs text-amber-400">+12,000 power</div>
                </button>
                <button class="game-btn-purple py-2 rounded-lg" onclick="processDonation(100, 'gems')" ${GameState.player.gems < 100 ? 'disabled' : ''}>
                    <div>💎 100</div>
                    <div class="text-xs text-amber-400">+30,000 power</div>
                </button>
                <button class="game-btn-purple py-2 rounded-lg" onclick="processDonation(500, 'gems')" ${GameState.player.gems < 500 ? 'disabled' : ''}>
                    <div>💎 500</div>
                    <div class="text-xs text-amber-400">+200,000 power</div>
                </button>
            </div>
            
            <div class="text-xs text-gray-400">Your gems: 💎 ${formatNumber(GameState.player.gems)}</div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Process Donation (Gold or Gems)
function processDonation(amount, type = 'gold') {
    let powerGain = 0;
    
    if (type === 'gold') {
        if (!spendGold(amount)) {
            showDialog('Not Enough Gold', 'You need more gold!', '🪙');
            return;
        }
        
        powerGain = {
            1000: 500,
            5000: 3000,
            10000: 7000,
            50000: 40000
        }[amount] || 500;
    } else if (type === 'gems') {
        if (!spendGems(amount)) {
            showDialog('Not Enough Gems', 'You need more gems!', '💎');
            return;
        }
        
        powerGain = {
            10: 2000,
            50: 12000,
            100: 30000,
            500: 200000
        }[amount] || 2000;
    }
    
    GameState.guild.power += powerGain;
    saveGame();
    
    $('cardModal').classList.add('hidden');
    updateUI();
    
    const icon = type === 'gems' ? '💎' : '🪙';
    showDialog('Donation Sent!', `Thank you for your contribution!<br>+${formatNumber(powerGain)} clan power`, icon, () => renderGuild());
}
