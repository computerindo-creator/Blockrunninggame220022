const block = document.getElementById("block"), cactusGroup = document.getElementById("cactus-group"), bird = document.getElementById("bird"), scoreElement = document.getElementById("score"), body = document.body, gameContainer = document.getElementById("game-container"), lobby = document.getElementById("lobby"), pauseOverlay = document.getElementById("pause-overlay"), gameOverScreen = document.getElementById("game-over-screen");
let score = 0, isGameOver = false, isPaused = false, gameSpeed = 2.0, lastTap = 0;
const jumpSnd = new Audio('jump.mp3'), dblJumpSnd = new Audio('double_klick.mp3'), ovrSnd = new Audio('gameover.mp3');

function startGame() {
    lobby.style.display = "none"; gameContainer.style.display = "block";
    spawnObstacle(); requestAnimationFrame(gameLoop);
}

// Auto-Pause Logic
window.addEventListener("blur", () => { if(!isGameOver && gameContainer.style.display === "block") { isPaused = true; pauseOverlay.style.display = "flex"; } });
gameContainer.addEventListener("click", () => { if(isPaused) { isPaused = false; pauseOverlay.style.display = "none"; requestAnimationFrame(gameLoop); } });

function spawnObstacle() {
    if(isGameOver || isPaused) return;
    document.querySelectorAll(".cactus").forEach(c => c.classList.remove("show"));
    cactusGroup.classList.remove("move");
    document.querySelector(".cactus").classList.add("show");
    if(score > 1500 && Math.random() > 0.5) document.getElementById("c2").classList.add("show");
    if(score > 3500 && Math.random() > 0.3) document.getElementById("c3").classList.add("show");
    void cactusGroup.offsetWidth;
    cactusGroup.style.animationDuration = gameSpeed + "s";
    cactusGroup.classList.add("move");
    setTimeout(spawnObstacle, gameSpeed * 1000);
}

const jump = () => {
    if(isGameOver || isPaused) return;
    const now = Date.now(), delta = now - lastTap;
    if(!block.classList.contains("jump")) {
        let h = (delta < 300) ? '230px' : '140px';
        if(delta < 300) dblJumpSnd.play().catch(()=>{}); else jumpSnd.play().catch(()=>{});
        block.style.setProperty('--h', h); block.classList.add("jump");
        setTimeout(() => block.classList.remove("jump"), 500);
    }
    lastTap = now;
};

window.addEventListener("keydown", e => { if(e.code === "Space") jump(); });
window.addEventListener("touchstart", e => { if(gameContainer.style.display === "block") { e.preventDefault(); jump(); } }, {passive: false});

function gameLoop() {
    if(isGameOver || isPaused) return;
    score++; scoreElement.innerText = score;
    if(score % 25 === 0 && gameSpeed > 0.5) gameSpeed *= 0.95;
    
    // Bird spawning
    if(score % 400 === 0 && score > 0) {
        bird.style.display = "block"; 
        bird.style.top = (score > 3500 && Math.random() > 0.2) ? "150px" : (Math.random() > 0.5 ? "150px" : "340px");
        bird.classList.add("move"); bird.style.animationDuration = (gameSpeed * 0.8) + "s";
    }

    // Phase colors
    body.className = ([500,1500,2500,3500].some(m => score >= m && score < m+500)) ? "dark-mode" : (score >= 4500 ? "gold-mode" : "");
    
    let b = block.getBoundingClientRect(), c = cactusGroup.getBoundingClientRect(), r = bird.getBoundingClientRect();
    if((b.right > c.left + 15 && b.left < c.right - 15 && b.bottom > c.top + 5) || 
       (bird.style.display === "block" && b.right > r.left + 10 && b.left < r.right - 10 && b.bottom > r.top + 5 && b.top < r.bottom - 5)) {
        isGameOver = true; ovrSnd.play().catch(()=>{}); gameOverScreen.style.display = "block"; return;
    }

    if(score < 5000) requestAnimationFrame(gameLoop); else alert("LEGEND! FINISH!");
}

setInterval(() => { if(!isGameOver) { let colors = ["red","yellow","green","blue","purple","orange","pink"]; block.style.backgroundColor = colors[Math.floor(Date.now()/1500)%7]; } }, 100);
