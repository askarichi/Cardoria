/* ============================================
   DAILY LOGIN REWARDS SYSTEM
   ============================================ */

// Daily rewards calendar - 15 days of rewards
const DailyRewardsCalendar = [
    // Week 1
    { day: 1, reward: { type: 'gold', amount: 500 }, icon: '🪙', name: '500 Gold' },
    { day: 2, reward: { type: 'gems', amount: 15 }, icon: '💎', name: '15 Gems' },
    { day: 3, reward: { type: 'card', rarity: 'N' }, icon: '🎴', name: 'N Card' },
    { day: 4, reward: { type: 'gold', amount: 1000 }, icon: '🪙', name: '1K Gold' },
    { day: 5, reward: { type: 'gems', amount: 30 }, icon: '💎', name: '30 Gems' },
    { day: 6, reward: { type: 'card', rarity: 'R' }, icon: '🎴', name: 'R Card' },
    { day: 7, reward: { type: 'lootbox', tier: 'silver' }, icon: '📦', name: 'Silver Box', special: true },
    
    // Week 2
    { day: 8, reward: { type: 'gold', amount: 2000 }, icon: '🪙', name: '2K Gold' },
    { day: 9, reward: { type: 'gems', amount: 50 }, icon: '💎', name: '50 Gems' },
    { day: 10, reward: { type: 'card', rarity: 'SR' }, icon: '🎴', name: 'SR Card' },
    { day: 11, reward: { type: 'gold', amount: 3000 }, icon: '🪙', name: '3K Gold' },
    { day: 12, reward: { type: 'gems', amount: 75 }, icon: '💎', name: '75 Gems' },
    { day: 13, reward: { type: 'card', rarity: 'SSR' }, icon: '🎴', name: 'SSR Card' },
    { day: 14, reward: { type: 'gems', amount: 150 }, icon: '💎', name: '150 Gems' },
    
    // Final Day - Legendary!
    { day: 15, reward: { type: 'lootbox', tier: 'legendary' }, icon: '🎁', name: 'LEGENDARY!', special: true }
];

// Check and show daily login reward
function checkDailyLogin() {
    const today = new Date().toDateString();
    const lastLogin = GameState.player.lastLoginDate;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    // Initialize login streak if not exists
    if (!GameState.player.loginStreak) {
        GameState.player.loginStreak = 0;
    }
    if (!GameState.player.claimedDays) {
        GameState.player.claimedDays = [];
    }
    
    // Check if already claimed today
    if (lastLogin === today) {
        return; // Already claimed
    }
    
    // Check streak
    if (lastLogin === yesterday) {
        // Continue streak - max 15 days now
        GameState.player.loginStreak = Math.min(GameState.player.loginStreak + 1, 15);
    } else if (lastLogin !== today) {
        // Reset streak if missed a day (but keep if first login)
        if (lastLogin) {
            GameState.player.loginStreak = 1;
            GameState.player.claimedDays = [];
        } else {
            GameState.player.loginStreak = 1;
        }
    }
    
    // Show the calendar popup
    showDailyRewardCalendar();
}

