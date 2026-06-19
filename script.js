// === グローバル状態 ===
let saveData = {
    colorUnlocked: 1, mathUnlocked: 1, trainUnlocked: 1, logicUnlocked: 1,
    rushHighScores: { easy: 0, normal: 0, hard: 0, expert: 0 },
    unlockedTitles: [], 
    volume: 0.5
};
let currentMode = 'screen-home';
let activeStage = 1;
let isTransitioning = false;

// === 称号データ (全30種) ===
const TITLE_LIST = [
    { id: 'chess_easy', name: 'チェスの初心者', desc: 'AI対戦(Easy)で勝利する' },
    { id: 'chess_normal', name: 'チェスの中級者', desc: 'AI対戦(Normal)で勝利する' },
    { id: 'chess_hard', name: 'チェスの上級者', desc: 'AI対戦(Hard)で勝利する' },
    { id: 'chess_expert', name: 'チェスのプロ', desc: 'AI対戦(Expert)で勝利する' },
    { id: 'color_50', name: '鷹の目', desc: '色違い探しで50ステージクリア' },
    { id: 'color_100', name: '色彩マスター', desc: '色違い探しで100ステージクリア' },
    { id: 'color_150', name: '神の目', desc: '色違い探しで150ステージクリア' },
    { id: 'color_200', name: '色違い探し王', desc: '色違い探しの全200ステージをクリア' },
    { id: 'math_50', name: '数学の探求者', desc: '算数・数学ドリルで50ステージクリア' },
    { id: 'math_100', name: '数学マスター', desc: '算数・数学ドリルで100ステージクリア' },
    { id: 'math_150', name: '歩く計算機', desc: '算数・数学ドリルで150ステージクリア' },
    { id: 'math_200', name: '算数・数学問題王', desc: '算数・数学ドリルの全200ステージをクリア' },
    { id: 'logic_50', name: 'パズル愛好家', desc: '法則クイズで50ステージクリア' },
    { id: 'logic_100', name: '法則マスター', desc: '法則クイズで100ステージクリア' },
    { id: 'logic_150', name: '名探偵', desc: '法則クイズで150ステージクリア' },
    { id: 'logic_200', name: '法則クイズ王', desc: '法則クイズの全200ステージをクリア' },
    { id: 'train_50', name: '路線プランナー', desc: '電車パズルで50ステージクリア' },
    { id: 'train_100', name: '鉄道マスター', desc: '電車パズルで100ステージクリア' },
    { id: 'train_150', name: '伝説の駅長', desc: '電車パズルで150ステージクリア' },
    { id: 'train_200', name: '電車パズル王', desc: '電車パズルの全200ステージをクリア' },
    { id: 'rush_20', name: '頭の回転', desc: 'ラッシュモードで20問解く' },
    { id: 'rush_30', name: '高速', desc: 'ラッシュモードで30問解く' },
    { id: 'rush_50', name: 'え？', desc: 'ラッシュモードで50問解く' },
    { id: 'rush_60', name: '？', desc: 'ラッシュモードで60問解く' },
    { id: 'rush_80', name: '光速', desc: 'ラッシュモードで80問解く' },
    { id: 'rush_easy_m', name: 'Easyの達人', desc: 'Easyラッシュで40問解く' },
    { id: 'rush_normal_m', name: 'Normalの達人', desc: 'Normalラッシュで35問解く' },
    { id: 'rush_hard_m', name: 'Hardの達人', desc: 'Hardラッシュで30問解く' },
    { id: 'rush_expert_m', name: 'Expertの達人', desc: 'Expertラッシュで20問解く' },
    { id: 'all_complete', name: '全知全能の神', desc: '他のすべての称号を獲得する' }
];

function unlockTitle(id) {
    if (!saveData.unlockedTitles) saveData.unlockedTitles = [];
    if (!saveData.unlockedTitles.includes(id)) {
        saveData.unlockedTitles.push(id);
        const titleObj = TITLE_LIST.find(t => t.id === id);
        if (titleObj && id !== 'all_complete') {
            alert(`🏆 称号獲得！\n「${titleObj.name}」\n\n${titleObj.desc}`);
            if (saveData.unlockedTitles.length >= 29) unlockTitle('all_complete');
        } else if (id === 'all_complete') {
            alert(`🎊🎊🎊 完全制覇 🎊🎊🎊\n「全知全能の神」\n全ての称号を集めました！おめでとうございます！`);
        }
    }
}

// === チートコード監視 (修正版) ===
let cheatBuffer = "";
window.addEventListener('keydown', (e) => {
    // 画面判定を修正
    if (currentMode !== 'screen-home') return;
    
    // Shiftなどの装飾キー（文字の長さが2以上）を無視する
    if (e.key.length === 1) {
        cheatBuffer += e.key;
        // 少し長めにバッファを保持する
        if (cheatBuffer.length > 30) cheatBuffer = cheatBuffer.slice(-30);
        
        // containsではなくincludesで、バッファの中に合言葉が含まれていればOK
        if (cheatBuffer.includes("hatosabureoisii!!!")) {
            saveData.colorUnlocked = 201; saveData.mathUnlocked = 201; 
            saveData.logicUnlocked = 201; saveData.trainUnlocked = 201;
            if (!saveData.unlockedTitles) saveData.unlockedTitles = [];
            TITLE_LIST.forEach(t => { 
                if (!saveData.unlockedTitles.includes(t.id)) saveData.unlockedTitles.push(t.id); 
            });
            alert("🕊️鳩サブレーはおいしいですよね！🕊️\n【チート発動】全ステージと全称号を開放しました！");
            cheatBuffer = ""; // 発動後にリセット
        }
    }
});

