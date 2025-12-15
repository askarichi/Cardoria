/* ============================================
   GAME STATE MANAGEMENT
   ============================================ */

// Main Game State Object
const GameState = {
    player: {
        name: 'Hero',
        level: 1,
        exp: 0,
        expToNext: 100,
        energy: 10,
        maxEnergy: 10, // Starts at 10, +5 every 10 levels, max 50
        gold: 100000,
        gems: 5000,
        realm: null, // 'demon', 'god', or 'man'
        language: 'en', // 'en' or 'ru'
        attackDeck: [], // UIDs of cards in attack deck (max 5)
        defenseDeck: [], // UIDs of cards in defense deck (max 5)
        storyProgress: 0,
        realmSelected: false,
        tutorialComplete: false,
        guildId: null,
        guildRole: null, // 'owner', 'general', or 'member'
        battleWins: 0,
        battleLosses: 0,
        lastDailyReward: null,
        lastFreeSummon: null,
        lastLoginDate: null,
        loginStreak: 0,
        claimedDays: [],
        clanInvitations: [], // Array of pending clan invitations
        clanApplications: [] // Array of pending applications to your clan
    },
    cards: [],
    guild: null,
    currentTab: 'home',
    battleState: null,
    enhanceState: {
        baseCard: null,
        materials: []
    },
    evolveState: {
        card1: null,
        card2: null
    },
    deckBuildState: {
        currentDeck: 'attack', // 'attack' or 'defense'
        selectedCards: []
    }
};

// Save game to localStorage
function saveGame() {
    const saveData = {
        player: GameState.player,
        cards: GameState.cards,
        guild: GameState.guild,
        savedAt: Date.now()
    };
    localStorage.setItem('robGameSave', JSON.stringify(saveData));
}

// Load game from localStorage
function loadGame() {
    const saveData = localStorage.getItem('robGameSave');
    if (saveData) {
        try {
            const data = JSON.parse(saveData);
            Object.assign(GameState.player, data.player);
            GameState.cards = data.cards || [];
            GameState.guild = data.guild || null;
            return true;
        } catch (e) {
            console.error('Failed to load save:', e);
            return false;
        }
    }
    return false;
}

// Reset game data
function resetGame() {
    var lang = 'en';
    try {
        lang = GameState.player.language || 'en';
    } catch(e) {}
    
    var confirmMsg = lang === 'ru' 
        ? 'Вы уверены, что хотите сбросить игру? Весь прогресс будет потерян!'
        : 'Are you sure you want to reset? All progress will be lost!';
    
    if (confirm(confirmMsg)) {
        // Clear localStorage
        localStorage.removeItem('robGameSave');
        localStorage.clear();
        
        // Reset GameState directly
        GameState.player = {
            name: 'Hero',
            level: 1,
            exp: 0,
            expToNext: 100,
            stamina: 100,
            maxStamina: 100,
            gold: 100000,
            gems: 5000,
            realm: null,
            language: lang,
            attackDeck: [],
            defenseDeck: [],
            storyProgress: 0,
            realmSelected: false,
            tutorialComplete: false,
            guildId: null,
            battleWins: 0,
            battleLosses: 0,
            lastDailyReward: null,
            lastFreeSummon: null
        };
        GameState.cards = [];
        GameState.guild = null;
        
        // Reload page
        location.reload();
    }
}

// Add gold
function addGold(amount) {
    GameState.player.gold += amount;
    updateUI();
    saveGame();
}

// Spend gold
function spendGold(amount) {
    if (GameState.player.gold >= amount) {
        GameState.player.gold -= amount;
        updateUI();
        saveGame();
        return true;
    }
    return false;
}

// Add gems
function addGems(amount) {
    GameState.player.gems += amount;
    updateUI();
    saveGame();
}

// Spend gems
function spendGems(amount) {
    if (GameState.player.gems >= amount) {
        GameState.player.gems -= amount;
        updateUI();
        saveGame();
        return true;
    }
    return false;
}

// Calculate max energy based on level (starts 10, +5 every 10 levels, max 50)
function calculateMaxEnergy(level) {
    const bonusEnergy = Math.floor(level / 10) * 5;
    return Math.min(50, 10 + bonusEnergy);
}

// Add experience
function addExp(amount) {
    GameState.player.exp += amount;
    
    // Check for level up
    while (GameState.player.exp >= GameState.player.expToNext) {
        GameState.player.exp -= GameState.player.expToNext;
        GameState.player.level++;
        GameState.player.expToNext = Math.floor(GameState.player.expToNext * 1.5);
        
        // Update max energy based on new level
        const newMaxEnergy = calculateMaxEnergy(GameState.player.level);
        if (newMaxEnergy > GameState.player.maxEnergy) {
            GameState.player.maxEnergy = newMaxEnergy;
            GameState.player.energy = GameState.player.maxEnergy; // Refill on level up
        }
        
        showDialog('Level Up!', `You are now level ${GameState.player.level}!<br>Max energy: ${GameState.player.maxEnergy}`, '⬆️');
    }
    
    updateUI();
    saveGame();
}

// Use energy
function useStamina(amount) {
    if (GameState.player.energy >= amount) {
        GameState.player.energy -= amount;
        updateUI();
        saveGame();
        return true;
    }
    return false;
}

// Alias for backwards compatibility
function useEnergy(amount) {
    return useStamina(amount);
}

// Recover energy (called periodically)
function recoverStamina() {
    if (GameState.player.energy < GameState.player.maxEnergy) {
        GameState.player.energy = Math.min(
            GameState.player.maxEnergy,
            GameState.player.energy + 1
        );
        updateUI();
        saveGame();
    }
}

// Calculate total ATK power from attack deck
function calculateTotalAtk() {
    const attackDeck = GameState.player.attackDeck
        .map(uid => getCardByUid(uid))
        .filter(c => c);
    
    if (attackDeck.length === 0) return 0;
    
    let total = 0;
    attackDeck.forEach(card => {
        const stats = calculateCardStats(card);
        total += stats.atk;
    });
    
    // Apply realm bonus
    const realmBonus = RealmBonuses[GameState.player.realm] || { atk: 1 };
    return Math.floor(total * realmBonus.atk);
}

// Calculate total DEF power from defense deck
function calculateTotalDef() {
    const defenseDeck = GameState.player.defenseDeck
        .map(uid => getCardByUid(uid))
        .filter(c => c);
    
    if (defenseDeck.length === 0) return 0;
    
    let total = 0;
    defenseDeck.forEach(card => {
        const stats = calculateCardStats(card);
        total += stats.def;
    });
    
    // Apply realm bonus
    const realmBonus = RealmBonuses[GameState.player.realm] || { def: 1 };
    return Math.floor(total * realmBonus.def);
}

// Add card to collection
function addCard(card) {
    GameState.cards.push(card);
    saveGame();
}

// Remove card from collection
function removeCard(cardUid) {
    const index = GameState.cards.findIndex(c => c.uid === cardUid);
    if (index >= 0) {
        GameState.cards.splice(index, 1);
        saveGame();
        return true;
    }
    return false;
}

// Get card by UID
function getCardByUid(uid) {
    return GameState.cards.find(c => c.uid == uid);
}

// Calculate total player power
function calculateTotalPower() {
    return GameState.cards.reduce((sum, card) => {
        const stats = calculateCardStats(card);
        return sum + stats.atk + stats.def;
    }, 0);
}
