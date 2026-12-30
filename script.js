// ===== 1. CẤU HÌNH CƠ BẢN =====
const ROWS = 12;
const COLS = 16;

let startPos = { r: 2, c: 2 };
let goalPos = { r: 9, c: 13 };
let walls = createEmptyMatrix();

let isRunning = false;
let isPointerDown = false;
let dragMode = null; // 'start' | 'goal' | 'wall-add' | 'wall-remove'

// Lấy các phần tử HTML
const grid1El = document.getElementById("grid1");
const grid2El = document.getElementById("grid2");
const cardBoard2 = document.getElementById("cardBoard2");
const titleBoard1 = document.getElementById("titleBoard1");
const boardsWrapper = document.getElementById("boardsWrapper");

const chkShowCosts = document.getElementById("chkShowCosts");
const speedRange = document.getElementById("speedRange");
const speedValue = document.getElementById("speedValue");

// ===== 2. KHỞI TẠO MA TRẬN & BẢN ĐỒ MẪU =====
function createEmptyMatrix() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function loadSampleMaze() {
  walls = createEmptyMatrix();
  startPos = { r: 2, c: 2 };
  goalPos = { r: 9, c: 13 };

  const sampleWalls = [
    [0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5],
    [6, 4], [6, 3], [6, 2],
    [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7],
    [3, 8], [4, 8], [5, 8], [6, 8], [7, 8], [8, 8],
    [1, 10], [2, 10], [3, 10], [4, 10], [5, 10],
    [5, 11], [5, 12], [5, 13], [5, 14],
    [8, 11], [9, 11], [10, 11]
  ];

  sampleWalls.forEach(([r, c]) => {
    walls[r][c] = 1;
  });
}

// ===== 3. VẼ LƯỚI & XỬ LÝ KÉO THẢ CHUỘT / CẢM ỨNG =====
function buildGrid(container, interactive = true) {
  container.innerHTML = "";
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.r = r;
      cell.dataset.c = c;

      if (interactive) {
        cell.addEventListener("pointerdown", (e) => onPointerDown(e, r, c));
        cell.addEventListener("pointerenter", () => onPointerEnter(r, c));
      }

      container.appendChild(cell);
    }
  }
  syncGridState(container);
}

function getCell(container, r, c) {
  return container.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
}

function syncGridState(container) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = getCell(container, r, c);
      cell.className = "cell";
      cell.innerHTML = "";

      if (r === startPos.r && c === startPos.c) {
        cell.classList.add("start");
        cell.textContent = "S";
      } else if (r === goalPos.r && c === goalPos.c) {
        cell.classList.add("goal");
        cell.textContent = "G";
      } else if (walls[r][c] === 1) {
        cell.classList.add("wall");
      }
    }
  }
}

function onPointerDown(e, r, c) {
  if (isRunning) return;
  e.preventDefault();
  isPointerDown = true;

  if (r === startPos.r && c === startPos.c) {
    dragMode = "start";
  } else if (r === goalPos.r && c === goalPos.c) {
    dragMode = "goal";
  } else {
    clearPathsOnly();
    if (walls[r][c] === 1) {
      dragMode = "wall-remove";
      walls[r][c] = 0;
    } else {
      dragMode = "wall-add";
      walls[r][c] = 1;
    }
    syncGridState(grid1El);
    syncGridState(grid2El);
  }
}

function onPointerEnter(r, c) {
  if (!isPointerDown || isRunning) return;

  if (dragMode === "start") {
    if (walls[r][c] === 0 && !(r === goalPos.r && c === goalPos.c)) {
      startPos = { r, c };
      clearPathsOnly();
    }
  } else if (dragMode === "goal") {
    if (walls[r][c] === 0 && !(r === startPos.r && c === startPos.c)) {
      goalPos = { r, c };
      clearPathsOnly();
    }
  } else if (dragMode === "wall-add") {
    if (!(r === startPos.r && c === startPos.c) && !(r === goalPos.r && c === goalPos.c)) {
      walls[r][c] = 1;
      syncGridState(grid1El);
      syncGridState(grid2El);
    }
  } else if (dragMode === "wall-remove") {
    walls[r][c] = 0;
    syncGridState(grid1El);
    syncGridState(grid2El);
  }
}

