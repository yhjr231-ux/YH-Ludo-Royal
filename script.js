 // Exact Pin SVG Generator matching Ludo King tokens
        const PIN_COLORS = {
            green:  { fill: '#0b6e0b', highlight: '#45b845' },
            yellow: { fill: '#f0df00', highlight: '#fff875' },
            red:    { fill: '#e60000', highlight: '#ff6666' },
            blue:   { fill: '#1690e8', highlight: '#70c4ff' }
        };

        
function getPinSVG(color, sizeClass = "") {
    const c = PIN_COLORS[color];

    if (!c) return "";

    return `
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 40 54"
            width="100%"
            height="100%"
            style="display:block; width:100%; height:100%; overflow:visible;"
        >
            <path
                d="M20 2 C9.5 2 2 9.5 2 19.5 C2 31.5 20 51 20 51 C20 51 38 31.5 38 19.5 C38 9.5 30.5 2 20 2 Z"
                fill="#e6e6e6"
                stroke="#111111"
                stroke-width="2.4"
                stroke-linejoin="round"
            />
            <circle
                cx="20" cy="19.5" r="10.5"
                fill="${c.fill}"
                stroke="#111111"
                stroke-width="1.8"
            />
            <ellipse
                cx="16.5" cy="15.5" rx="3.2" ry="2"
                transform="rotate(-30 16.5 15.5)"
                fill="${c.highlight}"
                opacity="0.8"
            />
        </svg>
    `;
}


        // Inject dock pin icons
        ['green', 'yellow', 'red', 'blue'].forEach(c => {
            document.getElementById(`icon-${c}`).innerHTML = getPinSVG(c);
        });

        // 52-Step Outer Track (Clockwise starting from Red's start square at [13,6])
        const MAIN_TRACK = [
            [13,6], [12,6], [11,6], [10,6], [9,6],
            [8,5], [8,4], [8,3], [8,2], [8,1], [8,0],
            [7,0],
            [6,0], [6,1], [6,2], [6,3], [6,4], [6,5],
            [5,6], [4,6], [3,6], [2,6], [1,6], [0,6],
            [0,7],
            [0,8], [1,8], [2,8], [3,8], [4,8], [5,8],
            [6,9], [6,10], [6,11], [6,12], [6,13], [6,14],
            [7,14],
            [8,14], [8,13], [8,12], [8,11], [8,10], [8,9],
            [9,8], [10,8], [11,8], [12,8], [13,8], [14,8],
            [14,7],
            [14,6]
        ];

        const HOME_STRETCHES = {
            red:    [[13,7], [12,7], [11,7], [10,7], [9,7], [8,7]],
            green:  [[7,1], [7,2], [7,3], [7,4], [7,5], [7,6]],
            yellow: [[1,7], [2,7], [3,7], [4,7], [5,7], [6,7]],
            blue:   [[7,13], [7,12], [7,11], [7,10], [7,9], [7,8]]
        };

        const START_OFFSET = { red: 0, green: 13, yellow: 26, blue: 39 };
        // All 8 safe squares (4 colored start squares + 4 star squares)
        const SAFE_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
        const STAR_COORDS = new Set(['8,2', '2,6', '6,12', '12,8']);

        // Build 15x15 Grid matching exact reference board
        function buildBoardGrid() {
            const grid = document.getElementById('boardGrid');
            grid.innerHTML = '';

            for (let r = 0; r < 15; r++) {
                for (let c = 0; c < 15; c++) {
                    const cell = document.createElement('div');
                    cell.className = 'cell';
                    cell.id = `cell-${r}-${c}`;

                    // Colored start squares & home columns
                    if ((r === 13 && c === 6) || (r >= 9 && r <= 13 && c === 7)) cell.classList.add('bg-ludo-red');
                    if ((r === 6 && c === 1) || (r === 7 && c >= 1 && c <= 5)) cell.classList.add('bg-ludo-green');
                    if ((r === 1 && c === 8) || (r >= 1 && r <= 5 && c === 7)) cell.classList.add('bg-ludo-yellow');
                    if ((r === 8 && c === 13) || (r === 7 && c >= 9 && c <= 13)) cell.classList.add('bg-ludo-blue');

                    // Hollow Outlined Stars
                    if (STAR_COORDS.has(`${r},${c}`)) {
                        cell.innerHTML = `
                            <svg viewBox="0 0 24 24" class="w-[72%] h-[72%]">
                                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                                         fill="none" stroke="#111111" stroke-width="1.6" stroke-linejoin="round"/>
                            </svg>
                        `;
                    }

                    grid.appendChild(cell);
                }
            }
        }

        // Dice 3D Cube Rendering (6 faces) - Static per player slot
        const DICE_LAYOUTS = {
            1: [4],
            2: [0, 8],
            3: [0, 4, 8],
            4: [0, 2, 6, 8],
            5: [0, 2, 4, 6, 8],
            6: [0, 2, 3, 5, 6, 8]
        };

        const DICE_FACE_ROTATION = {
            1: { x: 0,   y: 0 },
            2: { x: 0,   y: -90 },
            3: { x: 0,   y: -180 },
            4: { x: 0,   y: 90 },
            5: { x: -90, y: 0 },
            6: { x: 90,  y: 0 }
        };

        function renderDicePips(faceEl, val) {
            if (!faceEl) return;
            const active = DICE_LAYOUTS[val] || DICE_LAYOUTS[1];
            faceEl.innerHTML = '';
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                if (active.includes(i)) {
                    const pip = document.createElement('div');
                    pip.className = val === 1 ? 'pip pip-red' : 'pip';
                    cell.appendChild(pip);
                }
                faceEl.appendChild(cell);
            }
        }

        function buildDiceCubeForSlot(color) {
    const slot = document.getElementById(`dice-slot-${color}`);
    if (!slot) return null;

    let dice = slot.querySelector('.dice-cube');

    if (!dice) {
        dice = document.createElement('div');
        dice.id = `dice-${color}`;
        dice.className = 'dice-cube';
        dice.onclick = handleDiceClick;

        for (let faceVal = 1; faceVal <= 6; faceVal++) {
            const face = document.createElement('div');
            face.className = `dice-face dice-face-${faceVal}`;
            renderDicePips(face, faceVal);
            dice.appendChild(face);
        }
    }

    // تأكيد وجود المكعب داخل خانته الصحيحة
    if (!slot.contains(dice)) {
        slot.appendChild(dice);
    }

    return dice;
}

        function buildDiceCube() {
            ['red', 'green', 'yellow', 'blue'].forEach(c => buildDiceCubeForSlot(c));
        }

        function ensureDiceVisible(targetColor) {
    const color = targetColor ||
        gameState.activeColors[gameState.turnIndex] ||
        'red';

    let activeCube = null;

    ['red', 'green', 'yellow', 'blue'].forEach(c => {
        const slot = document.getElementById(`dice-slot-${c}`);
        const dock = document.getElementById(`dock-${c}`);

        if (!slot || !dock) return;

        const dice = buildDiceCubeForSlot(c);
        if (!dice) return;

        if (c === color) {
            activeCube = dice;

            // إظهار خانة اللاعب صاحب الدور
            slot.style.display = 'flex';
            slot.style.visibility = 'visible';
            slot.style.opacity = '1';

            // إظهار مكعب النرد
            dice.classList.add('active-dice');
            dice.style.display = 'block';
            dice.style.visibility = 'visible';
            dice.style.opacity = '1';
            dice.style.pointerEvents = 'auto';
            dice.style.zIndex = '25';

        } else {
            // إخفاء مكعبات اللاعبين الآخرين فقط
            dice.classList.remove(
                'active-dice',
                'can-roll',
                'rolling'
            );

            dice.style.display = 'none';
            dice.style.visibility = 'hidden';
            dice.style.pointerEvents = 'none';
        }
    });

    return activeCube;
}

        function renderDiceFace(val) {
    const currentColor =
        (gameState.activeColors &&
         gameState.activeColors[gameState.turnIndex]) || 'red';

    const dice = ensureDiceVisible(currentColor);
    if (!dice) return;

    const safeVal = (val >= 1 && val <= 6) ? val : 1;

    const rot = DICE_FACE_ROTATION[safeVal] ||
                DICE_FACE_ROTATION[1];

    const faces = dice.querySelectorAll('.dice-face');

    faces.forEach((faceEl, idx) => {
        const faceNum = idx + 1;

        // كل وجه يحتفظ بعدد النقاط الخاص به
        renderDicePips(faceEl, faceNum);

        // إلغاء نظام إظهار وجه واحد فقط
        faceEl.classList.remove('current-face');
    });

    // تدوير المكعب لإظهار نتيجة النرد
    dice.style.setProperty('--face-rot-x', `${rot.x}deg`);
    dice.style.setProperty('--face-rot-y', `${rot.y}deg`);

    dice.style.transform =
        `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`;
}

        // Game Setup & State
        let setupConfig = {
    type: 'ai',
    count: 4,
    mode: 'classic',
    playerColor: 'red'
};
        let gameState = {
            activeColors: ['red', 'green', 'yellow', 'blue'],
            aiColors: new Set(['green', 'yellow', 'blue']),
            isTeamMode: false,
            turnIndex: 0,
            diceValue: 1,
            phase: 'ROLL', // ROLL, MOVE, ANIMATING, OVER
            consecutiveSixes: 0,
            winners: [],
            teamWinners: [],
            tokens: {}
        };

        // Team Definitions: Team A = Red & Yellow (diagonally opposite), Team B = Green & Blue (diagonally opposite)
        const TEAMS = {
            red: 'A',
            yellow: 'A',
            green: 'B',
            blue: 'B'
        };

        const TEAM_PARTNER = {
            red: 'yellow',
            yellow: 'red',
            green: 'blue',
            blue: 'green'
        };

        function areAllies(c1, c2) {
            if (c1 === c2) return true;
            return gameState.isTeamMode && TEAMS[c1] === TEAMS[c2];
        }