// === オーディオ ===
let audioCtx, bgmOsc1, bgmOsc2, bgmGain, isBgmPlaying = false;
function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume(); startBGM();
}
function startBGM() {
    if (isBgmPlaying || !audioCtx) return;
    isBgmPlaying = true; bgmGain = audioCtx.createGain(); bgmGain.connect(audioCtx.destination); updateVolume();
    bgmOsc1 = audioCtx.createOscillator(); bgmOsc1.type = 'square'; bgmOsc2 = audioCtx.createOscillator(); bgmOsc2.type = 'triangle';
    bgmOsc1.connect(bgmGain); bgmOsc2.connect(bgmGain);
    const notes1 = [261.63, 329.63, 392.00, 523.25], notes2 = [130.81, 164.81, 196.00, 261.63]; let step = 0;
    setInterval(() => {
        if (!isBgmPlaying) return; const time = audioCtx.currentTime;
        bgmOsc1.frequency.setValueAtTime(notes1[step % 4], time); bgmOsc2.frequency.setValueAtTime(notes2[(step + 2) % 4], time); step++;
    }, 250);
    bgmOsc1.start(); bgmOsc2.start();
}
function updateVolume() { if (bgmGain) bgmGain.gain.value = saveData.volume * 0.05; }
function playSE(type) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain(); osc.connect(gain); gain.connect(audioCtx.destination);
    const vol = saveData.volume; if (vol === 0) return;
    const time = audioCtx.currentTime;
    if (type === 'correct') { osc.type = 'sine'; osc.frequency.setValueAtTime(880, time); osc.frequency.exponentialRampToValueAtTime(1760, time + 0.1); gain.gain.setValueAtTime(0.3 * vol, time); gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2); osc.start(); osc.stop(time + 0.2); } 
    else if (type === 'wrong') { osc.type = 'sawtooth'; osc.frequency.setValueAtTime(150, time); osc.frequency.exponentialRampToValueAtTime(80, time + 0.3); gain.gain.setValueAtTime(0.3 * vol, time); gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3); osc.start(); osc.stop(time + 0.3); } 
    else if (type === 'clear') { osc.type = 'square'; osc.frequency.setValueAtTime(523.25, time); osc.frequency.setValueAtTime(659.25, time + 0.2); osc.frequency.setValueAtTime(1046.50, time + 0.4); gain.gain.setValueAtTime(0.2 * vol, time); gain.gain.linearRampToValueAtTime(0, time + 1.0); osc.start(); osc.stop(time + 1.0); }
}

window.changeScreen = function(screenId) {
    initAudio(); document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    let targetScreen = document.getElementById(screenId); if (targetScreen) { targetScreen.classList.add('active'); }
    const isHome = (screenId === 'screen-home' || screenId === 'screen-settings' || screenId === 'screen-saveload' || screenId === 'screen-stage-select' || screenId === 'screen-rush-select' || screenId === 'screen-chess-menu' || screenId === 'screen-chess-ai' || screenId === 'screen-titles');
    document.getElementById('btn-return-home').style.display = isHome ? 'none' : 'block';
    document.getElementById('webgl-container').style.display = (screenId === 'color-game') ? 'block' : 'none';
    document.getElementById('color-hud').style.display = (screenId === 'color-game') ? 'block' : 'none';
    if (currentMode === 'math-rush') clearInterval(rushTimerInterval);
    currentMode = screenId; updateHighScoreUI();
};

window.openStageSelect = function(mode) {
    let unlocked = 1; let title = ""; let bg = "";
    if (mode === 'color') { unlocked = saveData.colorUnlocked; title = '🎨 3D色違い探し'; bg = '#4CAF50'; }
    else if (mode === 'math') { unlocked = saveData.mathUnlocked; title = '🔢 算数・数学ドリル'; bg = '#2196F3'; }
    else if (mode === 'logic') { unlocked = saveData.logicUnlocked; title = '🧩 法則クイズ'; bg = '#009688'; }
    else if (mode === 'train') { unlocked = saveData.trainUnlocked; title = '🚂 電車パズル'; bg = '#9c27b0'; }

    document.getElementById('stage-select-title').innerText = title + ' - ステージ選択';
    const grid = document.getElementById('stage-grid'); grid.innerHTML = '';
    
    for(let i = 1; i <= 200; i++) {
        const btn = document.createElement('button'); btn.className = 'stage-btn'; btn.innerText = i;
        if (i <= unlocked) {
            btn.style.background = bg;
            btn.onclick = () => { activeStage = i; if (mode === 'color') startColorGame(i); else if (mode === 'math') startMathGame(i); else if (mode === 'logic') startLogicGame(i); else if (mode === 'train') startTrainGame(i); };
        } else { btn.disabled = true; }
        grid.appendChild(btn);
    }
    changeScreen('screen-stage-select');
};

window.openTitles = function() {
    if (!saveData.unlockedTitles) saveData.unlockedTitles = [];
    const grid = document.getElementById('titles-grid'); grid.innerHTML = '';
    TITLE_LIST.forEach(t => {
        const isUnlocked = saveData.unlockedTitles.includes(t.id);
        let div = document.createElement('div');
        div.className = 'title-item' + (isUnlocked ? ' unlocked' : '');
        div.innerHTML = `<div class="title-name">${isUnlocked ? t.name : '???'}</div><div class="title-desc">${isUnlocked ? t.desc : '条件非公開'}</div>`;
        grid.appendChild(div);
    });
    changeScreen('screen-titles');
};

document.getElementById('volume-slider').addEventListener('input', (e) => { saveData.volume = e.target.value / 100; document.getElementById('vol-display').innerText = e.target.value; updateVolume(); });
window.generateSaveCode = function() { document.getElementById('saveload-text').value = btoa(JSON.stringify(saveData)); alert("セーブコードを発行しました！"); };
window.loadSaveCode = function() {
    try {
        const data = JSON.parse(atob(document.getElementById('saveload-text').value.trim()));
        if (data.colorUnlocked) {
            saveData = { unlockedTitles: [], ...saveData, ...data }; document.getElementById('volume-slider').value = saveData.volume * 100;
            document.getElementById('vol-display').innerText = Math.round(saveData.volume * 100); updateVolume(); updateHighScoreUI(); alert("ロード成功！");
        }
    } catch (e) { alert("無効なコードです。"); }
};
function updateHighScoreUI() { document.getElementById('hs-easy').innerText = saveData.rushHighScores.easy; document.getElementById('hs-normal').innerText = saveData.rushHighScores.normal; document.getElementById('hs-hard').innerText = saveData.rushHighScores.hard; document.getElementById('hs-expert').innerText = saveData.rushHighScores.expert; }
function showMessage(text, color, isCorrect, nextAction) {
    isTransitioning = true; const msgEl = document.getElementById('message'); msgEl.innerText = text; msgEl.style.color = color; msgEl.style.opacity = '1';
    playSE(isCorrect ? (text.includes("クリア")||text.includes("勝ち") ? 'clear' : 'correct') : 'wrong');
    setTimeout(() => { msgEl.style.opacity = '0'; isTransitioning = false; if (nextAction) nextAction(); }, 1000);
}

