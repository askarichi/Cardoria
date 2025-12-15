/* ============================================
   TUTORIAL SYSTEM
   ============================================ */

let currentTutorialStep = 0;

// Show tutorial screen
function showTutorial() {
    currentTutorialStep = 0;
    showScreen('tutorialScreen');
    renderTutorialStep();
}

// Render current tutorial step
function renderTutorialStep() {
    const step = TutorialSteps[currentTutorialStep];
    
    $('tutorialContent').innerHTML = `
        <h2 class="text-2xl font-bold text-amber-400 mb-4 title-text animate-slideDown">${step.title}</h2>
        <div class="animate-fadeIn">${step.content}</div>
    `;
    
    $('tutorialNextBtn').textContent = step.next;
}

// Go to next tutorial step
function nextTutorialStep() {
    currentTutorialStep++;
    
    if (currentTutorialStep >= TutorialSteps.length) {
        completeTutorial();
    } else {
        renderTutorialStep();
    }
}

// Complete tutorial and give starter cards
function completeTutorial() {
    // Give starter cards
    const starterCards = [
        getRandomCard('R'),
        getRandomCard('R'),
        getRandomCard('N'),
        getRandomCard('N'),
        getRandomCard('N')
    ];
    
    starterCards.forEach(card => addCard(card));
    
    // Mark tutorial as complete
    GameState.player.tutorialComplete = true;
    GameState.player.gold = 100000;
    GameState.player.gems = 5000;
    saveGame();
    
    // Show main screen
    showScreen('mainScreen');
    updateUI();
    switchTab('home');
    
    // Show welcome dialog
    setTimeout(() => {
        showDialog(
            'Welcome Gift!',
            'You received 5 starter cards!<br><br>💎 1000 Gems<br>🪙 1000 Gold',
            '🎁'
        );
    }, 500);
}

// Skip tutorial (for returning players)
function skipTutorial() {
    GameState.player.tutorialComplete = true;
    saveGame();
    showScreen('mainScreen');
    updateUI();
    switchTab('home');
}
