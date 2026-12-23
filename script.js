// ==========================================
// PEDACINHOS DE MIM — PARA THAINÁ
// ==========================================

const screens = document.querySelectorAll(".screen");

function showScreen(id) {
    screens.forEach(screen => screen.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function startExperience() {
    showScreen("menuScreen");
    updateProgress();
}

function backToMenu() {
    showScreen("menuScreen");
    updateProgress();
}

function openGame(game) {
    if (game === "puzzle") {
        showScreen("puzzleScreen");
        initPuzzle();
    }

    if (game === "memory") {
        showScreen("memoryScreen");
        initMemory();
    }

    if (game === "drawing") {
        showScreen("drawingScreen");
        initDrawing();
    }

    if (game === "notes") {
        showScreen("notesScreen");
        initNotes();
    }
}

const completedGames = new Set();

function completeGame(game) {
    completedGames.add(game);
    updateProgress();
}

function updateProgress() {
    const count = completedGames.size;
    document.getElementById("progressText").textContent =
        `${count} de 4 jogos concluídos`;

    document.getElementById("progressBar").style.width =
        `${count * 25}%`;

    ["puzzle", "memory", "drawing", "notes"].forEach(game => {
        document.getElementById(`done-${game}`)
            .classList.toggle("show", completedGames.has(game));
    });

    document.getElementById("finalUnlock")
        .classList.toggle("show", count === 4);
}

function showFinal() {
    showScreen("finalScreen");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timeout);
    showToast.timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function openLetter() {
    document.getElementById("letterModal").classList.remove("hidden");
}

function closeLetter() {
    document.getElementById("letterModal").classList.add("hidden");
}

// ==========================================
// ESTRELAS DO FUNDO
// ==========================================

function createStars() {
    const container = document.getElementById("stars");

    for (let i = 0; i < 55; i++) {
        const star = document.createElement("span");
        star.className = "star";
        star.textContent = Math.random() > .5 ? "✦" : "·";
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.fontSize = `${6 + Math.random() * 10}px`;
        star.style.setProperty("--duration", `${2 + Math.random() * 4}s`);
        star.style.animationDelay = `${Math.random() * 4}s`;
        container.appendChild(star);
    }
}

createStars();

// ==========================================
// JOGO 1 — PEDACINHOS DE CARINHO
// ==========================================

const puzzleMessages = [
    "Você consegue deixar meus dias mais bonitos, mesmo sem perceber.",
    "Gosto de cada conversa que tenho com você.",
    "Sua presença faz diferença nos meus dias.",
    "Às vezes, uma simples ligação já muda tudo.",
    "Adoro nossas brincadeiras e nossos momentos juntos.",
    "A distância não diminui o carinho que sinto.",
    "Tenho vontade de transformar nossas conversas em abraços.",
    "E, acima de tudo, gosto muito de ter você na minha vida. ♡"
];

let puzzleSelected = null;
let puzzlePlaced = 0;
let puzzleInitialized = false;

function initPuzzle() {
    if (puzzleInitialized) return;

    puzzleInitialized = true;
    puzzlePlaced = 0;
    puzzleSelected = null;

    const board = document.getElementById("puzzleBoard");
    const pieces = document.getElementById("puzzlePieces");

    board.innerHTML = "";
    pieces.innerHTML = "";

    document.getElementById("puzzleMessage").classList.add("hidden");
    document.getElementById("puzzleComplete").classList.add("hidden");

    const numbers = Array.from({ length: 8 }, (_, i) => i);
    const shuffled = [...numbers].sort(() => Math.random() - .5);

    for (let i = 0; i < 8; i++) {
        const slot = document.createElement("button");
        slot.className = "puzzle-slot";
        slot.dataset.index = i;
        slot.textContent = "Coloque aqui";

        slot.addEventListener("click", () => {
            if (puzzleSelected === null) return;
            placePuzzlePiece(i);
        });

        slot.addEventListener("dragover", event => {
            event.preventDefault();
            slot.classList.add("over");
        });

        slot.addEventListener("dragleave", () => {
            slot.classList.remove("over");
        });

        slot.addEventListener("drop", event => {
            event.preventDefault();
            slot.classList.remove("over");
            const index = Number(event.dataTransfer.getData("text/plain"));
            placePuzzlePiece(i, index);
        });

        board.appendChild(slot);
    }

    shuffled.forEach(index => {
        const piece = document.createElement("button");
        piece.className = "puzzle-piece";
        piece.textContent = `✦ ${index + 1}`;
        piece.dataset.index = index;
        piece.draggable = true;

        piece.addEventListener("click", () => {
            document.querySelectorAll(".puzzle-piece")
                .forEach(p => p.classList.remove("selected"));

            puzzleSelected = index;
            piece.classList.add("selected");
        });

        piece.addEventListener("dragstart", event => {
            event.dataTransfer.setData("text/plain", index);
        });

        pieces.appendChild(piece);
    });

    updatePuzzleCounter();
}

function placePuzzlePiece(slotIndex, pieceIndex = puzzleSelected) {
    if (pieceIndex === null || pieceIndex === undefined) return;

    const slot = document.querySelector(
        `.puzzle-slot[data-index="${slotIndex}"]`
    );

    if (slot.classList.contains("filled")) return;

    if (slotIndex !== Number(pieceIndex)) {
        showToast("Esse pedacinho pertence a outro espaço. ♡");
        return;
    }

    const piece = document.querySelector(
        `.puzzle-piece[data-index="${pieceIndex}"]`
    );

    if (!piece || piece.classList.contains("used")) return;

    slot.classList.add("filled");
    slot.textContent = `✦ ${pieceIndex + 1}`;
    piece.classList.add("used");
    piece.classList.remove("selected");

    puzzleSelected = null;
    puzzlePlaced++;

    document.getElementById("puzzleMessageText").textContent =
        puzzleMessages[pieceIndex];

    document.getElementById("puzzleMessage").classList.remove("hidden");

    updatePuzzleCounter();

    if (puzzlePlaced === 8) {
        completeGame("puzzle");

        setTimeout(() => {
            document.getElementById("puzzleComplete")
                .classList.remove("hidden");
        }, 500);
    }
}

function updatePuzzleCounter() {
    document.getElementById("puzzleCounter").textContent =
        `${puzzlePlaced} / 8 peças`;
}

// ==========================================
// JOGO 2 — MEMÓRIAS COMBINADAS
// ==========================================

const memoryWords = [
    { icon: "❤️", word: "Amor" },
    { icon: "💜", word: "Carinho" },
    { icon: "💗", word: "Sorriso" },
    { icon: "💞", word: "Conexão" },
    { icon: "💕", word: "Saudade" },
    { icon: "💘", word: "Você" }
];

let firstCard = null;
let secondCard = null;
let memoryLock = false;
let memoryFound = 0;
let memoryTries = 0;
let memoryInitialized = false;

function initMemory() {
    if (memoryInitialized) return;

    memoryInitialized = true;
    memoryFound = 0;
    memoryTries = 0;
    firstCard = null;
    secondCard = null;
    memoryLock = false;

    document.getElementById("memoryComplete").classList.add("hidden");
    document.getElementById("memoryMessage").classList.add("hidden");

    const grid = document.getElementById("memoryGrid");
    grid.innerHTML = "";

    const cards = [...memoryWords, ...memoryWords]
        .map((item, index) => ({
            ...item,
            id: index
        }))
        .sort(() => Math.random() - .5);

    cards.forEach(card => {
        const button = document.createElement("button");
        button.className = "memory-card";
        button.textContent = "?";
        button.dataset.word = card.word;
        button.dataset.icon = card.icon;

        button.addEventListener("click", () => revealMemoryCard(button));

        grid.appendChild(button);
    });

    updateMemoryStats();
}

function revealMemoryCard(card) {
    if (memoryLock ||
        card.classList.contains("revealed") ||
        card.classList.contains("matched")) {
        return;
    }

    card.classList.add("revealed");
   card.textContent = `${card.dataset.icon}\n${card.dataset.word}`;

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    memoryTries++;

    updateMemoryStats();

    if (firstCard.dataset.word === secondCard.dataset.word) {
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        memoryFound++;

        document.getElementById("memoryMessageText").textContent =
            `Você encontrou: ${card.dataset.word}. ${getMemoryPhrase(card.dataset.word)}`;

        document.getElementById("memoryMessage").classList.remove("hidden");

        firstCard = null;
        secondCard = null;

        updateMemoryStats();

        if (memoryFound === 6) {
            completeGame("memory");

            setTimeout(() => {
                document.getElementById("memoryComplete")
                    .classList.remove("hidden");
            }, 600);
        }
    } else {
        memoryLock = true;

        setTimeout(() => {
            firstCard.classList.remove("revealed");
            secondCard.classList.remove("revealed");

            firstCard.textContent = "?";
            secondCard.textContent = "?";

            firstCard = null;
            secondCard = null;
            memoryLock = false;
        }, 900);
    }
}

function getMemoryPhrase(word) {
    const phrases = {
        "Sorriso": "Seu sorriso é uma das coisas que mais gosto de imaginar.",
        "Carinho": "Queria poder demonstrar todo esse carinho de pertinho.",
        "Saudade": "É curioso sentir saudade de alguém que ainda quero tanto encontrar.",
        "Sonhos": "Espero que alguns dos nossos sonhos se tornem lembranças.",
        "Amor": "Você tem um espaço muito especial no meu coração.",
        "Doçura": "Até os detalhes mais simples ficam especiais quando envolvem você."
    };

    return phrases[word];
}

function updateMemoryStats() {
    document.getElementById("memoryPairs").textContent =
        `${memoryFound} / 6`;

    document.getElementById("memoryAttempts").textContent =
        memoryTries;
}

// ==========================================
// JOGO 3 — DESENHO
// ==========================================

let canvasInitialized = false;
let canvas;
let ctx;
let drawing = false;
let selectedColor = "#b78aff";
let eraser = false;
let drawingFinished = false;

function initDrawing() {
    if (canvasInitialized) return;

    canvasInitialized = true;

    canvas = document.getElementById("drawingCanvas");
    ctx = canvas.getContext("2d");

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    canvas.addEventListener("pointerdown", startDrawing);
    canvas.addEventListener("pointermove", draw);
    canvas.addEventListener("pointerup", stopDrawing);
    canvas.addEventListener("pointercancel", stopDrawing);
    canvas.addEventListener("pointerleave", stopDrawing);

    document.querySelectorAll(".color-dot").forEach(button => {
        button.addEventListener("click", () => {
            selectedColor = button.dataset.color;
            eraser = false;

            document.querySelectorAll(".color-dot")
                .forEach(dot => dot.classList.remove("selected"));

            button.classList.add("selected");
            document.getElementById("eraserButton")
                .classList.remove("active");
        });
    });

    document.getElementById("eraserButton").addEventListener("click", () => {
        eraser = !eraser;
        document.getElementById("eraserButton")
            .classList.toggle("active", eraser);
    });

    document.getElementById("clearCanvas").addEventListener("click", () => {
        clearCanvas();
        drawingFinished = false;
    });

    document.getElementById("saveDrawing").addEventListener("click", saveDrawing);

    document.getElementById("finishDrawing").addEventListener("click", () => {
        if (!drawingFinished) {
            drawingFinished = true;
            completeGame("drawing");

            document.getElementById("drawingMessage")
                .classList.remove("hidden");

            showToast("Seu desenho ficou guardado com carinho. ♡");
        }
    });
}

function resizeCanvas() {
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;

    const previous = document.createElement("canvas");
    previous.width = canvas.width;
    previous.height = canvas.height;

    if (canvas.width && canvas.height) {
        previous.getContext("2d").drawImage(canvas, 0, 0);
    }

    canvas.width = rect.width * pixelRatio;
    canvas.height = rect.height * pixelRatio;

    ctx = canvas.getContext("2d");
    ctx.scale(pixelRatio, pixelRatio);

    ctx.fillStyle = "#17121f";
    ctx.fillRect(0, 0, rect.width, rect.height);

    if (previous.width && previous.height) {
        ctx.drawImage(
            previous,
            0,
            0,
            previous.width,
            previous.height,
            0,
            0,
            rect.width,
            rect.height
        );
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

function getCanvasPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

function startDrawing(event) {
    drawing = true;

    const pos = getCanvasPosition(event);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
}

function draw(event) {
    if (!drawing) return;

    const pos = getCanvasPosition(event);
    const size = Number(document.getElementById("brushSize").value);

    ctx.lineWidth = size;
    ctx.strokeStyle = eraser ? "#17121f" : selectedColor;

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function stopDrawing() {
    drawing = false;
    ctx.beginPath();
}

function clearCanvas() {
    const rect = canvas.getBoundingClientRect();

    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "#17121f";
    ctx.fillRect(0, 0, rect.width, rect.height);

    showToast("Tela limpa! Pode começar de novo.");
}

function saveDrawing() {
    const link = document.createElement("a");
    link.download = "desenho-da-thaina.png";
    link.href = canvas.toDataURL("image/png");
    link.click();

    showToast("Seu desenho foi salvo no dispositivo!");
}

// ==========================================
// JOGO 4 — CAÇA AOS BILHETINHOS
// ==========================================

const noteMessages = [
    "Primeiro bilhete: Você é uma das partes bonitas dos meus dias.",
    "Segundo bilhete: Adoro quando encontramos tempo para conversar.",
    "Terceiro bilhete: Mesmo longe, você consegue estar presente.",
    "Quarto bilhete: Mal posso esperar pelo dia em que não precisaremos de uma tela para nos ver.",
    "Quinto bilhete: Se eu pudesse escolher um lugar para estar agora, seria perto de você. ♡"
];

const notePositions = [
    { left: "13%", top: "19%" },
    { left: "75%", top: "15%" },
    { left: "48%", top: "42%" },
    { left: "22%", top: "70%" },
    { left: "79%", top: "72%" }
];

let foundNotes = new Set();
let notesInitialized = false;

function initNotes() {
    if (notesInitialized) return;

    notesInitialized = true;
    foundNotes.clear();

    const field = document.getElementById("notesField");
    field.querySelectorAll(".hidden-note").forEach(note => note.remove());

    document.getElementById("notesComplete").classList.add("hidden");
    document.getElementById("notesMessage").classList.add("hidden");

    notePositions.forEach((position, index) => {
        const note = document.createElement("button");

        note.className = "hidden-note";
        note.textContent = "✉";
        note.style.left = position.left;
        note.style.top = position.top;
        note.style.animationDelay = `${index * .3}s`;
        note.setAttribute("aria-label", `Bilhete ${index + 1}`);

        note.addEventListener("click", () => findNote(index, note));

        field.appendChild(note);
    });

    updateNotesProgress();
}

function findNote(index, element) {
    if (foundNotes.has(index)) return;

    foundNotes.add(index);
    element.classList.add("found");
    element.textContent = "✓";

    document.getElementById("notesMessageText").textContent =
        noteMessages[index];

    document.getElementById("notesMessage")
        .classList.remove("hidden");

    updateNotesProgress();

    if (foundNotes.size === 5) {
        completeGame("notes");

        setTimeout(() => {
            document.getElementById("notesComplete")
                .classList.remove("hidden");
        }, 500);
    }
}

function updateNotesProgress() {
    document.getElementById("notesCounter").textContent =
        `${foundNotes.size} de 5 bilhetes encontrados`;

    document.getElementById("notesProgress").style.width =
        `${foundNotes.size * 20}%`;
}

// ==========================================
// FINALIZAÇÃO
// ==========================================

document.getElementById("letterModal").addEventListener("click", event => {
    if (event.target.id === "letterModal") {
        closeLetter();
    }
});