function isTeamCompleted(team) {
    const requiredToWin = setupConfig.mode === 'quick' ? 1 : 4;

    return ['red', 'green', 'yellow', 'blue']
        .filter(color => TEAMS[color] === team)
        .every(color =>
            gameState.tokens[color] &&
            gameState.tokens[color].filter(t => t.step === 56).length >= requiredToWin
        );
}
        
function selectSetupType(t) {
    setupConfig.type = t;

    document.getElementById('btn-type-ai').className = t === 'ai'
        ? 'py-3 rounded-2xl text-sm font-bold bg-[#d4af37] text-[#0c2342] border border-[#fff3a8] shadow-lg transition hover:scale-[1.02]'
        : 'py-3 rounded-2xl text-sm font-bold bg-[#0c2342]/65 backdrop-blur-sm text-white border border-white/25 hover:border-[#ffd700]/60 transition hover:scale-[1.02]';

    document.getElementById('btn-type-local').className = t === 'local'
        ? 'py-3 rounded-2xl text-sm font-bold bg-[#d4af37] text-[#0c2342] border border-[#fff3a8] shadow-lg transition hover:scale-[1.02]'
        : 'py-3 rounded-2xl text-sm font-bold bg-[#0c2342]/65 backdrop-blur-sm text-white border border-white/25 hover:border-[#ffd700]/60 transition hover:scale-[1.02]';

    // إظهار اختيار اللون ضد الكمبيوتر فقط
    const colorSection = document.getElementById('playerColorSection');

    if (colorSection) {
        colorSection.classList.toggle('hidden', t !== 'ai');
    }
}