// Show daily reward calendar popup
function showDailyRewardCalendar() {
    const currentDay = GameState.player.loginStreak || 1;
    const claimedDays = GameState.player.claimedDays || [];
    const todayReward = DailyRewardsCalendar[currentDay - 1];
    
    let calendarHTML = '';
    
    // Build calendar grid (5 columns x 3 rows = 15 days)
    for (let i = 0; i < 15; i++) {
        const day = i + 1;
        const reward = DailyRewardsCalendar[i];
        const isClaimed = claimedDays.includes(day);
        const isToday = day === currentDay;
        const isLocked = day > currentDay;
        const isSpecial = reward.special || false;
        
        let statusClass = '';
        if (isClaimed) statusClass = 'claimed';
        else if (isToday) statusClass = 'today';
        else if (isLocked) statusClass = 'locked';
        
        calendarHTML += `
            <div class="calendar-day ${statusClass} ${isSpecial ? 'special' : ''}" style="animation-delay: ${i * 0.05}s;">
                <div class="day-number">Day ${day}</div>
                <div class="day-icon">${isClaimed ? '✅' : reward.icon}</div>
                <div class="day-reward">${reward.name}</div>
            </div>
        `;
    }
    
    $('cardModalContent').innerHTML = `
        <div class="daily-reward-popup animate-slideUp">
            <div class="daily-header">
                <div class="text-4xl mb-2 animate-float">🎁</div>
                <h2 class="text-xl font-bold text-amber-400 title-text">Daily Rewards</h2>
                <div class="streak-badge">
                    🔥 ${currentDay} Day Streak!
                </div>
            </div>
            
            <div class="calendar-grid-15">
                ${calendarHTML}
            </div>
            
            <div class="today-reward-section ${isSpecialDay(currentDay) ? 'special-day' : ''}">
                <div class="today-reward-label">TODAY'S REWARD</div>
                <div class="today-reward-display ${todayReward.reward.type === 'lootbox' ? 'legendary' : ''}">
                    <span class="reward-icon animate-pulse-slow">${todayReward.icon}</span>
                    <div>
                        <div class="reward-name">${todayReward.name}</div>
                        <div class="reward-desc">${getRewardDescription(todayReward.reward)}</div>
                    </div>
                </div>
            </div>
            
            <button class="game-btn-primary w-full py-4 rounded-xl text-lg font-bold mt-4 claim-btn" onclick="claimDailyLoginReward()">
                <span class="claim-text">🎁 CLAIM REWARD!</span>
            </button>
            
            <div class="reward-progress">
                <div class="progress-text">Progress: ${currentDay}/15 days</div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${(currentDay/15)*100}%"></div>
                </div>
                ${currentDay < 15 ? `<div class="next-special">${getNextSpecialReward(currentDay)}</div>` : ''}
            </div>
        </div>
    `;
    
    $('cardModal').classList.remove('hidden');
}

// Check if day is special (lootbox day)
function isSpecialDay(day) {
    return day === 7 || day === 15;
}

// Get reward description
function getRewardDescription(reward) {
    switch(reward.type) {
        case 'gold': return `Add ${reward.amount.toLocaleString()} gold to your account`;
        case 'gems': return `Add ${reward.amount} gems to your account`;
        case 'card': return `Receive a random ${reward.rarity} rarity card`;
        case 'lootbox': return `Open a ${reward.tier} lootbox with amazing rewards!`;
        default: return '';
    }
}

// Get next special reward message
function getNextSpecialReward(currentDay) {
    if (currentDay < 7) {
        return `🎯 Day 7: Silver Lootbox in ${7 - currentDay} days!`;
    } else if (currentDay < 15) {
        return `🎯 Day 15: LEGENDARY Lootbox in ${15 - currentDay} days!`;
    }
    return '';
}

