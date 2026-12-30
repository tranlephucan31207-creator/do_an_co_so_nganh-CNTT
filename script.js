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
