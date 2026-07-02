let runtimeState = {
    board: Array(9).fill(""),
    activePlayer: "X",
    isLive: true,
    mode: "pvp", 
    scores: { X: 0, O: 0 }
};

const winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Structural Element Mappings
const cellElements = document.querySelectorAll('.cell');
const statusEl = document.getElementById('statusText');
const indX = document.getElementById('indX');
const indO = document.getElementById('indO');

function navigate(targetId) {
    document.querySelectorAll('.screen').forEach(scr => scr.classList.remove('active'));
    setTimeout(() => {
        document.getElementById(targetId).classList.add('active');
    }, 50);
}

function initGame(selectedMode) {
    runtimeState.mode = selectedMode;
    resetBoard();
    navigate('gameScreen');
}

function resetBoard() {
    runtimeState.board.fill("");
    runtimeState.activePlayer = "X";
    runtimeState.isLive = true;
    statusEl.textContent = "Player X's Turn";
    
    indX.classList.add('active');
    indO.classList.remove('active');

    cellElements.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('winner-highlight');
    });
}

function resetScores() {
    runtimeState.scores.X = 0;
    runtimeState.scores.O = 0;
    document.getElementById('xScoreEl').textContent = "0";
    document.getElementById('oScoreEl').textContent = "0";
    resetBoard();
}

// Global Event Initialization Loops
cellElements.forEach(cell => {
    cell.addEventListener('click', function() {
        const idx = parseInt(this.getAttribute('data-cell-idx'));
        
        // Strict evaluation validation blocks
        if (runtimeState.board[idx] !== "" || !runtimeState.isLive) return;
        if (runtimeState.mode === "ai" && runtimeState.activePlayer === "O") return;

        executeMove(idx);
    });
});

function executeMove(idx) {
    runtimeState.board[idx] = runtimeState.activePlayer;
    cellElements[idx].textContent = runtimeState.activePlayer;

    if (evalConditions()) return;

    // Shift Turn States
    runtimeState.activePlayer = runtimeState.activePlayer === "X" ? "O" : "X";
    statusEl.textContent = `Player ${runtimeState.activePlayer}'s Turn`;
    
    if (runtimeState.activePlayer === "X") {
        indX.classList.add('active');
        indO.classList.remove('active');
    } else {
        indO.classList.add('active');
        indX.classList.remove('active');
    }

    // AI Execution Engine Trigger Callback
    if (runtimeState.mode === "ai" && runtimeState.activePlayer === "O" && runtimeState.isLive) {
        setTimeout(processAiEngineTurn, 550);
    }
}

function evalConditions() {
    let winSequence = null;

    for (let line of winLines) {
        const [a, b, c] = line;
        if (runtimeState.board[a] && runtimeState.board[a] === runtimeState.board[b] && runtimeState.board[a] === runtimeState.board[c]) {
            winSequence = line;
            break;
        }
    }

    if (winSequence) {
        runtimeState.isLive = false;
        winSequence.forEach(idx => cellElements[idx].classList.add('winner-highlight'));
        statusEl.textContent = `🎉 Player ${runtimeState.activePlayer} Wins!`;
        
        runtimeState.scores[runtimeState.activePlayer]++;
        document.getElementById(`${runtimeState.activePlayer.toLowerCase()}ScoreEl`).textContent = runtimeState.scores[runtimeState.activePlayer];
        return true;
    }

    if (!runtimeState.board.includes("")) {
        runtimeState.isLive = false;
        statusEl.textContent = "🤝 It's a Draw!";
        return true;
    }

    return false;
}

/* ==========================================
   AI ENGINE STRATEGY MAPPING
========================================== */
function processAiEngineTurn() {
    if (!runtimeState.isLive) return;
    
    let targetIdx = searchOptimalIndex("O"); // Play for immediate win
    if (targetIdx === -1) targetIdx = searchOptimalIndex("X"); // Play defense block
    if (targetIdx === -1 && runtimeState.board[4] === "") targetIdx = 4; // Check Center Control
    
    if (targetIdx === -1) {
        const corners = [0, 2, 6, 8].filter(i => runtimeState.board[i] === "");
        if (corners.length > 0) targetIdx = corners[Math.floor(Math.random() * corners.length)];
    }
    
    if (targetIdx === -1) {
        const sides = [1, 3, 5, 7].filter(i => runtimeState.board[i] === "");
        if (sides.length > 0) targetIdx = sides[0];
    }

    if (targetIdx !== -1) executeMove(targetIdx);
}

function searchOptimalIndex(symbol) {
    for (let line of winLines) {
        let matchCount = 0;
        let openSpace = -1;

        for (let i = 0; i < 3; i++) {
            const currentVal = runtimeState.board[line[i]];
            if (currentVal === symbol) matchCount++;
            else if (currentVal === "") openSpace = line[i];
        }

        if (matchCount === 2 && openSpace !== -1) return openSpace;
    }
    return -1;
} 