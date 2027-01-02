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