function selectPlayerColor(color) {
    setupConfig.playerColor = color;

    const colors = ['red', 'green', 'yellow', 'blue'];

    colors.forEach(c => {
        const btn = document.getElementById(`btn-color-${c}`);
        const piece = document.getElementById(`color-piece-${c}`);

        if (piece) {
            piece.innerHTML = getPinSVG(c);
        }

        if (btn) {
            btn.classList.toggle('selected', c === color);
        }
    });
}

        function selectSetupCount(c) {
            setupConfig.count = c;
            [2, 3, 4, 'team'].forEach(opt => {
                document.getElementById(`btn-count-${opt}`).className = c === opt
                    ? 'py-3 rounded-2xl text-xs sm:text-sm font-bold bg-[#d4af37] text-[#0c2342] border border-[#fff3a8] shadow-lg transition hover:scale-[1.02]'
                    : 'py-3 rounded-2xl text-xs sm:text-sm font-bold bg-[#0c2342]/65 backdrop-blur-sm text-white border border-white/25 hover:border-[#ffd700]/60 transition hover:scale-[1.02]';
            });
        }

        function selectSetupMode(m) {
            setupConfig.mode = m;
            document.getElementById('btn-mode-classic').className = m === 'classic'
                ? 'py-3 rounded-2xl text-sm font-bold bg-[#d4af37] text-[#0c2342] border border-[#fff3a8] shadow-lg transition hover:scale-[1.02]'
                : 'py-3 rounded-2xl text-sm font-bold bg-[#0c2342]/65 backdrop-blur-sm text-white border border-white/25 hover:border-[#ffd700]/60 transition hover:scale-[1.02]';
            document.getElementById('btn-mode-quick').className = m === 'quick'
                ? 'py-3 rounded-2xl text-sm font-bold bg-[#d4af37] text-[#0c2342] border border-[#fff3a8] shadow-lg transition hover:scale-[1.02]'
                : 'py-3 rounded-2xl text-sm font-bold bg-[#0c2342]/65 backdrop-blur-sm text-white border border-white/25 hover:border-[#ffd700]/60 transition hover:scale-[1.02]';
        }

       
function openSetupModal() {
    document.getElementById('winModal').classList.add('hidden');
    document.getElementById('gameShell').classList.add('hidden');
    document.getElementById('setupModal').classList.remove('hidden');

    // عرض قطع اللودو الحقيقية في اختيار اللون
    ['red', 'green', 'yellow', 'blue'].forEach(color => {
        const piece = document.getElementById(`color-piece-${color}`);

        if (piece) {
            piece.innerHTML = getPinSVG(color);
        }
    });

    // إظهار اختيار اللون حسب نوع اللعب
    const colorSection = document.getElementById('playerColorSection');

    if (colorSection) {
        colorSection.classList.toggle('hidden', setupConfig.type !== 'ai');
    }
}


        // Sound Synthesizer (Web Audio API)
        let audioCtx = null;
        // YH LUDO ROYAL - Background Music
let musicTimer = null;
let musicPlaying = false;
let musicNoteIndex = 0;

const musicNotes = [
    392, 440, 523, 440,
    392, 494, 587, 494,
    349, 440, 523, 440,
    330, 392, 494, 392
];

async function startBackgroundMusic() {
    if (musicPlaying) return;

    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioCtx.state === 'suspended') {
            await audioCtx.resume();
        }

        if (audioCtx.state !== 'running') return;

        musicPlaying = true;
        musicNoteIndex = 0;

        musicTimer = setInterval(() => {
            if (!musicPlaying) return;

            const note = musicNotes[musicNoteIndex];

            playTone(note, 0.32, 'triangle', 0.10);

            musicNoteIndex =
                (musicNoteIndex + 1) % musicNotes.length;

        }, 380);

    } catch (e) {
        console.log('Music playback blocked:', e);
    }
}
function stopBackgroundMusic() {
    musicPlaying = false;

    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
}

