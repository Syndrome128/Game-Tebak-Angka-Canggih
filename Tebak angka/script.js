// === Firebase Config ===
// Ganti dengan config Firebase projectmu
const firebaseConfig = {
    apiKey: "API_KEY",
    authDomain: "PROJECT_ID.firebaseapp.com",
    databaseURL: "https://PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "PROJECT_ID",
    storageBucket: "PROJECT_ID.appspot.com",
    messagingSenderId: "SENDER_ID",
    appId: "APP_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let randomNumber = 0;
let attemptsCount = 0;
let timer = 0;
let timerInterval = null;
let currentScore = 0;

const guessInput = document.getElementById('guessInput');
const resultEl = document.getElementById('result');
const attemptsEl = document.getElementById('attempts');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const gameArea = document.querySelector('.game-area');
const maxNumberEl = document.getElementById('maxNumber');
const confettiContainer = document.getElementById('confetti');
const correctSound = document.getElementById('correctSound');
const wrongSound = document.getElementById('wrongSound');
const leaderboardEl = document.getElementById('leaderboard');

// Skor dummy awal supaya leaderboard terlihat
let dummyScores = [
    {name: "Alice", score: 500},
    {name: "Bob", score: 400},
    {name: "Charlie", score: 300}
];

// Tampilkan leaderboard
function renderLeaderboard(data){
    leaderboardEl.innerHTML = '';
    data.forEach((s, i)=>{
        const li = document.createElement('li');
        li.textContent = `${s.name} - ${s.score}`;
        leaderboardEl.appendChild(li);
    });
}

function startGame() {
    const maxNumber = Number(document.getElementById('levelSelect').value);
    randomNumber = Math.floor(Math.random() * maxNumber) + 1;
    attemptsCount = 0;
    timer = 0;
    currentScore = 0;

    gameArea.style.display = 'block';
    maxNumberEl.textContent = maxNumber;
    resultEl.textContent = '';
    attemptsEl.textContent = '';
    timerEl.textContent = 'Waktu: 0 detik';
    scoreEl.textContent = 'Skor: 0';
    guessInput.value = '';
    guessInput.focus();

    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timer++;
        timerEl.textContent = `Waktu: ${timer} detik`;
    }, 1000);

    loadLeaderboard();
}

function checkGuess() {
    const guess = Number(guessInput.value);
    attemptsCount++;
    let resultText = "";

    if (guess === randomNumber) {
        const maxNumber = Number(maxNumberEl.textContent);
        currentScore = Math.max(0, Math.floor(1000 * (maxNumber / randomNumber) / (attemptsCount + timer/5)));
        resultText = `🎉 Selamat! Kamu menebak angka ${randomNumber}. Skor: ${Math.floor(currentScore)}`;
        resultEl.style.color = 'green';
        scoreEl.textContent = `Skor: ${Math.floor(currentScore)}`;
        correctSound.play();
        clearInterval(timerInterval);
        animateConfetti();
        saveScore(currentScore);
    } else if (guess < randomNumber) {
        resultText = "⬆️ Terlalu kecil!";
        resultEl.style.color = 'red';
        wrongSound.play();
    } else if (guess > randomNumber) {
        resultText = "⬇️ Terlalu besar!";
        resultEl.style.color = 'red';
        wrongSound.play();
    }

    resultEl.textContent = resultText;
    attemptsEl.textContent = `Jumlah tebakan: ${attemptsCount}`;
}

function restartGame() {
    clearInterval(timerInterval);
    gameArea.style.display = 'none';
    confettiContainer.innerHTML = '';
}

// Animasi konfeti
function animateConfetti() {
    confettiContainer.innerHTML = '';
    for(let i=0;i<50;i++){
        const confetti = document.createElement('div');
        confetti.classList.add('confetti-piece');
        confetti.style.left = Math.random()*100 + '%';
        confetti.style.backgroundColor = `hsl(${Math.random()*360}, 100%, 50%)`;
        confetti.style.animationDuration = 1 + Math.random()*2 + 's';
        confettiContainer.appendChild(confetti);
        setTimeout(()=> confetti.remove(), 3000);
    }
}

// === Firebase Leaderboard ===
function saveScore(score){
    let playerName = prompt("Masukkan namamu untuk leaderboard:", "Player");
    if(!playerName) playerName = "Player";
    const newScoreRef = db.ref('leaderboard').push();
    newScoreRef.set({
        name: playerName,
        score: Math.floor(score)
    });
    loadLeaderboard();
}

function loadLeaderboard(){
    db.ref('leaderboard').orderByChild('score').limitToLast(10).on('value', snapshot=>{
        const scores = [];
        snapshot.forEach(child=>{
            scores.push({name: child.val().name, score: child.val().score});
        });
        scores.sort((a,b)=>b.score - a.score);
        if(scores.length === 0){
            renderLeaderboard(dummyScores);
        }else{
            renderLeaderboard(scores);
        }
    });
}

// Load leaderboard awal
loadLeaderboard();