// === チェス ===
let chess, chessMode = 'local', aiDifficulty = 1, selectedSquare = null, aiIsThinking = false, isAnimating = false;
const pieceUnicode = { 'w': { 'k': '♔', 'q': '♕', 'r': '♖', 'b': '♗', 'n': '♘', 'p': '♙' }, 'b': { 'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟' } };

window.startChessGame = function(mode, level = 1) { chessMode = mode; aiDifficulty = level; chess = new Chess(); selectedSquare = null; aiIsThinking = false; isAnimating = false; changeScreen('screen-chess-game'); updateChessBoard(); };

function updateChessBoard() {
    const boardEl = document.getElementById('chess-board'); boardEl.innerHTML = ''; const board = chess.board(); const statusEl = document.getElementById('chess-status');
    let moveColor = chess.turn() === 'w' ? '白' : '黒';
    
    if (chess.in_checkmate()) {
        let winner = chess.turn() === 'w' ? '黒' : '白';
        statusEl.innerText = `チェックメイト！ ${winner}の勝ち！`;
        showMessage(statusEl.innerText, "#FFD700", true);
        if(chessMode === 'ai' && chess.turn() === 'b') { 
            if(aiDifficulty === 1) unlockTitle('chess_easy');
            if(aiDifficulty === 2) unlockTitle('chess_normal');
            if(aiDifficulty === 3) unlockTitle('chess_hard');
            if(aiDifficulty === 4) unlockTitle('chess_expert');
        }
    } else if (chess.in_draw() || chess.in_stalemate()) { statusEl.innerText = "引き分け (ドロー)"; } 
    else if (aiIsThinking) { statusEl.innerText = "AIが考え中..."; } 
    else { statusEl.innerText = `${moveColor}の番です${chess.in_check() ? ' (チェック！)' : ''}`; }

    let validMoves = selectedSquare ? chess.moves({ square: selectedSquare, verbose: true }) : [];
    let highlightSquares = validMoves.map(m => m.to);

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            let squareRef = String.fromCharCode(97 + c) + (8 - r); let squareEl = document.createElement('div'); let isLight = (r + c) % 2 === 0;
            squareEl.className = `chess-square ${isLight ? 'sq-light' : 'sq-dark'}`; squareEl.id = 'sq-' + squareRef;
            if (selectedSquare === squareRef) squareEl.classList.add('sq-selected');
            if (highlightSquares.includes(squareRef)) squareEl.classList.add('sq-hint');
            let piece = board[r][c];
            if (piece) { let pieceSpan = document.createElement('span'); pieceSpan.className = `chess-piece piece-${piece.color}`; pieceSpan.innerText = pieceUnicode[piece.color][piece.type]; squareEl.appendChild(pieceSpan); }
            squareEl.onclick = () => handleChessClick(squareRef); boardEl.appendChild(squareEl);
        }
    }
}
function animateMove(moveObj, callback) {
    const boardEl = document.getElementById('chess-board'); const fromSq = document.getElementById('sq-' + moveObj.from); const toSq = document.getElementById('sq-' + moveObj.to);
    if (!fromSq || !toSq) { callback(); return; }
    const pieceSpan = fromSq.querySelector('.chess-piece'); if (!pieceSpan) { callback(); return; }
    isAnimating = true; const floatingPiece = pieceSpan.cloneNode(true);
    floatingPiece.style.position = 'absolute'; floatingPiece.style.zIndex = '100'; floatingPiece.style.transition = 'all 0.3s ease-in-out';
    floatingPiece.style.left = fromSq.offsetLeft + 'px'; floatingPiece.style.top = fromSq.offsetTop + 'px'; floatingPiece.style.width = fromSq.offsetWidth + 'px'; floatingPiece.style.height = fromSq.offsetHeight + 'px'; floatingPiece.style.display = 'flex'; floatingPiece.style.justifyContent = 'center'; floatingPiece.style.alignItems = 'center';
    boardEl.appendChild(floatingPiece); fromSq.innerHTML = ''; void floatingPiece.offsetWidth;
    floatingPiece.style.left = toSq.offsetLeft + 'px'; floatingPiece.style.top = toSq.offsetTop + 'px';
    setTimeout(() => { floatingPiece.remove(); isAnimating = false; callback(); }, 300);
}
function handleChessClick(square) {
    if (chess.game_over() || aiIsThinking || isAnimating) return;
    if (selectedSquare) {
        let moves = chess.moves({ verbose: true }); let moveObj = moves.find(m => m.from === selectedSquare && m.to === square && (!m.promotion || m.promotion === 'q'));
        if (moveObj) {
            selectedSquare = null; updateChessBoard(); 
            animateMove(moveObj, () => {
                chess.move(moveObj); playSE('correct'); updateChessBoard();
                if (chessMode === 'ai' && chess.turn() === 'b' && !chess.game_over()) { aiIsThinking = true; updateChessBoard(); setTimeout(makeAIMove, 50); }
            });
        } else { let piece = chess.get(square); if (piece && piece.color === chess.turn()) { selectedSquare = square; } else { selectedSquare = null; } updateChessBoard(); }
    } else { let piece = chess.get(square); if (piece && piece.color === chess.turn()) { selectedSquare = square; updateChessBoard(); } }
}
function makeAIMove() {
    let depth = aiDifficulty; let bestMove = getBestMove(chess, depth);
    if (bestMove) { animateMove(bestMove, () => { chess.move(bestMove); playSE('wrong'); aiIsThinking = false; updateChessBoard(); }); } 
    else { aiIsThinking = false; updateChessBoard(); }
}
function getBestMove(game, depth) {
    let moves = game.moves({ verbose: true }); if (moves.length === 0) return null;
    let bestMove = null; let bestValue = -9999; let alpha = -10000; let beta = 10000;
    for (let i = 0; i < moves.length; i++) {
        game.move(moves[i]); let boardValue = minimax(game, depth - 1, alpha, beta, true); game.undo();
        if (boardValue > bestValue) { bestValue = boardValue; bestMove = moves[i]; } alpha = Math.max(alpha, boardValue);
    }
    if(bestMove === null) bestMove = moves[Math.floor(Math.random()*moves.length)]; return bestMove;
}
function minimax(game, depth, alpha, beta, isMaximizingPlayer) {
    if (depth === 0 || game.game_over()) return -evaluateBoard(game.board());
    let moves = game.moves({ verbose: true });
    if (isMaximizingPlayer) {
        let bestVal = -9999;
        for (let i = 0; i < moves.length; i++) { game.move(moves[i]); let value = minimax(game, depth - 1, alpha, beta, !isMaximizingPlayer); game.undo(); bestVal = Math.max(bestVal, value); alpha = Math.max(alpha, bestVal); if (beta <= alpha) break; }
        return bestVal;
    } else {
        let bestVal = 9999;
        for (let i = 0; i < moves.length; i++) { game.move(moves[i]); let value = minimax(game, depth - 1, alpha, beta, !isMaximizingPlayer); game.undo(); bestVal = Math.min(bestVal, value); beta = Math.min(beta, bestVal); if (beta <= alpha) break; }
        return bestVal;
    }
}
function evaluateBoard(board) {
    let totalEvaluation = 0; const pieceValues = { 'p': 10, 'n': 30, 'b': 30, 'r': 50, 'q': 90, 'k': 900 };
    const centerBonus = [ [0,0,0,0,0,0,0,0], [0,1,1,1,1,1,1,0], [0,1,2,2,2,2,1,0], [0,1,2,3,3,2,1,0], [0,1,2,3,3,2,1,0], [0,1,2,2,2,2,1,0], [0,1,1,1,1,1,1,0], [0,0,0,0,0,0,0,0] ];
    for (let r = 0; r < 8; r++) { for (let c = 0; c < 8; c++) { let piece = board[r][c]; if (piece) { let val = pieceValues[piece.type] + centerBonus[r][c]; if (piece.color === 'w') totalEvaluation += val; else totalEvaluation -= val; } } }
    return totalEvaluation;
}