function playVictorySound() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const melody = [
        [523.25, 0.00, 0.22],
        [659.25, 0.18, 0.22],
        [783.99, 0.36, 0.28],
        [1046.50, 0.62, 0.55],
        [783.99, 1.05, 0.20],
        [1046.50, 1.25, 0.75]
    ];

    melody.forEach(([frequency, delay, duration]) => {
        setTimeout(() => {
            playTone(frequency, duration, 'triangle', 0.13);
        }, delay * 1000);
    });
}

        function playTone(freq, duration, type = 'sine', vol = 0.08) {
            try {
                if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
                gain.gain.setValueAtTime(vol, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + duration);
            } catch (e) {}
        }

        function startNewGame() {
            document.getElementById('setupModal').classList.add('hidden');
            document.getElementById('winModal').classList.add('hidden');
            document.getElementById('gameShell').classList.remove('hidden');

            gameState.isTeamMode = (setupConfig.count === 'team');
            gameState.winners = [];
            gameState.teamWinners = [];
            document.querySelectorAll('.crown-overlay').forEach(el => el.remove());

            if (setupConfig.count === 2) {
                gameState.activeColors = ['red', 'yellow'];
            } else if (setupConfig.count === 3) {
                gameState.activeColors = ['red', 'green', 'yellow'];
            } else {
                gameState.activeColors = ['red', 'green', 'yellow', 'blue'];
            }

            ['red', 'green', 'yellow', 'blue'].forEach(color => {
                const dock = document.getElementById(`dock-${color}`);
                const badge = document.getElementById(`badge-${color}`);

                if (gameState.activeColors.includes(color)) {
                    dock.classList.remove('inactive-slot');
                } else {
                    dock.classList.add('inactive-slot');
                }

                if (gameState.isTeamMode) {
                    const team = TEAMS[color];
                    badge.textContent = `الفرقة ${team}`;
                    badge.classList.remove('hidden', 'team-b');
                    if (team === 'B') badge.classList.add('team-b');
                } else {
                    badge.classList.add('hidden');
                }
            });

            
gameState.aiColors.clear();

if (setupConfig.type === 'ai') {
    gameState.activeColors.forEach(c => {
        if (c !== setupConfig.playerColor) {
            gameState.aiColors.add(c);
        }
    });
}


            gameState.turnIndex = setupConfig.type === 'ai'
    ? gameState.activeColors.indexOf(setupConfig.playerColor)
    : 0;
            gameState.phase = 'ROLL';
            gameState.consecutiveSixes = 0;
                     Object.values(diceHistory).forEach(history => {
                history.rollsSinceSix = 0;
                history.lastRoll = null;
            });
            gameState.tokens = {};

            ['red', 'green', 'yellow', 'blue'].forEach(color => {
                const active = gameState.activeColors.includes(color);
                gameState.tokens[color] = [];
                if (!active) return;

                for (let i = 0; i < 4; i++) {
                    const initialStep = (setupConfig.mode === 'quick' && i === 0) ? 0 : -1;
                    gameState.tokens[color].push({ id: i, color, step: initialStep });
                }
            });

            buildDiceCube();
            createTokenElements();
            updateTurnUI();
            renderDiceFace(1);
            requestAnimationFrame(() => renderAllTokens());
        }

        function createTokenElements() {
            const layer = document.getElementById('tokensLayer');
            layer.innerHTML = '';

            gameState.activeColors.forEach(color => {
                gameState.tokens[color].forEach(token => {
                    const el = document.createElement('div');
                    el.id = `token-${color}-${token.id}`;
                    el.className = 'pin-token';
                    el.innerHTML = getPinSVG(color);
                    el.onclick = () => handleTokenClick(color, token.id);
                    layer.appendChild(el);
                });
            });
        }

        function getRawGridCoords(color, token) {
            if (token.step >= 0 && token.step <= 50) {
                const globalIdx = (START_OFFSET[color] + token.step) % 52;
                return [...MAIN_TRACK[globalIdx]];
            }
            const homeIdx = Math.min(token.step - 51, 5);
            return [...HOME_STRETCHES[color][homeIdx]];
        }

        function renderAllTokens() {
            const boardEl = document.querySelector('.board-frame');
            const boardRect = boardEl ? boardEl.getBoundingClientRect() : null;
            const cellGroups = {};

            gameState.activeColors.forEach(color => {
                if (!gameState.tokens[color]) return;
                gameState.tokens[color].forEach(token => {
                    if (token.step === -1) return;
                    const [r, c] = getRawGridCoords(color, token);
                    const key = `${r},${c}`;
                    if (!cellGroups[key]) cellGroups[key] = [];
                    cellGroups[key].push(token);
                });
            });

            gameState.activeColors.forEach(color => {
                if (!gameState.tokens[color]) return;
                const baseRings = document.querySelectorAll(`#base-${color} .base-ring`);
                gameState.tokens[color].forEach(token => {
                    const el = document.getElementById(`token-${color}-${token.id}`);
                    if (!el) return;

                    let topPct, leftPct;
                    let scale = 1;

                    if (token.step === -1 && boardRect && boardRect.width > 0 && baseRings[token.id]) {
                    
const ringRect = baseRings[token.id].getBoundingClientRect();

const targetX = ringRect.left + ringRect.width / 2;
const targetY = ringRect.top + ringRect.height / 2;

// أبعاد عنصر القطعة
const tokenWidth = el.offsetWidth;
const tokenHeight = el.offsetHeight;

// حساب حجم رسم SVG الفعلي داخل العنصر
const svgScale = Math.min(tokenWidth / 40, tokenHeight / 54);
const renderedHeight = 54 * svgScale;

// الفراغ الناتج عن اختلاف نسبة أبعاد SVG عن العنصر
const svgTopOffset = (tokenHeight - renderedHeight) / 2;

// موضع مركز الدائرة الملونة داخل العنصر
// مكان سنّ القطعة السفلي داخل SVG
const pinTipOffsetY = svgTopOffset + (51 * svgScale);

// تحريك العنصر بحيث سنّ القطعة يقع في مركز الحلقة
const elementCenterX = targetX;
const elementCenterY = targetY + (tokenHeight / 2) - pinTipOffsetY + (tokenHeight * 0.12);

leftPct = ((elementCenterX - boardRect.left) / boardRect.width) * 100;
topPct = ((elementCenterY - boardRect.top) / boardRect.height) * 100;

leftPct = ((elementCenterX - boardRect.left) / boardRect.width) * 100;
topPct = ((elementCenterY - boardRect.top) / boardRect.height) * 100;

                    } else {
                        const [r, c] = getRawGridCoords(color, token);
                        const cellEl = document.getElementById(`cell-${r}-${c}`);
                        const key = `${r},${c}`;
                        const group = cellGroups[key];

                       let offsetX = 0;
let offsetY = 0;

if (group && group.length > 1) {
    const idx = group.indexOf(token);
    const count = group.length;

    scale = count >= 3 ? 0.78 : 0.88;

    const layouts = {
    2: [
        [-0.20, 0],
        [0.20, 0]
    ],
    3: [
        [0, -0.18],
        [-0.20, 0.18],
        [0.20, 0.18]
    ],
    4: [
        [-0.20, -0.18],
        [0.20, -0.18],
        [-0.20, 0.18],
        [0.20, 0.18]
    ]
};
    const position = layouts[Math.min(count, 4)][idx];

    offsetX = position[0];
    offsetY = position[1];
}

                       if (boardRect && boardRect.width > 0 && cellEl) {
    const cellRect = cellEl.getBoundingClientRect();

    const centerX = (cellRect.left - boardRect.left) + (cellRect.width / 2);

// وضع القطعة في النصف السفلي من الخلية
const centerY = (cellRect.top - boardRect.top) + (cellRect.height * 0.15);

leftPct = (centerX / boardRect.width) * 100;
topPct = (centerY / boardRect.height) * 100;

// توزيع القطع المتجمعة
leftPct += (offsetX * cellRect.width / boardRect.width) * 100;
topPct += (offsetY * cellRect.height / boardRect.height) * 100;
} else {
    topPct = ((r + 0.5 + offsetY) / 15) * 100;
    leftPct = ((c + 0.5 + offsetX) / 15) * 100;
}
                    }

                    el.style.top = `${topPct}%`;
                    el.style.left = `${leftPct}%`;
                    
                    el.style.transform = `translate(-50%, -50%) scale(${scale})`;
                
                    el.style.zIndex = token.step === 56 ? 6 : (token.step === -1 ? 15 : 20 + token.id);
                });
            });
        }

        function updateTurnUI() {
            const currentColor = gameState.activeColors[gameState.turnIndex];

            ['red', 'green', 'yellow', 'blue'].forEach(color => {
                const dock = document.getElementById(`dock-${color}`);
                if (color === currentColor) {
                    dock.classList.add('active-turn');
                } else {
                    dock.classList.remove('active-turn');
                }
            });

            const dice = ensureDiceVisible(currentColor);
            if (dice) {
                dice.classList.remove('rolling', 'can-roll');
            }
            renderDiceFace(1);

            const isHumanTurn = !gameState.aiColors.has(currentColor);
            if (dice && gameState.phase === 'ROLL' && isHumanTurn) {
                void dice.offsetWidth;
                dice.classList.add('can-roll');
            }

            if (gameState.phase === 'ROLL' && gameState.aiColors.has(currentColor)) {
                setTimeout(() => {
                    if (gameState.phase === 'ROLL' && gameState.activeColors[gameState.turnIndex] === currentColor) {
                        rollDice();
                    }
                }, 480);
            }
        }

        function handleDiceClick() {
            const currentColor = gameState.activeColors[gameState.turnIndex];
            if (gameState.phase !== 'ROLL') return;
            if (gameState.aiColors.has(currentColor)) return;
            rollDice();
        }

        function getValidTokensForColor(color, roll) {
            return gameState.tokens[color].filter(token => {
                if (token.step === -1) return roll === 6;
                if (token.step === 56) return false;
                return (token.step + roll) <= 56;
            });
        }

        function getControlledColor(turnColor) {
            if (!gameState.isTeamMode) return turnColor;
            const ownFinished = gameState.tokens[turnColor].every(t => t.step === 56);
            if (ownFinished) {
                return TEAM_PARTNER[turnColor];
            }
            return turnColor;
        }

        function getValidTokens(turnColor, roll) {
            const targetColor = getControlledColor(turnColor);
            return getValidTokensForColor(targetColor, roll);
        }

        function rollDice() {
            function playDiceRollSound() {
    const notes = [260, 340, 430, 550, 680];

    notes.forEach((freq, i) => {
        setTimeout(() => {
            playTone(freq, 0.07, 'triangle', 0.045);
        }, i * 65);
    });
}
            if (gameState.phase !== 'ROLL') return;
            gameState.phase = 'ANIMATING';

            const currentColor = gameState.activeColors[gameState.turnIndex];
            const dice = ensureDiceVisible(currentColor);
            try {
                if (dice) {
                    dice.classList.remove('can-roll', 'rolling');
                    void dice.offsetWidth;
                    dice.classList.add('rolling');
                    const faces = dice.querySelectorAll('.dice-face');
                    faces.forEach((f, i) => {
                        if (i > 0) f.classList.add('current-face');
                    });
                }
                playDiceRollSound();

                setTimeout(() => {
                    try {
                        if (dice) {
                            dice.classList.remove('rolling');
                        }
                        finalizeDiceRoll();
                    } catch (e) {
                        console.error(e);
                        gameState.phase = 'ROLL';
                        updateTurnUI();
                    }
                }, 430);
            } catch (e) {
                console.error(e);
                gameState.phase = 'ROLL';
                updateTurnUI();
            }
        }