// Claim daily login reward
function claimDailyLoginReward() {
    const currentDay = GameState.player.loginStreak || 1;
    
    // Safety check for max days
    if (currentDay > 15) {
        showDialog('All Rewards Claimed!', 'You have claimed all 15 days of rewards! Come back next cycle.', '🎉');
        return;
    }
    
    const reward = DailyRewardsCalendar[currentDay - 1];
    
    if (!reward) {
        $('cardModal').classList.add('hidden');
        return;
    }
    
    // Mark as claimed
    if (!GameState.player.claimedDays) {
        GameState.player.claimedDays = [];
    }
    GameState.player.claimedDays.push(currentDay);
    GameState.player.lastLoginDate = new Date().toDateString();
    
    // Give reward
    let rewardMessage = '';
    let rewardIcon = '🎁';
    
    switch (reward.reward.type) {
        case 'gold':
            GameState.player.gold += reward.reward.amount;
            rewardMessage = `<div class="text-center">
                <div class="text-4xl mb-2">🪙</div>
                <div class="text-2xl text-amber-400 font-bold">+${formatNumber(reward.reward.amount)}</div>
                <div class="text-gray-400">Gold added to your account!</div>
            </div>`;
            rewardIcon = '🪙';
            break;
            
        case 'gems':
            GameState.player.gems += reward.reward.amount;
            rewardMessage = `<div class="text-center">
                <div class="text-4xl mb-2">💎</div>
                <div class="text-2xl text-blue-400 font-bold">+${reward.reward.amount}</div>
                <div class="text-gray-400">Gems added to your account!</div>
            </div>`;
            rewardIcon = '💎';
            break;
            
        case 'card':
            const card = getRandomCard(reward.reward.rarity);
            addCard(card);
            rewardMessage = `<div class="text-center">
                <div class="text-4xl mb-2">${card.image}</div>
                <div class="text-lg font-bold" style="color: ${getRarityColor(card.rarity)}">${card.name}</div>
                <div class="text-sm text-gray-400">${card.rarity} Card obtained!</div>
            </div>`;
            rewardIcon = '🎴';
            break;
            
        case 'lootbox':
            saveGame();
            $('cardModal').classList.add('hidden');
            openLootbox(reward.reward.tier);
            return; // Lootbox has its own animation
    }
    
    saveGame();
    $('cardModal').classList.add('hidden');
    
    // Show reward animation
    showDialog(`Day ${currentDay} Reward!`, rewardMessage, rewardIcon, () => {
        updateUI();
    });
}

