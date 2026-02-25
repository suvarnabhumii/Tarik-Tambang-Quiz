// Game state variables
let ropePosition = 50;
let redWins = 0;
let blueWins = 0;
let currentRound = 1;
let gameActive = true;
let pullCooldown = false;
let leftBoostActive = 0;
let rightBoostActive = 0;
let quizActive = false;

// Sound effects using Web Audio API
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let backgroundMusic = null;
let isMusicPlaying = false;

function playSound(frequency, duration, type = 'sine', volume = 0.3) {
    if (!audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// Background Music
function startBackgroundMusic() {
    if (!audioContext || isMusicPlaying) return;
    
    isMusicPlaying = true;
    
    // Melodi background musik yang catchy
    const melody = [
        { note: 523.25, duration: 0.3 }, // C5
        { note: 587.33, duration: 0.3 }, // D5
        { note: 659.25, duration: 0.3 }, // E5
        { note: 587.33, duration: 0.3 }, // D5
        { note: 523.25, duration: 0.4 }, // C5
        { note: 392.00, duration: 0.4 }, // G4
        { note: 440.00, duration: 0.4 }, // A4
        { note: 493.88, duration: 0.6 }  // B4
    ];
    
    function playMelody() {
        if (!isMusicPlaying) return;
        
        let time = 0;
        melody.forEach(({ note, duration }) => {
            setTimeout(() => {
                if (isMusicPlaying) {
                    playSound(note, duration * 0.8, 'sine', 0.08);
                }
            }, time * 1000);
            time += duration;
        });
        
        // Loop musik
        setTimeout(() => {
            if (isMusicPlaying) playMelody();
        }, time * 1000);
    }
    
    playMelody();
}

function stopBackgroundMusic() {
    isMusicPlaying = false;
}

// Sound effects
const sounds = {
    pullLeft: () => {
        // Suara untuk tombol A (Tim Merah) - lebih dalam
        playSound(150, 0.15, 'square', 0.4);
        setTimeout(() => playSound(180, 0.1, 'square', 0.3), 50);
    },
    pullRight: () => {
        // Suara untuk tombol L (Tim Biru) - lebih tinggi
        playSound(250, 0.15, 'square', 0.4);
        setTimeout(() => playSound(280, 0.1, 'square', 0.3), 50);
    },
    boost: () => {
        playSound(440, 0.15, 'sine', 0.4);
        setTimeout(() => playSound(554, 0.15, 'sine', 0.4), 80);
        setTimeout(() => playSound(659, 0.2, 'sine', 0.5), 160);
    },
    win: () => {
        [264, 297, 330, 352, 396, 440, 495, 523].forEach((freq, i) => {
            setTimeout(() => playSound(freq, 0.25, 'sine', 0.4), i * 80);
        });
    },
    quiz: () => {
        playSound(880, 0.2, 'triangle', 0.3);
        setTimeout(() => playSound(1046, 0.2, 'triangle', 0.3), 150);
    },
    correct: () => {
        playSound(523, 0.15, 'sine', 0.4);
        setTimeout(() => playSound(659, 0.15, 'sine', 0.4), 100);
        setTimeout(() => playSound(784, 0.3, 'sine', 0.5), 200);
    },
    wrong: () => {
        playSound(200, 0.3, 'sawtooth', 0.4);
        setTimeout(() => playSound(150, 0.4, 'sawtooth', 0.4), 150);
    }
};

// Quiz questions database
const quizQuestions = [
    {
        question: "Berapa hasil dari 15 + 27?",
        options: ["41", "42", "43", "40"],
        correct: 1
    },
    {
        question: "Ibu kota Indonesia adalah?",
        options: ["Jakarta", "Surabaya", "Bandung", "Medan"],
        correct: 0
    },
    {
        question: "Planet terbesar di tata surya adalah?",
        options: ["Saturnus", "Neptunus", "Jupiter", "Uranus"],
        correct: 2
    },
    {
        question: "Siapa penemu lampu pijar?",
        options: ["Albert Einstein", "Thomas Edison", "Isaac Newton", "Leonardo da Vinci"],
        correct: 1
    },
    {
        question: "Berapa jumlah provinsi di Indonesia?",
        options: ["30", "34", "36", "38"],
        correct: 3
    },
    {
        question: "Warna primer adalah?",
        options: ["Merah, Biru, Kuning", "Hijau, Ungu, Orange", "Hitam, Putih, Abu", "Pink, Coklat, Emas"],
        correct: 0
    },
    {
        question: "1 kilometer sama dengan berapa meter?",
        options: ["100", "1000", "10000", "500"],
        correct: 1
    },
    {
        question: "Hewan terbesar di dunia adalah?",
        options: ["Hiu", "Gajah", "Jerapah", "Paus Biru"],
        correct: 3
    },
    {
        question: "Berapa jumlah pemain dalam satu tim sepak bola?",
        options: ["10", "11", "12", "9"],
        correct: 1
    },
    {
        question: "Negara manakah yang berbentuk kepulauan terbesar di dunia?",
        options: ["Filipina", "Jepang", "Indonesia", "Inggris"],
        correct: 2
    },
    {
        question: "Berapa hari dalam satu tahun kabisat?",
        options: ["364", "365", "366", "367"],
        correct: 2
    },
    {
        question: "Siapa presiden pertama Indonesia?",
        options: ["Soeharto", "Soekarno", "BJ Habibie", "Megawati"],
        correct: 1
    }
];

// DOM elements
const rope = document.getElementById('rope');
const progressBar = document.getElementById('progressBar');
const gameField = document.getElementById('gameField');
const teamLeft = document.getElementById('teamLeft');
const teamRight = document.getElementById('teamRight');
const gameOver = document.getElementById('gameOver');
const winnerText = document.getElementById('winnerText');
const finalMessage = document.getElementById('finalMessage');
const roundInfo = document.getElementById('roundInfo');
const redWinsEl = document.getElementById('redWins');
const blueWinsEl = document.getElementById('blueWins');
const leftBoost = document.getElementById('leftBoost');
const rightBoost = document.getElementById('rightBoost');
const quizModal = document.getElementById('quizModal');
const quizQuestion = document.getElementById('quizQuestion');
const quizOptions = document.getElementById('quizOptions');
const quizTimer = document.getElementById('quizTimer');

function updateRopePosition() {
    progressBar.style.width = ropePosition + '%';
    const ropeContainer = rope.parentElement;
    ropeContainer.style.transform = `translateY(-50%) translateX(${(ropePosition - 50) * 2}px)`;
    
    // Check for potential quiz trigger (when rope reaches 25% or 75%)
    if ((ropePosition <= 25 || ropePosition >= 75) && !quizActive && gameActive && Math.random() < 0.3) {
        triggerQuiz(ropePosition <= 25 ? 'red' : 'blue');
    }
    
    // Check win condition
    if (ropePosition <= 0) {
        endRound('red');
    } else if (ropePosition >= 100) {
        endRound('blue');
    }
}

function pullRope(direction) {
    if (!gameActive || pullCooldown || quizActive) return;
    
    pullCooldown = true;
    setTimeout(() => pullCooldown = false, 100);
    
    let pullStrength = 2;
    
    if (direction === 'left') {
        if (leftBoostActive > 0) {
            pullStrength = 5;
            leftBoostActive--;
            if (leftBoostActive === 0) {
                leftBoost.style.display = 'none';
            }
        }
        ropePosition = Math.max(0, ropePosition - pullStrength);
        teamLeft.classList.add('pulling');
        setTimeout(() => teamLeft.classList.remove('pulling'), 200);
        sounds.pullLeft(); // Suara khusus untuk Tim Merah
    } else if (direction === 'right') {
        if (rightBoostActive > 0) {
            pullStrength = 5;
            rightBoostActive--;
            if (rightBoostActive === 0) {
                rightBoost.style.display = 'none';
            }
        }
        ropePosition = Math.min(100, ropePosition + pullStrength);
        teamRight.classList.add('pulling');
        setTimeout(() => teamRight.classList.remove('pulling'), 200);
        sounds.pullRight(); // Suara khusus untuk Tim Biru
    }
    
    updateRopePosition();
}

function triggerQuiz(team) {
    if (quizActive) return;
    
    quizActive = true;
    gameActive = false;
    sounds.quiz();
    
    const randomQuestion = quizQuestions[Math.floor(Math.random() * quizQuestions.length)];
    quizQuestion.innerHTML = `<strong>Quiz untuk ${team === 'red' ? '🔴 Tim Merah' : '🔵 Tim Biru'}:</strong><br><br>${randomQuestion.question}`;
    
    quizOptions.innerHTML = '';
    randomQuestion.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.textContent = option;
        button.onclick = () => answerQuiz(index, randomQuestion.correct, team);
        quizOptions.appendChild(button);
    });
    
    quizModal.style.display = 'flex';
    
    // Quiz timer
    let timeLeft = 10;
    quizTimer.textContent = timeLeft;
    const timer = setInterval(() => {
        timeLeft--;
        quizTimer.textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timer);
            answerQuiz(-1, randomQuestion.correct, team); // -1 means timeout
        }
    }, 1000);
    
    // Store timer reference to clear it if answered early
    quizModal.timerRef = timer;
}