const diceHistory = {
    red:    { rollsSinceSix: 0, lastRoll: null },
    green:  { rollsSinceSix: 0, lastRoll: null },
    yellow: { rollsSinceSix: 0, lastRoll: null },
    blue:   { rollsSinceSix: 0, lastRoll: null }
};
function generateBalancedDiceRoll(color) {
    const history = diceHistory[color];

    const weights = [10, 10, 10, 10, 10, 10];
       if (color === 'yellow') {
        weights[5] = 7.8;
    }
             if (color === 'green') {
                weights[5] = 11;
            }
             if (color === 'red') {
                weights[5] = 9.4;
            }
            if (history.lastRoll === 6) {
    weights[5] *= 0.55;
}
 if (history.rollsSinceSix >= 5) {
    const pityBonus = Math.min(
        (history.rollsSinceSix - 4) * 1.5,
        9
    );

    weights[5] += pityBonus;
}
             if (gameState.consecutiveSixes >= 2) {
                weights[5] = 0;
            }
 const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let random = Math.random() * totalWeight;
  let roll = 1;

    for (let i = 0; i < weights.length; i++) {
        random -= weights[i];

        if (random <= 0) {
            roll = i + 1;
            break;
        }
    }
             if (roll === 6) {
                history.rollsSinceSix = 0;
            } else {
                history.rollsSinceSix++;
            }

            history.lastRoll = roll;
  return roll;
}
        

        function finalizeDiceRoll() {
            const currentColor = gameState.activeColors[gameState.turnIndex];
            const roll = generateBalancedDiceRoll(currentColor);
            gameState.diceValue = roll;
            renderDiceFace(roll);
            playTone(roll === 6 ? 660 : 440, 0.14, 'sine');

            if (roll === 6) {
                gameState.consecutiveSixes++;
                if (gameState.consecutiveSixes >= 3) {
                    gameState.consecutiveSixes = 0;
                    setTimeout(() => advanceTurn(), 650);
                    return;
                }
            } else {
                gameState.consecutiveSixes = 0;
            }

            const validTokens = getValidTokens(currentColor, roll);

            if (validTokens.length === 0) {
                setTimeout(() => advanceTurn(), 700);
                return;
            }

            gameState.phase = 'MOVE';
            const controlledColor = getControlledColor(currentColor);

            if (gameState.aiColors.has(currentColor)) {
                setTimeout(() => {
                    const chosen = chooseBestAIMove(controlledColor, validTokens, roll);
                    executeMove(chosen, roll);
                }, 460);
            } else {
                if (validTokens.length === 1) {
                    setTimeout(() => executeMove(validTokens[0], roll), 280);
                } else {
                    validTokens.forEach(t => {
                        const el = document.getElementById(`token-${controlledColor}-${t.id}`);
                        if (el) el.classList.add('playable');
                    });
                }
            }
        }

        function handleTokenClick(color, id) {
            const currentColor = gameState.activeColors[gameState.turnIndex];
            const controlledColor = getControlledColor(currentColor);
            if (gameState.phase !== 'MOVE' || color !== controlledColor || gameState.aiColors.has(currentColor)) return;

            const token = gameState.tokens[color][id];
            const valid = getValidTokens(currentColor, gameState.diceValue);
            if (!valid.some(t => t.id === id)) return;

            executeMove(token, gameState.diceValue);
        }

        async function retreatTokenToBase(oppToken) {
            const el = document.getElementById(`token-${oppToken.color}-${oppToken.id}`);
            if (el) el.classList.add('retreating');

            while (oppToken.step > 0) {
                oppToken.step -= 2;
                if (oppToken.step < 0) oppToken.step = 0;
                playTone(280 + (oppToken.step * 3), 0.025, 'sawtooth', 0.04);
                renderAllTokens();
                await sleep(28);
            }

            oppToken.step = -1;
            if (el) el.classList.remove('retreating');
            renderAllTokens();
            await sleep(55);
        }