// === 算数・数学 ＆ ラッシュ ===
let mathAnswer = ""; let rushMode = null; let rushScore = 0; let rushTimeLeft = 60; let rushTimerInterval;
window.startMathGame = function(stage) { rushMode = null; activeStage = stage; document.getElementById('math-mode-label').innerHTML = `Stage: <span id="math-stage-text">${stage}</span> / 200`; document.getElementById('rush-timer-container').style.display = 'none'; document.getElementById('rush-score-container').style.display = 'none'; changeScreen('screen-math'); nextMathQuestion(); };
window.startMathRush = function(diff) { rushMode = diff; rushScore = 0; rushTimeLeft = 60; document.getElementById('math-mode-label').innerHTML = `🔥 ラッシュ: ${diff.toUpperCase()}`; document.getElementById('rush-timer-container').style.display = 'inline'; document.getElementById('rush-score-container').style.display = 'inline'; document.getElementById('rush-score').innerText = rushScore; document.getElementById('rush-timer').innerText = rushTimeLeft; changeScreen('screen-math'); nextMathQuestion(); rushTimerInterval = setInterval(() => { if(currentMode !== 'screen-math' || isTransitioning) return; rushTimeLeft--; document.getElementById('rush-timer').innerText = rushTimeLeft; if(rushTimeLeft <= 0) { clearInterval(rushTimerInterval); endMathRush(); } }, 1000); };
function nextMathQuestion() { document.getElementById('math-input').value = ''; document.getElementById('math-input').focus(); let qData; if (rushMode) { let levelRange = { 'easy': [1,20], 'normal': [21,60], 'hard': [61,120], 'expert': [121,200] }; let minS = levelRange[rushMode][0]; let maxS = levelRange[rushMode][1]; qData = generateMathProblem(Math.floor(Math.random() * (maxS - minS + 1)) + minS); } else { qData = generateMathProblem(activeStage); } document.getElementById('math-question').innerHTML = `Q. ${qData.q}`; mathAnswer = qData.a.toString(); }
document.getElementById('math-input').addEventListener('keypress', (e) => { if(e.key === 'Enter') checkMathAnswer(); });
window.checkMathAnswer = function() {
    if(isTransitioning) return; const input = document.getElementById('math-input').value.trim();
    if (input === mathAnswer) {
        if (rushMode) { rushScore++; playSE('correct'); document.getElementById('rush-score').innerText = rushScore; nextMathQuestion(); } 
        else {
            if (activeStage === saveData.mathUnlocked && activeStage < 200) saveData.mathUnlocked++;
            if (activeStage === 50) unlockTitle('math_50'); if (activeStage === 100) unlockTitle('math_100'); if (activeStage === 150) unlockTitle('math_150'); if (activeStage === 200) unlockTitle('math_200');
            showMessage("正解！", "#4CAF50", true, () => { if(activeStage < 200) { activeStage++; document.getElementById('math-stage-text').innerText = activeStage; nextMathQuestion(); } else { alert("数学ドリル全ステージクリア！"); changeScreen('screen-home'); } });
        }
    } else { playSE('wrong'); if (rushMode) { document.getElementById('math-input').value = ''; } else { showMessage("不正解...", "#f44336", false, () => { nextMathQuestion(); }); } }
};
function endMathRush() {
    let msg = `タイムアップ！\nスコア: ${rushScore}問\n`;
    if (rushScore > saveData.rushHighScores[rushMode]) { saveData.rushHighScores[rushMode] = rushScore; msg += "🎉 ハイスコア更新！ 🎉"; }
    if (rushScore >= 20) unlockTitle('rush_20'); if (rushScore >= 30) unlockTitle('rush_30'); if (rushScore >= 50) unlockTitle('rush_50'); if (rushScore >= 60) unlockTitle('rush_60'); if (rushScore >= 80) unlockTitle('rush_80');
    if (rushMode === 'easy' && rushScore >= 40) unlockTitle('rush_easy_m'); if (rushMode === 'normal' && rushScore >= 35) unlockTitle('rush_normal_m'); if (rushMode === 'hard' && rushScore >= 30) unlockTitle('rush_hard_m'); if (rushMode === 'expert' && rushScore >= 20) unlockTitle('rush_expert_m');
    alert(msg); changeScreen('screen-home');
}
function generateMathProblem(s) { const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min; let q = "", a = ""; if (s <= 20) { const v1 = rand(1, s + 5); const v2 = rand(1, s + 5); if (Math.random() > 0.5) { q = `${v1} + ${v2} = ?`; a = v1 + v2; } else { const b=Math.max(v1,v2); const sm=Math.min(v1,v2); q = `${b} - ${sm} = ?`; a = b - sm; } } else if (s <= 60) { if (s % 2 === 0) { const v1 = rand(2, 12); const v2 = rand(2, 12); q = `${v1} × ${v2} = ?`; a = v1 * v2; } else { const x = rand(2, 10); const b = rand(1, 20); const c = x * rand(2, 5) + b; q = `${(c-b)/x}x + ${b} = ${c} (x=?)`; a = x; } } else if (s <= 120) { if (s % 2 === 0) { const alpha = rand(1, 9); const beta = rand(1, 9); q = `x² - ${alpha+beta}x + ${alpha*beta} = 0 の大きい方の解`; a = Math.max(alpha, beta); } else { const base = rand(2, 5); const exp = rand(2, 4); q = `${base}<sup>${exp}</sup> = ?`; a = Math.pow(base, exp); } } else { const type = rand(0, 2); if (type === 0) { const c = rand(2,5); const exp = rand(2,4); const xval = rand(1,3); q = `f(x)=${c}x<sup>${exp}</sup>, f'(${xval})=?`; a = c * exp * Math.pow(xval, exp - 1); } else if (type === 1) { const a1=rand(1,5); const b1=rand(1,5); const a2=rand(1,5); const b2=rand(1,5); q = `行列 [[${a1}, ${b1}], [${a2}, ${b2}]] の行列式(det)`; a = (a1*b2) - (b1*a2); } else { const c = rand(1,3); const lim = rand(2,4); q = `∫[0→${lim}] ${c*2}x dx = ?`; a = c * Math.pow(lim, 2); } } return { q, a }; }

