let board, gameOver;

const boardEl = document.getElementById("board");
const treeEl = document.getElementById("tree");
const statusEl = document.getElementById("status");
const modal = document.getElementById("startModal");

window.onload = () => modal.style.display = "flex";

function startGame(){
  modal.style.display = "none";
  resetGame();
}

function resetGame(){
  board = Array(9).fill(null);
  gameOver = false;
  statusEl.textContent = "Sua vez (X)";
  treeEl.innerHTML = "";
  renderBoard();
}

function renderBoard(){
  boardEl.innerHTML = "";
  board.forEach((v,i)=>{
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.textContent = v || "";
    cell.onclick = () => playerMove(i);
    boardEl.appendChild(cell);
  });
}

function playerMove(i){
  if(board[i] || gameOver) return;
  board[i] = "X";
  renderBoard();
  if(checkEnd()) return;
  statusEl.textContent = "IA pensando...";
  setTimeout(aiMove, 500);
}

function aiMove(){
  treeEl.innerHTML = "";
  let bestScore = -Infinity;
  let bestMove = null;

  getAvailable(board).forEach(i=>{
    const newBoard = [...board];
    newBoard[i] = "O";
    const score = minimax(newBoard, false);

    const mini = createMiniBoard(newBoard, score);
    if(score > bestScore){
      bestScore = score;
      bestMove = i;
      mini.classList.add("best");
    }
    treeEl.appendChild(mini);
  });

  board[bestMove] = "O";
  renderBoard();
  checkEnd();
}

function createMiniBoard(b, score){
  const mini = document.createElement("div");
  mini.className = "mini-board " + (score === 1 ? "win" : score === 0 ? "draw" : "lose");

  b.forEach(v=>{
    const c = document.createElement("div");
    c.className = "mini-cell";
    c.textContent = v || "";
    mini.appendChild(c);
  });

  return mini;
}

function minimax(b, isMax){
  const result = checkWinner(b);
  if(result !== null) return result;

  if(isMax){
    let best = -Infinity;
    getAvailable(b).forEach(i=>{
      b[i] = "O";
      best = Math.max(best, minimax(b, false));
      b[i] = null;
    });
    return best;
  } else {
    let best = Infinity;
    getAvailable(b).forEach(i=>{
      b[i] = "X";
      best = Math.min(best, minimax(b, true));
      b[i] = null;
    });
    return best;
  }
}

function checkWinner(b){
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  for(let [a,c,d] of wins){
    if(b[a] && b[a] === b[c] && b[a] === b[d])
      return b[a] === "O" ? 1 : -1;
  }
  return b.includes(null) ? null : 0;
}

function checkEnd(){
  const r = checkWinner(board);
  if(r === null){
    statusEl.textContent = "Sua vez (X)";
    return false;
  }
  gameOver = true;
  statusEl.textContent =
    r === 1 ? "IA venceu" :
    r === -1 ? "Você venceu" :
    "Empate";
  return true;
}

function getAvailable(b){
  return b.map((v,i)=>v ? null : i).filter(v=>v !== null);
}