function answerQuiz(selectedIndex, correctIndex, team) {
    if (quizModal.timerRef) {
        clearInterval(quizModal.timerRef);
    }
    
    const options = quizOptions.children;
    
    // Show correct/wrong answers
    for (let i = 0; i < options.length; i++) {
        if (i === correctIndex) {
            options[i].classList.add('correct');
        } else if (i === selectedIndex && i !== correctIndex) {
            options[i].classList.add('wrong');
        }
        options[i].disabled = true;
        options[i].style.cursor = 'not-allowed';
    }
    
    setTimeout(() => {
        quizModal.style.display = 'none';
        quizActive = false;
        gameActive = true;
        
        // Give boost if answer is correct
        if (selectedIndex === correctIndex) {
            sounds.correct();
            giveBoost(team);
        } else {
            sounds.wrong();
        }
    }, 2000);
}

function giveBoost(team) {
    if (team === 'red') {
        leftBoostActive = 5;
        leftBoost.style.display = 'block';
        teamLeft.querySelector('.player').classList.add('boosted');
        setTimeout(() => teamLeft.querySelector('.player').classList.remove('boosted'), 1000);
    } else {
        rightBoostActive = 5;
        rightBoost.style.display = 'block';
        teamRight.querySelector('.player').classList.add('boosted');
        setTimeout(() => teamRight.querySelector('.player').classList.remove('boosted'), 1000);
    }
    sounds.boost();
}