// === 法則クイズ ===
let logicAnswer = ""; window.startLogicGame = function(stage) { activeStage = stage; document.getElementById('logic-stage-text').innerText = activeStage; changeScreen('screen-logic'); nextLogicQuestion(); };
function nextLogicQuestion() { document.getElementById('logic-input').value = ''; document.getElementById('logic-input').focus(); const qData = generateLogicProblem(activeStage); document.getElementById('logic-question').innerText = qData.q; logicAnswer = qData.a.toString().toLowerCase(); }
document.getElementById('logic-input').addEventListener('keypress', (e) => { if(e.key === 'Enter') checkLogicAnswer(); });
window.checkLogicAnswer = function() {
    if(isTransitioning) return; const input = document.getElementById('logic-input').value.trim().toLowerCase();
    if (input === logicAnswer) {
        if (activeStage === saveData.logicUnlocked && activeStage < 200) saveData.logicUnlocked++;
        if (activeStage === 50) unlockTitle('logic_50'); if (activeStage === 100) unlockTitle('logic_100'); if (activeStage === 150) unlockTitle('logic_150'); if (activeStage === 200) unlockTitle('logic_200');
        showMessage("正解！", "#4CAF50", true, () => { if(activeStage < 200) { activeStage++; startLogicGame(activeStage); } else { alert("法則クイズ全ステージクリア！"); changeScreen('screen-home'); } });
    } else { showMessage("不正解...", "#f44336", false, () => { if(activeStage < 200) { activeStage++; startLogicGame(activeStage); } else { changeScreen('screen-home'); } }); }
};
function generateLogicProblem(s) { const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min; const patterns = [ () => { let st=rand(1,10), d=rand(2,5); return {q:`${st},  ${st+d},  ${st+d*2},  ${st+d*3},  X\n\nX = ?`, a:st+d*4}; }, () => { let st=rand(50,100), d=rand(2,5); return {q:`${st},  ${st-d},  ${st-d*2},  ${st-d*3},  X\n\nX = ?`, a:st-d*4}; }, () => { let st=rand(2,5), r=rand(2,3); return {q:`${st},  ${st*r},  ${st*r*r},  ${st*r*r*r},  X\n\nX = ?`, a:st*Math.pow(r,4)}; }, () => { let n1=rand(1,9), n2=rand(1,9), n3=rand(1,9), n4=rand(1,9); return {q:`[ ${n1} ] [ ${n2} ] ➔  ${n1+n2}\n[ ${n3} ] [ ${n4} ] ➔  ${n3+n4}\n[ ${n1+n3} ] [ ${n2+n4} ] ➔  X\n\nX = ?`, a:n1+n2+n3+n4}; }, () => { let alph="ABCDEFGHIJKLMNOPQRSTUVWXYZ"; let st=rand(0,20); return {q:`${alph[st]},  ${alph[st+1]},  ${alph[st+2]},  ${alph[st+3]},  X\n\nX = ?`, a:alph[st+4]}; }, () => { let alph="ABCDEFGHIJKLMNOPQRSTUVWXYZ"; let st=rand(0,16); return {q:`${alph[st]},  ${alph[st+2]},  ${alph[st+4]},  ${alph[st+6]},  X\n\nX = ?`, a:alph[st+8]}; }, () => { let st=rand(1,5); return {q:`${st},  ${st+1},  ${st+3},  ${st+6},  ${st+10},  X\n\nX = ?`, a:st+15}; }, () => { let n1=rand(2,6), n2=rand(2,6), n3=rand(2,6), n4=rand(2,6); return {q:`[ ${n1} ] [ ${n2} ] ➔  ${n1*n2}\n[ ${n3} ] [ ${n4} ] ➔  ${n3*n4}\n[ ${n1+1} ] [ ${n2+1} ] ➔  X\n\nX = ?`, a:(n1+1)*(n2+1)}; }, () => { let n1=rand(10,40), n2=rand(41,70), n3=rand(71,99); const sum = n => String(n).split('').reduce((a,b)=>+a + +b, 0); return {q:`${n1} ➔ ${sum(n1)}\n${n2} ➔ ${sum(n2)}\n${n3} ➔ X\n\nX = ?`, a:sum(n3)}; }, () => { let st=rand(1,5); return {q:`${st*st},  ${(st+1)**2},  ${(st+2)**2},  ${(st+3)**2},  X\n\nX = ?`, a:(st+4)**2}; }, () => { let st=rand(1,3); return {q:`${st**3},  ${(st+1)**3},  ${(st+2)**3},  ${(st+3)**3},  X\n\nX = ?`, a:(st+4)**3}; }, () => { let f=[1,1,2,3,5,8,13,21,34,55,89]; let st=rand(0,5); return {q:`${f[st]},  ${f[st+1]},  ${f[st+2]},  ${f[st+3]},  ${f[st+4]},  X\n\nX = ?`, a:f[st+5]}; }, () => { let st=rand(10,20); return {q:`${st},  ${st+5},  ${st-1},  ${st+4},  ${st-2},  ${st+3},  X\n\nX = ?`, a:st-3}; }, () => { let a=rand(1,5), b=rand(20,25); return {q:`${a},  ${b},  ${a+1},  ${b-1},  ${a+2},  ${b-2},  X\n\nX = ?`, a:a+3}; }, () => { let alph="ZYXWVUTSRQPONMLKJIHGFEDCBA"; let st=rand(0,15); return {q:`${alph[st]},  ${alph[st+1]},  ${alph[st+2]},  ${alph[st+3]},  X\n\nX = ?`, a:alph[st+4]}; }, () => { let alph="ABCDEFGHIJKLMNOPQRSTUVWXYZ"; let st=rand(0,13); return {q:`${alph[st]},  ${alph[st+3]},  ${alph[st+6]},  ${alph[st+9]},  X\n\nX = ?`, a:alph[st+12]}; }, () => { let d={"ONE":3, "TWO":3, "THREE":5, "FOUR":4, "FIVE":4, "SIX":3, "SEVEN":5, "EIGHT":5, "NINE":4}; let k=Object.keys(d); let k1=k[rand(0,2)], k2=k[rand(3,5)], k3=k[rand(6,8)]; return {q:`${k1} ➔ ${d[k1]}\n${k2} ➔ ${d[k2]}\n${k3} ➔ X\n\nX = ?`, a:d[k3]}; }, () => { let n1=rand(12,39), n2=rand(41,69), n3=rand(71,99); const prod = n => String(n).split('').reduce((a,b)=>+a * +b, 1); return {q:`${n1} ➔ ${prod(n1)}\n${n2} ➔ ${prod(n2)}\n${n3} ➔ X\n\nX = ?`, a:prod(n3)}; }, () => { let st=rand(1,5); return {q:`${st},  ${st+2},  ${st+6},  ${st+12},  ${st+20},  X\n\nX = ?`, a:st+30}; }, () => { let f=[2,1,3,4,7,11,18,29,47,76]; let st=rand(0,4); return {q:`${f[st]},  ${f[st+1]},  ${f[st+2]},  ${f[st+3]},  ${f[st+4]},  X\n\nX = ?`, a:f[st+5]}; }, () => { let st=rand(1,3); let s1=st, s2=s1*2+1, s3=s2*2+1, s4=s3*2+1, s5=s4*2+1; return {q:`${s1},  ${s2},  ${s3},  ${s4},  X\n\nX = ?`, a:s5}; }, () => { let st=rand(2,4); let s1=st, s2=s1*2-1, s3=s2*2-1, s4=s3*2-1, s5=s4*2-1; return {q:`${s1},  ${s2},  ${s3},  ${s4},  X\n\nX = ?`, a:s5}; }, () => { let n3=rand(5,8); return {q:`三角形 ➔ 180\n四角形 ➔ 360\n${n3}角形 ➔ X\n\nX = ?`, a:180*(n3-2)}; }, () => { let p=[2,3,5,7,11,13,17,19,23,29,31,37]; let st=rand(0,6); return {q:`${p[st]},  ${p[st+1]},  ${p[st+2]},  ${p[st+3]},  X\n\nX = ?`, a:p[st+4]}; }, () => { let st=rand(2,5); return {q:`${st.toString(2)},  ${(st+1).toString(2)},  ${(st+2).toString(2)},  ${(st+3).toString(2)},  X\n\nX = ?`, a:(st+4).toString(2)}; }, () => { return {q:`M,  T,  W,  T,  F,  X\n\nX = ?`, a:"S"}; }, () => { return {q:`J,  F,  M,  A,  M,  J,  J,  X\n\nX = ?`, a:"A"}; }, () => { let st=rand(1,3); const f=n=>n*n+n; return {q:`${f(st)},  ${f(st+1)},  ${f(st+2)},  ${f(st+3)},  X\n\nX = ?`, a:f(st+4)}; }, () => { let st=rand(2,4); const f=n=>n*n-1; return {q:`${f(st)},  ${f(st+1)},  ${f(st+2)},  ${f(st+3)},  X\n\nX = ?`, a:f(st+4)}; }, () => { let st=rand(1,4); let s1=st, s2=(s1+3)%12||12, s3=(s2+3)%12||12, s4=(s3+3)%12||12, s5=(s4+3)%12||12; return {q:`${s1}:00,  ${s2}:00,  ${s3}:00,  ${s4}:00,  X:00\n\nX = ?`, a:s5}; }, () => { return {q:`A,  E,  I,  O,  X\n\nX = ?`, a:"U"}; }, () => { let w1="PEN", w2="APPLE", w3="BOOK"; const score = w => w.split('').reduce((acc,c)=>acc+c.charCodeAt(0)-64,0); return {q:`A=1, B=2, C=3...\n\n${w1} ➔ ${score(w1)}\n${w2} ➔ ${score(w2)}\n${w3} ➔ X\n\nX = ?`, a:score(w3)}; }, () => { let n1=rand(5,9), n2=rand(1,4), n3=rand(1,4), n4=rand(5,9), n5=rand(1,9), n6=rand(1,9); return {q:`[ ${n1} ] [ ${n2} ] ➔  ${Math.abs(n1-n2)}\n[ ${n3} ] [ ${n4} ] ➔  ${Math.abs(n3-n4)}\n[ ${n5} ] [ ${n6} ] ➔  X\n\nX = ?`, a:Math.abs(n5-n6)}; }, () => { return {q:`3, 4 ➔ 5\n5, 12 ➔ 13\n8, 15 ➔ X\n\nX = ?`, a:17}; }, () => { return {q:`31,  28,  31,  30,  31,  30,  X\n\nX = ?`, a:31}; }, () => { return {q:`O,  T,  T,  F,  F,  S,  S,  E,  X\n\nX = ?`, a:"N"}; }, () => { return {q:`M,  V,  E,  M,  J,  S,  X\n\nX = ?`, a:"U"}; }, () => { return {q:`2,  4,  8,  6,  2,  4,  8,  X\n\nX = ?`, a:6}; }, () => { return {q:`3,  9,  7,  1,  3,  9,  7,  X\n\nX = ?`, a:1}; }, () => { let sum=rand(12,18); let r1=rand(1,5), r2=rand(1,5); let c1=sum-r1-r2; let r3=rand(1,5), r4=rand(1,5); let c2=sum-r3-r4; let r5=rand(1,5), r6=rand(1,5); let c3=sum-r5-r6; return {q:`|  ${r1}  |  ${r2}  |  ${c1}  |\n|  ${r3}  |  ${r4}  |  ${c2}  |\n|  ${r5}  |  ${r6}  |  X  |\n\nX = ?`, a:c3}; }, () => { let t=[1,1,1,3,5,9,17,31,57]; let st=rand(0,3); return {q:`${t[st]},  ${t[st+1]},  ${t[st+2]},  ${t[st+3]},  ${t[st+4]},  X\n\nX = ?`, a:t[st+5]}; }, () => { return {q:`A ➔ Z\nB ➔ Y\nC ➔ X\nD ➔ X\n\nX = ?`, a:"W"}; }, () => { return {q:`1,  2,  6,  24,  120,  X\n\nX = ?`, a:720}; }, () => { return {q:`3,  1,  4,  1,  5,  9,  2,  X\n\nX = ?`, a:6}; }, () => { return {q:`2,  7,  1,  8,  2,  8,  X\n\nX = ?`, a:1}; }, () => { const f=n=>n*(n-3)/2; return {q:`四角形 ➔ ${f(4)}\n五角形 ➔ ${f(5)}\n六角形 ➔ ${f(6)}\n七角形 ➔ X\n\nX = ?`, a:f(7)}; }, () => { return {q:`R,  O,  Y,  G,  B,  I,  X\n\nX = ?`, a:"V"}; }, () => { let a=rand(2,6), b=rand(2,6), c=rand(2,6), d=rand(2,6); let mid=(a+b+c+d)/4; while(!Number.isInteger(mid)) { a=rand(2,8); b=rand(2,8); c=rand(2,8); d=rand(2,8); mid=(a+b+c+d)/4; } return {q:`|  ${a}  |  * |  ${b}  |\n|  * |  X  |  * |\n|  ${c}  |  * |  ${d}  |\n\n(周囲4つの数の平均が中央)\nX = ?`, a:mid}; }, () => { let c=[4,6,8,9,10,12,14,15,16,18]; let st=rand(0,4); return {q:`${c[st]},  ${c[st+1]},  ${c[st+2]},  ${c[st+3]},  X\n\nX = ?`, a:c[st+4]}; }, () => { return {q:`1,  6,  1,  8,  0,  3,  X\n\nX = ?`, a:3}; } ];
    let maxIdx = Math.min(patterns.length, Math.floor(5 + s / 4)); let patternIndex = Math.floor(Math.random() * maxIdx); return patterns[patternIndex]();
}