window.addEventListener("pointerup", () => {
  isPointerDown = false;
  dragMode = null;
});

// ===== 4. THUẬT TOÁN DIJKSTRA & A* (MANHATTAN HEURISTIC) =====
function manhattan(r, c) {
  return Math.abs(r - goalPos.r) + Math.abs(c - goalPos.c);
}

function runPathfinding(algorithm) {
  const key = (r, c) => `${r},${c}`;
  const dirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1] // Lên, Xuống, Trái, Phải
  ];

  const startKey = key(startPos.r, startPos.c);
  const goalKey = key(goalPos.r, goalPos.c);

  const gScore = { [startKey]: 0 };
  const parent = {};
  const openList = [{
    r: startPos.r,
    c: startPos.c,
    g: 0,
    h: algorithm === "astar" ? manhattan(startPos.r, startPos.c) : 0,
    f: algorithm === "astar" ? manhattan(startPos.r, startPos.c) : 0
  }];

  const closedSet = new Set();
  const visitedSteps = [];
  let found = false;

  while (openList.length > 0) {
    // Lấy ô có f nhỏ nhất (với Dijkstra thì h = 0 nên f = g)
    openList.sort((a, b) => a.f - b.f || a.h - b.h);
    const current = openList.shift();
    const curKey = key(current.r, current.c);

    if (closedSet.has(curKey)) continue;
    closedSet.add(curKey);
    visitedSteps.push(current);

    if (curKey === goalKey) {
      found = true;
      break;
    }

    for (const [dr, dc] of dirs) {
      const nr = current.r + dr;
      const nc = current.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
      if (walls[nr][nc] === 1) continue;

      const nKey = key(nr, nc);
      if (closedSet.has(nKey)) continue;

      const tentativeG = current.g + 1;
      if (gScore[nKey] === undefined || tentativeG < gScore[nKey]) {
        gScore[nKey] = tentativeG;
        parent[nKey] = curKey;
        const h = algorithm === "astar" ? manhattan(nr, nc) : 0;
        openList.push({ r: nr, c: nc, g: tentativeG, h, f: tentativeG + h });
      }
    }
  }

  // Truy vết đường ngắn nhất
  const path = [];
  if (found) {
    let step = goalKey;
    while (step) {
      const [r, c] = step.split(",").map(Number);
      path.unshift({ r, c });
      step = parent[step];
    }
  }

  return { found, visitedSteps, path };
}

// ===== 5. HIỂN THỊ HOẠT ẢNH & CHỈ SỐ g, h, f =====
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function renderCostBadge(cell, step, algorithm) {
  const hText = algorithm === "astar" ? `h:${step.h}` : "";
  cell.innerHTML = `
    <div class="cost-info">
      <div class="cost-top">
        <span>g:${step.g}</span>
        <span>${hText}</span>
      </div>
      <div class="cost-f">f:${step.f}</div>
    </div>
  `;
}

async function animateResult(container, result, algorithm) {
  const statPrefix = algorithm === "astar" ? "statAStar" : "statDijkstra";
  document.getElementById(`${statPrefix}Status`).textContent = "Đang chạy...";

  for (const step of result.visitedSteps) {
    const isStart = step.r === startPos.r && step.c === startPos.c;
    const isGoal = step.r === goalPos.r && step.c === goalPos.c;

    if (!isStart && !isGoal) {
      const cell = getCell(container, step.r, step.c);
      cell.classList.add("visited");
      renderCostBadge(cell, step, algorithm);
      await sleep(Number(speedRange.value));
    }
  }

  if (result.found) {
    for (const p of result.path) {
      const isStart = p.r === startPos.r && p.c === startPos.c;
      const isGoal = p.r === goalPos.r && p.c === goalPos.c;
      if (!isStart && !isGoal) {
        const cell = getCell(container, p.r, p.c);
        cell.classList.remove("visited");
        cell.classList.add("path");
        await sleep(Math.max(15, Number(speedRange.value) / 2));
      }
    }
    document.getElementById(`${statPrefix}Visited`).textContent = result.visitedSteps.length;
    document.getElementById(`${statPrefix}Path`).textContent = result.path.length - 1 + " bước";
    document.getElementById(`${statPrefix}Status`).textContent = "Hoàn thành";
  } else {
    document.getElementById(`${statPrefix}Visited`).textContent = result.visitedSteps.length;
    document.getElementById(`${statPrefix}Path`).textContent = "-";
    document.getElementById(`${statPrefix}Status`).textContent = "Không tìm thấy đường";
  }
}