// =================================
// ROYAL VICTORY RANKING SYSTEM
// =================================

const COLOR_NAMES_AR = {
    red: 'الأحمر',
    green: 'الأخضر',
    yellow: 'الأصفر',
    blue: 'الأزرق'
};

const RANK_MEDALS = ['🥇', '🥈', '🥉'];

function renderWinnerRanking(ranking) {
    const warning = document.getElementById('winnerWarningText');

if (warning) {
    warning.textContent = gameState.isTeamMode
        ? 'لو فرقة محمد الفار هي اللي كسبت، يبقى كان بيغش وخلي زميله يغش معاه، فاحذروا! 😂'
        : 'لو محمد الفار هو اللي كسب، يبقى كان بيغش في اللعبة، ومتخليهوش يلعب تاني! 😂';
}
    const container = document.getElementById('winnerRanking');
    if (!container) return;

    container.innerHTML = '';

    ranking.forEach((entry, index) => {
        const rank = index + 1;
        const isFirst = rank === 1;

        const row = document.createElement('div');

        row.className = `
            flex items-center justify-between gap-2
            rounded-xl px-3 py-3
            border
            ${isFirst
                ? 'bg-[#a77b16]/25 border-[#f5d46b]'
                : 'bg-[#0a203b]/80 border-white/10'}
        `;

        const medal = RANK_MEDALS[index] || `#${rank}`;

        const names = entry.colors
            .map(color => COLOR_NAMES_AR[color])
            .join(' + ');

        const icons = entry.colors
            .map(color => getPinSVG(color, 'w-7 h-9'))
            .join('');

        row.innerHTML = `
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-xl">${medal}</span>
                <div class="flex flex-col text-right min-w-0">
                    <span class="font-extrabold text-sm ${isFirst ? 'text-[#ffdf72]' : 'text-white'}">
                        ${entry.label || names}
                    </span>
                    <span class="text-[10px] text-white/50">
                        المركز ${rank}
                    </span>
                </div>
            </div>

            <div class="flex items-center gap-1 shrink-0">
                ${icons}
            </div>
        `;

        container.appendChild(row);
    });
}

        async function executeMove(token, roll) {
            gameState.phase = 'ANIMATING';
            document.querySelectorAll('.pin-token').forEach(el => el.classList.remove('playable'));

            let bonusTurn = (roll === 6);

            if (token.step === -1 && roll === 6) {
                token.step = 0;
                playTone(540, 0.12);
                renderAllTokens();
                await sleep(280);
            } else {
                for (let s = 0; s < roll; s++) {
                    token.step++;
                    playTone(380 + (s * 35), 0.06);
                    renderAllTokens();
                    await sleep(240);
                }
            }

            if (token.step === 56) {
                bonusTurn = true;
                playTone(780, 0.25, 'triangle');
            }

            // Flash Star cell in the token's color when landing on a star square
            if (token.step >= 0 && token.step <= 50) {
                const [sr, sc] = getRawGridCoords(token.color, token);
                if (STAR_COORDS.has(`${sr},${sc}`)) {
                    flashStarCell(sr, sc, token.color);
                }

                // Check capture on outer track with safe squares & blockade protection
                const targetGlobal = (START_OFFSET[token.color] + token.step) % 52;
                if (!SAFE_INDICES.has(targetGlobal)) {
                    const opponentsHere = [];
                    gameState.activeColors.forEach(otherColor => {
                        if (areAllies(token.color, otherColor)) return;
                        gameState.tokens[otherColor].forEach(ot => {
                            if (ot.step >= 0 && ot.step <= 50) {
                                if ((START_OFFSET[otherColor] + ot.step) % 52 === targetGlobal) {
                                    opponentsHere.push(ot);
                                }
                            }
                        });
                    });
                    if (opponentsHere.length === 1) {
                        bonusTurn = true;
                        await retreatTokenToBase(opponentsHere[0]);
                    }
                }
            }

            // Check Win / Crown Ranking Condition
            const requiredToWin = setupConfig.mode === 'quick' ? 1 : 4;
            let gameEnded = false;

            if (gameState.isTeamMode) {
    const team = TEAMS[token.color];

    if (isTeamCompleted(team) && !gameState.teamWinners.includes(team)) {
        gameState.teamWinners.push(team);

        const rank = gameState.teamWinners.length;
        const teamColors = Object.keys(TEAMS).filter(c => TEAMS[c] === team);

        teamColors.forEach(color => showBaseCrown(color, rank));

        playTone(880, 0.28, 'triangle', 0.14);
    }

    
if (gameState.teamWinners.length === 2) {
    gameEnded = true;

    const firstTeam = gameState.teamWinners[0];

    const firstColors = Object.keys(TEAMS)
        .filter(c => TEAMS[c] === firstTeam);

    document.getElementById('winnerIcon').innerHTML =
        firstColors.map(c => getPinSVG(c)).join('');

    const teamName = firstTeam === 'A'
    ? 'الأحمر والأصفر'
    : 'الأخضر والأزرق';

document.getElementById('winnerTitle').textContent =
    `🏆 فازت فرقة ${teamName} بالمركز الأول!`;
    const teamRanking = gameState.teamWinners.map(team => ({
        colors: Object.keys(TEAMS).filter(c => TEAMS[c] === team),
        label: `الفرقة ${team}`
    }));

    renderWinnerRanking(teamRanking);
}

} else {
                const finishedCount = gameState.tokens[token.color].filter(t => t.step === 56).length;
                if (finishedCount >= requiredToWin && !gameState.winners.includes(token.color)) {
                    gameState.winners.push(token.color);
                    const rank = gameState.winners.length;
                    showBaseCrown(token.color, rank);
                    playTone(880, 0.28, 'triangle', 0.14);
                }

                const remainingPlayers = gameState.activeColors.filter(c => !gameState.winners.includes(c));
                
if (remainingPlayers.length <= 1) {
    gameEnded = true;

    const firstColor = gameState.winners[0];

    document.getElementById('winnerIcon').innerHTML =
        getPinSVG(firstColor);

    document.getElementById('winnerTitle').textContent =
        `🏆 ${COLOR_NAMES_AR[firstColor]} حقق المركز الأول!`;

    // ترتيب الفائزين حسب وقت إكمال القطع
    const finalRanking = [
        ...gameState.winners,
        ...remainingPlayers
    ].map(color => ({
        colors: [color],
        label: COLOR_NAMES_AR[color]
    }));

    renderWinnerRanking(finalRanking);
}

            }

            if (gameEnded) {
    gameState.phase = 'OVER';
    stopBackgroundMusic();
    playVictorySound();
    document.getElementById('winModal').classList.remove('hidden');
    return;
}

            if (
    bonusTurn &&
    (
        !gameState.isTeamMode
            ? !gameState.winners.includes(token.color)
            : !gameState.teamWinners.includes(TEAMS[token.color])
    )
) {
                gameState.phase = 'ROLL';
                updateTurnUI();
            } else {
                advanceTurn();
            }
        }

        function flashStarCell(r, c, color) {
            const cell = document.getElementById(`cell-${r}-${c}`);
            if (!cell) return;
            const svg = cell.querySelector('svg');
            const poly = cell.querySelector('polygon');
            if (!svg || !poly) return;
            const hex = PIN_COLORS[color].fill;
            svg.style.setProperty('--star-glow', hex);
            poly.setAttribute('fill', hex);
            poly.setAttribute('stroke', '#ffffff');
            svg.classList.remove('star-flash');
            void svg.offsetWidth;
            svg.classList.add('star-flash');
            setTimeout(() => {
                poly.setAttribute('fill', 'none');
                poly.setAttribute('stroke', '#111111');
            }, 420);
        }

       function showBaseCrown(color, rank) {
    const base = document.getElementById(`base-${color}`);
    if (!base || base.querySelector('.crown-overlay')) return;

    const overlay = document.createElement('div');
    overlay.className = 'crown-overlay';

    const gold = `gold-${color}`;
    const blue = `blue-${color}`;

    overlay.innerHTML = `
        <svg viewBox="0 0 300 270"
             xmlns="http://www.w3.org/2000/svg"
             style="width:100%;height:100%;">

            <defs>
                <linearGradient id="${gold}" x1="0" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stop-color="#fffca0"/>
                    <stop offset="18%" stop-color="#ffe52e"/>
                    <stop offset="42%" stop-color="#ffb900"/>
                    <stop offset="65%" stop-color="#ffdf24"/>
                    <stop offset="85%" stop-color="#d98200"/>
                    <stop offset="100%" stop-color="#fff078"/>
                </linearGradient>

                <radialGradient id="${blue}" cx="30%" cy="25%">
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="35%" stop-color="#63d9ff"/>
                    <stop offset="75%" stop-color="#0788e8"/>
                    <stop offset="100%" stop-color="#00417e"/>
                </radialGradient>
            </defs>

            <!-- جسم التاج -->
            <path
                d="
                M 35 190
                C 25 150, 10 100, 8 65
                C 28 76, 48 115, 72 125
                C 88 135, 95 110, 86 85
                C 72 48, 91 27, 112 47
                C 128 65, 123 115, 150 120
                C 177 115, 172 65, 188 47
                C 209 27, 228 48, 214 85
                C 205 110, 212 135, 228 125
                C 252 115, 272 76, 292 65
                C 290 110, 275 155, 265 190
                Z"
                fill="url(#${gold})"
                stroke="#985000"
                stroke-width="5"
                stroke-linejoin="round"/>

            <!-- اللمعان على جسم التاج -->
            <path
                d="M 20 78 Q 45 120 68 133
                   M 150 30 Q 150 90 150 120
                   M 280 78 Q 255 120 232 133"
                fill="none"
                stroke="#fff8a0"
                stroke-width="5"
                stroke-linecap="round"
                opacity=".85"/>

            <!-- الكرات الكبيرة -->
            <g fill="url(#${gold})" stroke="#a96a00" stroke-width="3">
                <circle cx="12" cy="62" r="12"/>
                <circle cx="86" cy="27" r="13"/>
                <circle cx="150" cy="10" r="14"/>
                <circle cx="214" cy="27" r="13"/>
                <circle cx="288" cy="62" r="12"/>
            </g>

            <!-- لمعان الكرات -->
            <g fill="#fff9c2" opacity=".9">
                <circle cx="8" cy="57" r="4"/>
                <circle cx="82" cy="22" r="5"/>
                <circle cx="145" cy="5" r="5"/>
                <circle cx="210" cy="22" r="5"/>
                <circle cx="284" cy="57" r="4"/>
            </g>

            <!-- الشريط الذهبي -->
            <path
                d="M 32 177
                   Q 150 198 268 177
                   L 268 224
                   Q 150 250 32 224 Z"
                fill="url(#${gold})"
                stroke="#985000"
                stroke-width="5"/>

            <!-- حواف الشريط -->
            <path
                d="M 33 183 Q 150 205 267 183"
                fill="none"
                stroke="#fff5a0"
                stroke-width="6"/>

            <path
                d="M 33 220 Q 150 245 267 220"
                fill="none"
                stroke="#fff5a0"
                stroke-width="5"/>

            <!-- الجوهرتان -->
            <g fill="url(#${blue})" stroke="#07518c" stroke-width="3">
                <circle cx="75" cy="205" r="12"/>
                <circle cx="225" cy="205" r="12"/>
            </g>

            <g fill="#ffffff" opacity=".9">
                <circle cx="71" cy="200" r="4"/>
                <circle cx="221" cy="200" r="4"/>
            </g>

            <!-- رقم المركز -->
            <text x="150" y="213"
                  text-anchor="middle"
                  font-family="Arial"
                  font-size="65"
                  font-weight="900"
                  fill="#050505"
                  stroke="#fff"
                  stroke-width="3"
                  paint-order="stroke">
                ${rank}
            </text>

        </svg>
    `;

    base.appendChild(overlay);
}
        function advanceTurn() {
            gameState.consecutiveSixes = 0;
            let safety = 0;
            do {
                gameState.turnIndex = (gameState.turnIndex + 1) % gameState.activeColors.length;
                safety++;
            } while (
    (
        (!gameState.isTeamMode &&
            gameState.winners.includes(gameState.activeColors[gameState.turnIndex])
        ) ||
        (gameState.isTeamMode &&
            gameState.teamWinners.includes(
                TEAMS[gameState.activeColors[gameState.turnIndex]]
            )
        )
    ) &&
    safety <= gameState.activeColors.length
);
            gameState.phase = 'ROLL';
            const nextColor = gameState.activeColors[gameState.turnIndex];
            ensureDiceVisible(nextColor);
            updateTurnUI();
            setTimeout(() => {
                if (!document.getElementById('gameShell').classList.contains('hidden')) {
                    ensureDiceVisible(gameState.activeColors[gameState.turnIndex]);
                }
            }, 80);
        }

        function chooseBestAIMove(color, validTokens, roll) {
            let bestToken = validTokens[0];
            let bestScore = -9999;

            validTokens.forEach(token => {
                let score = 0;
                const targetStep = token.step === -1 ? 0 : token.step + roll;

                if (token.step === -1) score += 45;
                if (targetStep === 56) score += 90;
                if (targetStep > 50 && token.step <= 50) score += 55;

                if (targetStep >= 0 && targetStep <= 50) {
                    const targetGlobal = (START_OFFSET[color] + targetStep) % 52;
                    if (SAFE_INDICES.has(targetGlobal)) score += 30;
                    else {
                        const oppsAtTarget = [];
                        const alliesAtTarget = [];
                        gameState.activeColors.forEach(otherColor => {
                            gameState.tokens[otherColor].forEach(ot => {
                                if (ot.id === token.id && otherColor === color) return;
                                if (ot.step >= 0 && ot.step <= 50) {
                                    if ((START_OFFSET[otherColor] + ot.step) % 52 === targetGlobal) {
                                        if (areAllies(color, otherColor)) alliesAtTarget.push(ot);
                                        else oppsAtTarget.push(ot);
                                    }
                                }
                            });
                        });
                        if (alliesAtTarget.length === 1) score += 65;
                        if (oppsAtTarget.length === 1) score += 115;
                    }
                }

                score += targetStep * 0.4;
                if (score > bestScore) {
                    bestScore = score;
                    bestToken = token;
                }
            });

            return bestToken;
        }

        function sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        function toggleFullscreen() {
            const docEl = document.documentElement;
            const isFs = document.fullscreenElement || document.webkitFullscreenElement;
            if (!isFs) {
                if (docEl.requestFullscreen) docEl.requestFullscreen().catch(() => {});
                else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
            } else {
                if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
                else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            }
        }

        function updateFullscreenIcon() {
            const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
            const enterIcon = document.getElementById('fsIconEnter');
            const exitIcon = document.getElementById('fsIconExit');
            if (enterIcon && exitIcon) {
                enterIcon.classList.toggle('hidden', isFs);
                exitIcon.classList.toggle('hidden', !isFs);
            }
        }

        document.addEventListener('fullscreenchange', updateFullscreenIcon);
        document.addEventListener('webkitfullscreenchange', updateFullscreenIcon);

        window.addEventListener('resize', renderAllTokens);

        window.onload = function() {
            buildBoardGrid();
            buildDiceCube();
            ensureDiceVisible('red');
            renderDiceFace(1);
            setInterval(() => {
                const shell = document.getElementById('gameShell');
                if (shell && !shell.classList.contains('hidden') && gameState.activeColors && gameState.activeColors.length) {
                    const activeColor = gameState.activeColors[gameState.turnIndex] || 'red';
                    ensureDiceVisible(activeColor);
                }
            }, 250);
        };
        function exitGameToHome() {
            
    document.getElementById('exitConfirmModal').classList.add('hidden');
    document.getElementById('winModal').classList.add('hidden');

    openSetupModal();
}

