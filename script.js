// ===== 1. CẤU HÌNH CƠ BẢN =====
const ROWS = 12;
const COLS = 16;

let startPos = { r: 2, c: 2 };
let goalPos = { r: 9, c: 13 };
let walls = createEmptyMatrix();

let isRunning = false;
let isPointerDown = false;
let dragMode = null; // 'start' | 'goal' | 'wall-add' | 'wall-remove'

