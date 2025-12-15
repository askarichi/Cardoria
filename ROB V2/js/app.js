/* ============================================
   MAIN APPLICATION
   ============================================ */

// Initialize the application
function initApp() {
    // Check if this is a reset reload
    if (window.location.search.includes('reset=')) {
        // Clear the URL parameter
        window.history.replaceState({}, document.title, window.location.pathname);
        // Don't load saved game - start fresh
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
            language: 'en',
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
    } else {
        // Load saved game to get language preference
        loadGame();
    }
    
    // Create background particles
    createParticles();
    
    // Start loading animation
    let loadProgress = 0;
    const loadingInterval = setInterval(() => {
        loadProgress += Math.random() * 15;
        
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(loadingInterval);
            
            setTimeout(() => {
                showScreen('titleScreen');
                updateLanguageButtons();
                updateTitleScreenText();
            }, 500);
        }
        
        $('loadingBar').style.width = loadProgress + '%';
        
        const loadingMessages = [
            'Initializing...',
            'Loading cards...',
            'Summoning dragons...',
            'Preparing battle...',
            'Almost ready...'
        ];
        
        $('loadingText').textContent = loadingMessages[Math.min(
            Math.floor(loadProgress / 25),
            loadingMessages.length - 1
        )];
    }, 200);
    
    // Setup event listeners
    setupEventListeners();
    
    // Start stamina recovery timer
    setInterval(recoverStamina, 60000); // Recover 1 stamina per minute
}

// Set language
function setLanguage(lang) {
    GameState.player.language = lang;
    saveGame();
    updateLanguageButtons();
    updateTitleScreenText();
}

// Update language button active states
function updateLanguageButtons() {
    const lang = GameState.player.language || 'en';
    const enBtn = $('langEnBtn');
    const ruBtn = $('langRuBtn');
    
    if (enBtn && ruBtn) {
        enBtn.classList.toggle('active', lang === 'en');
        ruBtn.classList.toggle('active', lang === 'ru');
    }
}

// Update title screen text based on language
function updateTitleScreenText() {
    const lang = GameState.player.language || 'en';
    const subtitle = $('titleSubtitle');
    const startBtn = $('startBtn');
    
    if (subtitle) {
        subtitle.textContent = lang === 'ru' 
            ? 'Битва за превосходство начинается...' 
            : 'The battle for supremacy begins...';
    }
    
    if (startBtn) {
        startBtn.textContent = lang === 'ru' ? 'НАЖМИ ЧТОБЫ НАЧАТЬ' : 'TAP TO START';
    }
}

// Select realm
function selectRealm(realm) {
    GameState.player.realm = realm;
    GameState.player.realmSelected = true;
    saveGame();
    
    const realmNames = { demon: 'Demons', god: 'Gods', man: 'Humans' };
    const realmEmoji = { demon: '😈', god: '👼', man: '🛡️' };
    
    showDialog(
        `${realmEmoji[realm]} ${realmNames[realm]}!`,
        `You have joined the ${realmNames[realm]} realm!<br><br>${RealmBonuses[realm].desc}<br><br>💡 Build your deck with ${realmNames[realm]} cards for +20% synergy bonus!`,
        realmEmoji[realm],
        () => {
            showTutorial();
        }
    );
}

// Setup all event listeners
function setupEventListeners() {
    // Start button
    $('startBtn').addEventListener('click', () => {
        const hasExistingSave = loadGame();
        
        if (hasExistingSave && GameState.player.tutorialComplete) {
            showScreen('mainScreen');
            updateUI();
            switchTab('home');
            
            // Check for daily login reward after a short delay
            setTimeout(() => {
                checkDailyLogin();
            }, 500);
        } else if (hasExistingSave && GameState.player.realmSelected) {
            showTutorial();
        } else {
            showScreen('realmScreen');
        }
    });
    
    // Tutorial next button
    $('tutorialNextBtn').addEventListener('click', nextTutorialStep);
    
    // Close card modal
    $('closeCardModal').addEventListener('click', () => {
        $('cardModal').classList.add('hidden');
    });
    
    // Navigation buttons
    $$('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });
    
    // Close modal on backdrop click
    $('cardModal').addEventListener('click', (e) => {
        if (e.target === $('cardModal')) {
            $('cardModal').classList.add('hidden');
        }
    });
    
    // Prevent pull-to-refresh on mobile
    document.body.addEventListener('touchmove', (e) => {
        if (e.target.closest('.overflow-y-auto, .overflow-x-auto')) {
            return;
        }
        e.preventDefault();
    }, { passive: false });
    
    // Handle visibility change (pause/resume)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            // Refresh UI when app becomes visible
            updateUI();
        }
    });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