// ===============================
// YH LUDO ROYAL STARTUP
// ===============================

window.addEventListener("load", () => {
    const splash = document.getElementById("splashScreen");
    const progress = document.getElementById("splashProgress");
    const percent = document.getElementById("splashPercent");
    const status = document.getElementById("splashStatus");

    if (!splash) return;

    // انتظار ثانيتين لعرض الشعار
    setTimeout(() => {
        splash.classList.add("loading");

        let value = 0;

        const timer = setInterval(() => {
            value = Math.min(value + 2, 100);

            progress.style.width = value + "%";
            percent.textContent = value + "%";

            if (value >= 100) {
    clearInterval(timer);

    status.textContent = "اللعبة جاهزة!";
    document.getElementById("splashPercent").textContent = "100%";

    document.getElementById("enterGameBtn").classList.remove("hidden");
}
        }, 35);

    }, 2000);
});
async function enterRoyalGame() {
    const btn = document.getElementById("enterGameBtn");

    btn.disabled = true;
    btn.textContent = "جاري الدخول...";

    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioCtx.state === "suspended") {
            await audioCtx.resume();
        }

        startBackgroundMusic();

        const splash = document.getElementById("splashScreen");
        splash.classList.add("splash-hidden");

        setTimeout(() => {
            splash.remove();
        }, 750);

    } catch (error) {
        console.error("Enter game error:", error);
        btn.disabled = false;
        btn.textContent = "👑 ادخل اللعبة";
    }
}
let royalWindowActive = true;

window.addEventListener("blur", () => {
    royalWindowActive = false;

    if (audioCtx && audioCtx.state === "running") {
        audioCtx.suspend();
    }
});

window.addEventListener("focus", async () => {
    royalWindowActive = true;

    if (
        musicPlaying &&
        audioCtx &&
        audioCtx.state === "suspended"
    ) {
        try {
            await audioCtx.resume();
        } catch (e) {
            console.log("Music resume error:", e);
        }
    }
});
selectPlayerColor(setupConfig.playerColor);

// Contact Modal Controls
function openContactModal() {
    document.getElementById('contactModal').classList.remove('hidden');
}

function closeContactModal() {
    document.getElementById('contactModal').classList.add('hidden');
}