function setButtonsDisabled(state) {
  document.querySelectorAll(".btn").forEach((btn) => (btn.disabled = state));
}

function clearPathsOnly() {
  syncGridState(grid1El);
  syncGridState(grid2El);
}

function resetStats() {
  ["statDijkstra", "statAStar"].forEach((prefix) => {
    document.getElementById(`${prefix}Visited`).textContent = "-";
    document.getElementById(`${prefix}Path`).textContent = "-";
    document.getElementById(`${prefix}Status`).textContent = "Chưa chạy";
  });
}

// ===== 6. GẮN SỰ KIỆN CHO CÁC NÚT BẤM =====
document.getElementById("btnDijkstra").addEventListener("click", async () => {
  if (isRunning) return;
  isRunning = true;
  setButtonsDisabled(true);

  cardBoard2.classList.add("hidden");
  boardsWrapper.classList.remove("compare-mode");
  titleBoard1.textContent = "Thuật toán Dijkstra";
  clearPathsOnly();
  resetStats();

  const res = runPathfinding("dijkstra");
  await animateResult(grid1El, res, "dijkstra");

  isRunning = false;
  setButtonsDisabled(false);
});

document.getElementById("btnAStar").addEventListener("click", async () => {
  if (isRunning) return;
  isRunning = true;
  setButtonsDisabled(true);

  cardBoard2.classList.add("hidden");
  boardsWrapper.classList.remove("compare-mode");
  titleBoard1.textContent = "Thuật toán A* (Manhattan)";
  clearPathsOnly();
  resetStats();

  const res = runPathfinding("astar");
  await animateResult(grid1El, res, "astar");

  isRunning = false;
  setButtonsDisabled(false);
});

document.getElementById("btnCompare").addEventListener("click", async () => {
  if (isRunning) return;
  isRunning = true;
  setButtonsDisabled(true);

  cardBoard2.classList.remove("hidden");
  boardsWrapper.classList.add("compare-mode");
  titleBoard1.textContent = "Thuật toán Dijkstra";
  clearPathsOnly();
  resetStats();

  const resDijkstra = runPathfinding("dijkstra");
  const resAStar = runPathfinding("astar");

  await Promise.all([
    animateResult(grid1El, resDijkstra, "dijkstra"),
    animateResult(grid2El, resAStar, "astar")
  ]);

  isRunning = false;
  setButtonsDisabled(false);
});

document.getElementById("btnSample").addEventListener("click", () => {
  loadSampleMaze();
  clearPathsOnly();
  resetStats();
});

document.getElementById("btnClearPath").addEventListener("click", () => {
  clearPathsOnly();
  resetStats();
});

document.getElementById("btnClearAll").addEventListener("click", () => {
  walls = createEmptyMatrix();
  clearPathsOnly();
  resetStats();
});

chkShowCosts.addEventListener("change", () => {
  boardsWrapper.classList.toggle("hide-costs", !chkShowCosts.checked);
});

speedRange.addEventListener("input", () => {
  speedValue.textContent = `${speedRange.value} ms`;
});

// Khởi chạy lần đầu
loadSampleMaze();
buildGrid(grid1El, true);
buildGrid(grid2El, false);