// === 電車パズル ===
let trainGrid = []; let trainSize = 3;
window.startTrainGame = function(stage) { activeStage = stage; document.getElementById('train-stage-text').innerText = activeStage; changeScreen('screen-train'); generateTrainBoard(); };
function generateTrainBoard() {
    trainSize = Math.min(8, Math.floor(3 + activeStage / 20)); const board = document.getElementById('train-board'); board.style.gridTemplateColumns = `repeat(${trainSize}, 60px)`; board.innerHTML = ''; trainGrid = [];
    let path = new Set(); let cx = 0, cy = 0; path.add(`${cx},${cy}`);
    while(cx < trainSize - 1 || cy < trainSize - 1) { if (cx === trainSize - 1) cy++; else if (cy === trainSize - 1) cx++; else Math.random() > 0.5 ? cx++ : cy++; path.add(`${cx},${cy}`); }
    const svgStraight = `<svg viewBox="0 0 100 100"><line x1="50" y1="0" x2="50" y2="100" stroke="white" stroke-width="15"/></svg>`; const svgCurve = `<svg viewBox="0 0 100 100"><path d="M 50 0 Q 50 50 100 50" fill="none" stroke="white" stroke-width="15"/></svg>`;
    for (let y = 0; y < trainSize; y++) {
        let row = [];
        for (let x = 0; x < trainSize; x++) {
            let isPath = path.has(`${x},${y}`); let type = (Math.random() > 0.5) ? 'straight' : 'curve';
            let up = path.has(`${x},${y-1}`), down = path.has(`${x},${y+1}`), left = path.has(`${x-1},${y}`), right = path.has(`${x+1},${y}`);
            if(x===0 && y===0) left = true; if(x===trainSize-1 && y===trainSize-1) right = true;
            if(isPath) { if ((up && down) || (left && right)) type = 'straight'; else type = 'curve'; }
            let tile = document.createElement('div'); tile.className = 'train-tile';
            let svgContainer = document.createElement('div'); svgContainer.className = 'train-svg-container'; svgContainer.innerHTML = (type === 'straight') ? svgStraight : svgCurve;
            let rot = Math.floor(Math.random() * 4); svgContainer.style.transform = `rotate(${rot * 90}deg)`; tile.appendChild(svgContainer);
            if (x === 0 && y === 0) { let icon = document.createElement('div'); icon.className = 'train-icon'; icon.innerText = '🚂'; tile.appendChild(icon); } else if (x === trainSize - 1 && y === trainSize - 1) { let icon = document.createElement('div'); icon.className = 'train-icon'; icon.innerText = '🚉'; tile.appendChild(icon); }
            let cellData = { el: svgContainer, type: type, rot: rot, x: x, y: y }; tile.onclick = () => { rotateTile(cellData); }; board.appendChild(tile); row.push(cellData);
        } trainGrid.push(row);
    }
}
function rotateTile(cell) { if(isTransitioning) return; cell.rot = (cell.rot + 1) % 4; cell.el.style.transform = `rotate(${cell.rot * 90}deg)`; playSE('wrong'); checkTrainWin(); }
function checkTrainWin() {
    const getPorts = (c) => { if(c.type === 'straight') return [c.rot % 2, (c.rot % 2) + 2]; if(c.type === 'curve') return [c.rot, (c.rot + 1) % 4]; return []; };
    let visited = new Set(); let queue = [{x: 0, y: 0, fromPort: 3}];
    while(queue.length > 0) {
        let curr = queue.shift(); if(curr.x < 0 || curr.x >= trainSize || curr.y < 0 || curr.y >= trainSize) continue;
        let cell = trainGrid[curr.y][curr.x]; let ports = getPorts(cell); if(!ports.includes(curr.fromPort)) continue; 
        let key = `${curr.x},${curr.y}`; if(visited.has(key)) continue; visited.add(key); let outPort = ports[0] === curr.fromPort ? ports[1] : ports[0];
        if(curr.x === trainSize-1 && curr.y === trainSize-1 && (outPort === 1 || outPort === 2)) {
            if (activeStage === saveData.trainUnlocked && activeStage < 200) saveData.trainUnlocked++;
            if (activeStage === 50) unlockTitle('train_50'); if (activeStage === 100) unlockTitle('train_100'); if (activeStage === 150) unlockTitle('train_150'); if (activeStage === 200) unlockTitle('train_200');
            showMessage("開通！全クリア！", "#4CAF50", true, () => { if(activeStage < 200) { activeStage++; startTrainGame(activeStage); } else { alert("電車パズル 全ステージクリア！"); changeScreen('screen-home'); } }); return;
        }
        if(outPort === 0) queue.push({x: curr.x, y: curr.y-1, fromPort: 2}); else if(outPort === 1) queue.push({x: curr.x+1, y: curr.y, fromPort: 3}); else if(outPort === 2) queue.push({x: curr.x, y: curr.y+1, fromPort: 0}); else if(outPort === 3) queue.push({x: curr.x-1, y: curr.y, fromPort: 1});
    }
}

