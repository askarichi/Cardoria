/* ============================================
   UTILITY FUNCTIONS
   ============================================ */

// DOM Helpers
const $ = (id) => document.getElementById(id);
const $$ = (selector) => document.querySelectorAll(selector);

// Show a specific screen
function showScreen(screenId) {
    $$('.screen').forEach(screen => screen.classList.add('hidden'));
    $(screenId).classList.remove('hidden');
}

// Show dialog/notification
function showDialog(title, message, icon = '✨', callback = null) {
    $('dialogTitle').textContent = title;
    $('dialogMessage').innerHTML = message;
    $('dialogIcon').textContent = icon;
    $('dialogOverlay').classList.remove('hidden');
    
    $('dialogBtn').onclick = () => {
        $('dialogOverlay').classList.add('hidden');
        if (callback) callback();
    };
}

// Create background particles
function createParticles() {
    const container = $('particles');
    container.innerHTML = '';
    
    const colors = ['#ffd700', '#ff6b00', '#a855f7'];
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 2}s;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
        `;
        container.appendChild(particle);
    }
}

// Format large numbers
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Get rarity color
function getRarityColor(rarity) {
    const colors = {
        'N': '#888888',
        'R': '#4a9eff',
        'SR': '#a855f7',
        'SSR': '#ffd700',
        'UR': '#ff4500'
    };
    return colors[rarity] || '#888888';
}

// Get stars count based on rarity
function getStarsForRarity(rarity) {
    const stars = {
        'N': 1,
        'R': 2,
        'SR': 3,
        'SSR': 4,
        'UR': 5
    };
    return stars[rarity] || 1;
}

// Generate star display HTML
function generateStarsHTML(rarity, size = 'normal') {
    const starCount = getStarsForRarity(rarity);
    const maxStars = 5;
    const starSize = size === 'small' ? '6px' : size === 'large' ? '12px' : '8px';
    
    let html = '<div class="stars-container">';
    for (let i = 0; i < maxStars; i++) {
        if (i < starCount) {
            html += `<span class="star filled" style="font-size: ${starSize}">★</span>`;
        } else {
            html += `<span class="star empty" style="font-size: ${starSize}">★</span>`;
        }
    }
    html += '</div>';
    return html;
}

// Generate evolution circles HTML
function generateEvoCirclesHTML(evolved = 0, maxEvo = 4, size = 'normal') {
    const circleSize = size === 'large' ? 'large' : '';
    let html = '<div class="evolution-circles">';
    
    // First circle is always filled (base card)
    html += `<div class="evo-circle ${circleSize} filled"></div>`;
    
    // Remaining circles based on evolution count
    for (let i = 0; i < maxEvo; i++) {
        if (i < evolved) {
            html += `<div class="evo-circle ${circleSize} filled"></div>`;
        } else {
            html += `<div class="evo-circle ${circleSize}"></div>`;
        }
    }
    
    html += '</div>';
    return html;
}

// Random integer
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Delay helper
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Vibrate device (if supported)
function vibrate(pattern = 50) {
    if (navigator.vibrate) {
        navigator.vibrate(pattern);
    }
}

// Play sound (placeholder for future implementation)
function playSound(soundName) {
    // Sound implementation placeholder
    console.log(`Playing sound: ${soundName}`);
}
