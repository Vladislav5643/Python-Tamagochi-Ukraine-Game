const pet = {
    name: "",
    fullness: 5,
    energy: 5,
    mood: 5,
    days: 1,
    isAlive: true,

    getEmotionClass() {
        if (this.mood > 7) return "happy";
        if (this.mood >= 4) return "neutral";
        return "sad";
    },

    updateState() {
        this.fullness = Math.max(0, Math.min(10, this.fullness));
        this.energy = Math.max(0, Math.min(10, this.energy));
        this.mood = Math.max(0, Math.min(10, this.mood));
        updateUI();
        checkGameOver();
    }
};

let currentHour = 12;
let currentMinute = 0;
let gameTimer, clockTimer, bgTimer;

// --- Системні функції ---

function updateUI() {
    document.getElementById('hunger').value = pet.fullness * 10;
    document.getElementById('mood').value = pet.mood * 10;
    document.getElementById('energy').value = pet.energy * 10;
    document.getElementById('day-counter').innerText = "День: " + pet.days;
    document.getElementById('time-display').innerText = 
        `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    if (pet.isAlive) {
        document.getElementById('pet-emotion').className = "emotion-display " + pet.getEmotionClass();
    }
}

function changeBackground(bgClass, duration) {
    if (bgTimer) clearTimeout(bgTimer);
    document.body.classList.add(bgClass);
    bgTimer = setTimeout(() => {
        document.body.classList.remove(bgClass);
    }, duration);
}

function checkGameOver() {
    if (pet.fullness <= 0 || pet.mood <= 0 || pet.energy <= 0) {
        pet.isAlive = false;
        clearInterval(gameTimer);
        clearInterval(clockTimer);
        
        const petEl = document.getElementById('pet-emotion');
        petEl.innerHTML = pet.fullness <= 0 ? "💀" : "🏃💨";
        petEl.style.fontSize = "80px";
        petEl.style.display = "flex";
        petEl.style.justifyContent = "center";
        petEl.style.alignItems = "center";
        
        document.getElementById('btn-restart').style.display = 'block';
        document.querySelectorAll('.main-actions button').forEach(b => b.disabled = true);
        alert(`Гру закінчено. ${pet.name} на ${pet.days} день покидає нас.`);
    }
}

// --- Дії ---

document.getElementById('btn-start').onclick = () => {
    const name = document.getElementById('name-input').value;
    if (name) {
        pet.name = name;
        document.getElementById('pet-name').innerText = name;
        document.getElementById('start-screen').style.display = 'none';
        startTimers();
    }
};

document.getElementById('btn-feed').onclick = () => {
    pet.fullness += 2; pet.energy -= 1;
    changeBackground('kitchen-bg', 5000);
    pet.updateState();
};

document.getElementById('btn-play').onclick = () => {
    pet.mood += 2; pet.fullness -= 1; pet.energy -= 2;
    changeBackground('street-bg', 5000);
    pet.updateState();
};

document.getElementById('btn-sleep').onclick = () => {
    pet.days++; pet.energy = 10; pet.fullness -= 2;
    currentHour = (currentHour + 8) % 24; // Промотка часу
    changeBackground('bedroom-bg', 5000);
    pet.updateState();
};

// --- Магазин ---

document.getElementById('btn-shop').onclick = () => document.getElementById('shop-screen').style.display = 'flex';
window.closeShop = () => document.getElementById('shop-screen').style.display = 'none';

window.buyItem = (item) => {
    if (item === 'печиво') { pet.fullness += 1; pet.mood += 2; }
    if (item === 'молоко') { pet.fullness += 3; pet.mood -= 1; }
    if (item === 'іграшка') { pet.mood += 5; pet.energy -= 2; }
    pet.updateState();
    closeShop();
};

// --- Збереження ---

document.getElementById('btn-save').onclick = () => {
    localStorage.setItem('tamagotchi_save', JSON.stringify({ pet, currentHour, currentMinute }));
    alert("Прогрес збережено!");
};

document.getElementById('btn-load').onclick = () => {
    const saved = localStorage.getItem('tamagotchi_save');
    if (saved) {
        const data = JSON.parse(saved);
        Object.assign(pet, data.pet);
        currentHour = data.currentHour;
        currentMinute = data.currentMinute;
        document.getElementById('pet-name').innerText = pet.name;
        document.getElementById('start-screen').style.display = 'none';
        if (pet.isAlive) startTimers();
        updateUI();
    }
};

document.getElementById('btn-restart').onclick = () => window.location.reload();

// --- Цикли гри ---

function startTimers() {
    if (gameTimer) clearInterval(gameTimer);
    gameTimer = setInterval(() => {
        pet.fullness -= 1;
        pet.updateState();
    }, 5000);

    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(() => {
        currentMinute += 10;
        if (currentMinute >= 60) { currentMinute = 0; currentHour++; }
        if (currentHour >= 24) { currentHour = 0; pet.days++; }
        
        // День: 06:00 - 19:00
        const isDay = currentHour >= 6 && currentHour < 19;
        document.body.className = isDay ? "day-mode" : "night-mode";
        updateUI();
    }, 2000);
}

updateUI();