// === 3D 色違い探し ===
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x111111, 0.02);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(window.innerWidth, window.innerHeight); document.getElementById('webgl-container').appendChild(renderer.domElement);
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7); scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.6); dirLight.position.set(10, 20, 10); scene.add(dirLight);
const controls = new THREE.OrbitControls(camera, renderer.domElement); controls.mouseButtons = { LEFT: THREE.MOUSE.NONE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }; controls.enableDamping = true; controls.dampingFactor = 0.05;
const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9); const group = new THREE.Group(); scene.add(group);
let cubes = [], hintActive = false, globalBaseColor, globalTargetColor, spacing = 1.0; let foundCount = 0, currentTargetCount = 0;
window.startColorGame = function(stage) { activeStage = stage; changeScreen('color-game'); generateColorStage(); };
function generateColorStage() {
    hintActive = false; while(group.children.length > 0){ const c = group.children[0]; group.remove(c); c.material.dispose(); } cubes = []; document.getElementById('color-stage-text').innerText = activeStage;
    const gridSize = Math.min(10, Math.floor(2 + (activeStage / 15))); const diffPercentage = Math.max(0.2, 25 * Math.pow(0.975, activeStage - 1)); const targetCount = Math.min(10, Math.floor(1 + (activeStage / 20)));
    const baseColor = new THREE.Color().setHSL(Math.random(), 0.5 + Math.random()*0.5, 0.3 + Math.random()*0.4);
    let baseHSL = { h: 0, s: 0, l: 0 }; baseColor.getHSL(baseHSL); let tLit = baseHSL.l + (diffPercentage/100) * (Math.random()>0.5?1:-1); const targetColor = new THREE.Color().setHSL(baseHSL.h, baseHSL.s, Math.max(0.1, Math.min(0.9, tLit)));
    const surface = []; let idx = 0;
    for(let x=0; x<gridSize; x++) for(let y=0; y<gridSize; y++) for(let z=0; z<gridSize; z++) { if (x===0||x===gridSize-1 || y===0||y===gridSize-1 || z===0||z===gridSize-1) surface.push(idx); idx++; }
    const tIdx = new Set(); while(tIdx.size < targetCount && tIdx.size < surface.length) tIdx.add(surface[Math.floor(Math.random() * surface.length)]);
    const offset = (gridSize - 1) / 2; let curIdx = 0;
    for(let x=0; x<gridSize; x++) for(let y=0; y<gridSize; y++) for(let z=0; z<gridSize; z++) {
        const isT = tIdx.has(curIdx); const mat = new THREE.MeshStandardMaterial({ color: isT?targetColor:baseColor, emissive:0x000000, emissiveIntensity:0, roughness:0.1 }); const mesh = new THREE.Mesh(geometry, mat);
        mesh.position.set((x-offset)*spacing, (y-offset)*spacing, (z-offset)*spacing); mesh.userData = { isTarget: isT, isFound: false }; group.add(mesh); cubes.push(mesh); curIdx++;
    }
    globalBaseColor = baseColor; globalTargetColor = targetColor; foundCount = 0; currentTargetCount = targetCount; document.getElementById('color-found-text').innerText = targetCount; camera.position.set(0, gridSize, gridSize * 2.5); controls.target.set(0,0,0); controls.update();
}
const raycaster = new THREE.Raycaster(); const mouse = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', (e) => {
    if (currentMode !== 'color-game' || isTransitioning || e.button !== 0) return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1; mouse.y = -(e.clientY / window.innerHeight) * 2 + 1; raycaster.setFromCamera(mouse, camera); const hits = raycaster.intersectObjects(cubes);
    if (hits.length > 0) {
        const obj = hits[0].object;
        if (obj.userData.isTarget && !obj.userData.isFound) {
            obj.userData.isFound = true; obj.material.color.copy(globalBaseColor); obj.material.emissiveIntensity = 0; foundCount++;
            if (foundCount === currentTargetCount) {
                if (activeStage === saveData.colorUnlocked && activeStage < 200) saveData.colorUnlocked++;
                if (activeStage === 50) unlockTitle('color_50'); if (activeStage === 100) unlockTitle('color_100'); if (activeStage === 150) unlockTitle('color_150'); if (activeStage === 200) unlockTitle('color_200');
                showMessage("全クリア！", "#4CAF50", true, () => { if(activeStage<200) { activeStage++; generateColorStage(); } else { alert("色違い探しクリア！"); changeScreen('screen-home'); } });
            } else { playSE('correct'); document.getElementById('color-found-text').innerText = currentTargetCount - foundCount; }
        } else if (!obj.userData.isTarget) { showMessage("不正解...", "#f44336", false, () => { if(activeStage<200) { activeStage++; generateColorStage(); } else changeScreen('screen-home'); }); }
    }
});
document.getElementById('hint-btn').addEventListener('click', () => { hintActive = true; });
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
function animate() {
    requestAnimationFrame(animate);
    if (currentMode === 'color-game' && !isTransitioning) {
        controls.update(); group.rotation.y += 0.001; group.rotation.x += 0.0005; cubes.forEach(c => { if (!c.userData.isFound) c.material.emissiveIntensity = 0; });
        if (hintActive) {
            const unfound = cubes.filter(c => c.userData.isTarget && !c.userData.isFound);
            if (unfound.length > 0) { cubes.forEach(c => { if (!c.userData.isFound && unfound.some(t => c.position.distanceTo(t.position) < spacing*2.5)) { c.material.emissive.copy(globalTargetColor); c.material.emissiveIntensity = 0.5 + 0.3 * Math.sin(Date.now() * 0.008); } }); }
        }
        renderer.render(scene, camera);
    }
}
animate();