// Open lootbox with animation
function openLootbox(tier) {
    const tierConfig = {
        bronze: { cards: 3, guaranteedRarity: 'R', gems: 20, gold: 2000 },
        silver: { cards: 4, guaranteedRarity: 'SR', gems: 50, gold: 5000 },
        gold: { cards: 5, guaranteedRarity: 'SR', gems: 100, gold: 10000 },
        legendary: { cards: 6, guaranteedRarity: 'SSR', gems: 300, gold: 25000 }
    };
    
    const config = tierConfig[tier];
    const tierNames = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', legendary: 'LEGENDARY' };
    const tierColors = { bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700', legendary: '#a855f7' };
    const tierBg = { 
        bronze: 'linear-gradient(135deg, #92400e, #78350f)', 
        silver: 'linear-gradient(135deg, #374151, #1f2937)', 
        gold: 'linear-gradient(135deg, #b45309, #92400e)',
        legendary: 'linear-gradient(135deg, #581c87, #3b0764)'
    };
    
    // Generate rewards
    const rewards = [];
    
    // Add gold
    GameState.player.gold += config.gold;
    rewards.push({ type: 'gold', amount: config.gold, icon: '🪙' });
    
    // Add gems
    GameState.player.gems += config.gems;
    rewards.push({ type: 'gems', amount: config.gems, icon: '💎' });
    
    // Add cards
    const cards = [];
    for (let i = 0; i < config.cards; i++) {
        let card;
        if (i === 0) {
            // First card is guaranteed rarity
            card = getRandomCard(config.guaranteedRarity);
        } else if (tier === 'legendary' && i === 1) {
            // Legendary box has 2 guaranteed high rarity
            card = getRandomCard(Math.random() < 0.3 ? 'UR' : 'SSR');
        } else {
            card = getRandomCard();
        }
        cards.push(card);
        addCard(card);
    }
    
    saveGame();
    
    // Show lootbox animation
    showScreen('summonScreen');
    
    const isLegendary = tier === 'legendary';
    
    $('summonAnimation').innerHTML = `
        <div class="lootbox-animation" style="text-align: center; padding: 20px;">
            <!-- Background glow -->
            <div style="position: absolute; inset: 0; background: radial-gradient(circle at center, ${tierColors[tier]}33 0%, transparent 60%); pointer-events: none;"></div>
            
            <!-- Title -->
            <div class="animate-slideDown" style="position: relative; margin-bottom: 16px;">
                <div style="color: ${tierColors[tier]}; font-size: 28px; font-weight: 900; text-shadow: 0 0 30px ${tierColors[tier]}; letter-spacing: 2px;" class="${isLegendary ? 'animate-titleGlow' : ''}">
                    ${isLegendary ? '✨ ' : ''}${tierNames[tier]} LOOTBOX${isLegendary ? ' ✨' : '!'}
                </div>
            </div>
            
            <!-- Lootbox icon -->
            <div style="position: relative; margin-bottom: 20px;">
                <div style="font-size: 80px; ${isLegendary ? 'animation: float 2s ease-in-out infinite, glow 2s ease-in-out infinite;' : 'animation: float 2s ease-in-out infinite;'} filter: drop-shadow(0 10px 20px ${tierColors[tier]}66);">
                    ${isLegendary ? '🎁' : '📦'}
                </div>
                ${isLegendary ? `
                    <div style="position: absolute; inset: -20px; pointer-events: none;">
                        ${Array(8).fill().map((_, i) => `<div style="position: absolute; left: 50%; top: 50%; font-size: 16px; animation: sparkle 1.5s ${i * 0.2}s infinite; transform-origin: center;">✨</div>`).join('')}
                    </div>
                ` : ''}
            </div>
            
            <!-- Currency rewards -->
            <div style="display: flex; gap: 12px; justify-content: center; margin-bottom: 20px;" class="animate-slideUp">
                <div style="background: ${tierBg[tier]}; padding: 12px 24px; border-radius: 12px; border: 2px solid ${tierColors[tier]};">
                    <div style="font-size: 28px;">🪙</div>
                    <div style="color: #ffd700; font-weight: bold; font-size: 18px;">+${formatNumber(config.gold)}</div>
                    <div style="color: #888; font-size: 10px;">GOLD</div>
                </div>
                <div style="background: ${tierBg[tier]}; padding: 12px 24px; border-radius: 12px; border: 2px solid ${tierColors[tier]};">
                    <div style="font-size: 28px;">💎</div>
                    <div style="color: #60a5fa; font-weight: bold; font-size: 18px;">+${config.gems}</div>
                    <div style="color: #888; font-size: 10px;">GEMS</div>
                </div>
            </div>
            
            <!-- Cards section -->
            <div style="background: rgba(0,0,0,0.4); border-radius: 12px; padding: 12px; margin-bottom: 20px;" class="animate-fadeIn">
                <div style="color: ${tierColors[tier]}; font-size: 12px; font-weight: bold; margin-bottom: 10px; letter-spacing: 1px;">
                    🎴 ${config.cards} CARDS RECEIVED
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;">
                    ${cards.map((card, i) => `
                        <div style="animation: summonReveal 0.5s ${i * 0.1}s backwards;">
                            ${createCardElement(card, { size: 'small', showStats: true })}
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Continue button -->
            <button class="game-btn-primary px-10 py-4 rounded-xl text-lg font-bold" onclick="closeLootbox()" style="background: ${tierBg[tier]}; border-color: ${tierColors[tier]}; ${isLegendary ? 'animation: pulse 2s infinite;' : ''}">
                ${isLegendary ? '🎉 AMAZING! 🎉' : 'AWESOME!'}
            </button>
        </div>
    `;
}

// Close lootbox
function closeLootbox() {
    showScreen('mainScreen');
    updateUI();
    switchTab('home');
}

// Export functions
window.checkDailyLogin = checkDailyLogin;
window.showDailyRewardCalendar = showDailyRewardCalendar;
window.claimDailyLoginReward = claimDailyLoginReward;
window.openLootbox = openLootbox;
window.closeLootbox = closeLootbox;