// Export functions for global access (needed for onclick handlers)
window.setLanguage = setLanguage;
window.selectRealm = selectRealm;
window.switchTab = switchTab;
window.renderSummon = renderSummon;
window.renderBattleMenu = renderBattleMenu;
window.renderEvolve = renderEvolve;
window.showCardDetail = showCardDetail;
window.goToEvolveWithCard = goToEvolveWithCard;
window.goToEnhanceWithCard = goToEnhanceWithCard;
window.claimDailyReward = claimDailyReward;
window.showPlayerStats = showPlayerStats;
window.showSettings = showSettings;
window.resetGame = resetGame;
window.changeLanguage = changeLanguage;
window.doSummon = doSummon;
window.doFreeSummon = doFreeSummon;
window.closeSummon = closeSummon;
window.closeSummonAndStay = closeSummonAndStay;
window.doSummonFromResult = doSummonFromResult;
window.startQuest = startQuest;
window.startPvPBattle = startPvPBattle;
window.startBossBattle = startBossBattle;
window.doBattleAction = doBattleAction;
window.fleeBattle = fleeBattle;
window.selectEnhanceCard = selectEnhanceCard;
window.selectEnhanceBase = selectEnhanceBase;
window.addEnhanceMaterial = addEnhanceMaterial;
window.removeMaterial = removeMaterial;
window.clearEnhanceBase = clearEnhanceBase;
window.clearEnhanceMaterials = clearEnhanceMaterials;
window.doEnhance = doEnhance;
window.closeEnhanceAnimation = closeEnhanceAnimation;
window.setEnhanceFilter = setEnhanceFilter;
window.selectEvolveCard = selectEvolveCard;
window.clearEvolveCard = clearEvolveCard;
window.doEvolve = doEvolve;
window.closeEvolveAnimation = closeEvolveAnimation;
window.showCreateGuild = showCreateGuild;
window.createGuild = createGuild;
window.joinGuild = joinGuild;
window.confirmLeaveGuild = confirmLeaveGuild;
window.leaveGuild = leaveGuild;
window.startGuildBattle = startGuildBattle;
window.showGuildMembers = showGuildMembers;
window.donateToGuild = donateToGuild;
window.donateGemsToGuild = donateGemsToGuild;
window.processDonation = processDonation;
window.renderDeckBuilder = renderDeckBuilder;
window.switchDeckType = switchDeckType;
window.addToDeck = addToDeck;
window.removeFromDeck = removeFromDeck;
window.autoFillDeck = autoFillDeck;
window.clearCurrentDeck = clearCurrentDeck;
window.showEventDetails = showEventDetails;
window.startEventBattle = startEventBattle;
window.startBattleFromIntro = startBattleFromIntro;
window.startAutoBattleFromIntro = startAutoBattleFromIntro;
window.toggleAutoBattle = toggleAutoBattle;
window.openChat = openChat;
window.closeChat = closeChat;
window.switchChatTab = switchChatTab;
window.showPlayerProfile = showPlayerProfile;
window.startChatWithPlayer = startChatWithPlayer;
window.sendMessage = sendMessage;
window.challengePlayer = challengePlayer;
window.selectConversation = selectConversation;
window.showRankingsPage = showRankingsPage;
window.invitePlayerFromProfile = invitePlayerFromProfile;
window.promoteMember = promoteMember;
window.demoteMember = demoteMember;
window.showInvitePlayer = showInvitePlayer;
window.sendClanInvite = sendClanInvite;
window.acceptClanInvite = acceptClanInvite;
window.declineClanInvite = declineClanInvite;
window.applyToClan = applyToClan;
window.sendClanApplication = sendClanApplication;
window.showClanApplications = showClanApplications;
window.acceptApplication = acceptApplication;
window.declineApplication = declineApplication;
window.acceptClanInvitation = acceptClanInvitation;
window.declineClanInvitation = declineClanInvitation;
window.checkDailyLogin = checkDailyLogin;
window.showDailyRewardCalendar = showDailyRewardCalendar;
window.claimDailyLoginReward = claimDailyLoginReward;
window.closeLootbox = closeLootbox;