function endRound(winner) {
    gameActive = false;
    sounds.win();
    
    if (winner === 'red') {
        redWins++;
        redWinsEl.children[redWins - 1].classList.add('filled');
    } else {
        blueWins++;
        blueWinsEl.children[blueWins - 1].classList.add('filled');
    }
    
    // Check if game is over (best of 3)
    if (redWins >= 2 || blueWins >= 2) {
        setTimeout(() => {
            winnerText.textContent = `${winner === 'red' ? '🔴 TIM MERAH' : '🔵 TIM BIRU'} MENANG!`;
            finalMessage.textContent = `Selamat! ${winner === 'red' ? 'Tim Merah' : 'Tim Biru'} berhasil memenangkan pertandingan Best of 3!`;
            gameOver.style.display = 'flex';
        }, 1000);
    } else {
        // Start next round
        setTimeout(() => {
            currentRound++;
            roundInfo.innerHTML = `<span class="round-badge">Ronde ${currentRound}</span> <span class="round-text">${winner === 'red' ? '🔴 Tim Merah' : '🔵 Tim Biru'} menang ronde sebelumnya!</span>`;
            resetRound();
        }, 2000);
    }
}

function resetRound() {
    ropePosition = 50;
    gameActive = true;
    leftBoostActive = 0;
    rightBoostActive = 0;
    leftBoost.style.display = 'none';
    rightBoost.style.display = 'none';
    updateRopePosition();
}

function restartGame() {
    ropePosition = 50;
    redWins = 0;
    blueWins = 0;
    currentRound = 1;
    gameActive = true;
    leftBoostActive = 0;
    rightBoostActive = 0;
    quizActive = false;
    
    // Reset UI
    gameOver.style.display = 'none';
    quizModal.style.display = 'none';
    leftBoost.style.display = 'none';
    rightBoost.style.display = 'none';
    roundInfo.innerHTML = '<span class="round-badge">Ronde 1</span> <span class="round-text">Siap untuk bertarung!</span>';
    
    // Reset win indicators
    redWinsEl.querySelectorAll('.win-dot').forEach(dot => dot.classList.remove('filled'));
    blueWinsEl.querySelectorAll('.win-dot').forEach(dot => dot.classList.remove('filled'));
    
    updateRopePosition();
}

// Toggle Music Function
function toggleMusic() {
    const musicIcon = document.getElementById('musicIcon');
    const musicText = document.getElementById('musicText');
    
    if (isMusicPlaying) {
        stopBackgroundMusic();
        musicIcon.textContent = '🔇';
        musicText.textContent = 'Musik: OFF';
    } else {
        startBackgroundMusic();
        musicIcon.textContent = '🔊';
        musicText.textContent = 'Musik: ON';
    }
}

// Event listeners
document.addEventListener('keydown', function(event) {
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    // Start background music on first interaction
    if (!isMusicPlaying) {
        startBackgroundMusic();
    }
    
    const key = event.key.toLowerCase();
    
    if (key === 'a') {
        pullRope('left');
    } else if (key === 'l') {
        pullRope('right');
    }
});

// Initialize game
updateRopePosition();

// Natural drift effect
setInterval(() => {
    if (gameActive && !quizActive && Math.random() < 0.05) {
        const drift = (Math.random() - 0.5) * 0.5;
        ropePosition = Math.max(0, Math.min(100, ropePosition + drift));
        updateRopePosition();
    }
}, 500);