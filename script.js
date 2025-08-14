document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const gameBoard = document.getElementById('game-board');
    const piecesContainer = document.getElementById('pieces-container');
    const scoreDisplay = document.getElementById('score');
    const gameOverMessage = document.getElementById('game-over-message');
    const finalScoreDisplay = document.getElementById('final-score');
    const restartButton = document.getElementById('restart-button');

    // --- Game Constants ---
    const GRID_WIDTH = 8;
    const GRID_HEIGHT = 8;
    const PIECES = [
        // Basic
        { shape: [[1]], color: 'gem-red' }, // 1x1
        { shape: [[1, 1]], color: 'gem-blue' }, // 1x2
        { shape: [[1, 1, 1]], color: 'gem-green' }, // 1x3
        { shape: [[1, 1, 1, 1]], color: 'gem-yellow' }, // 1x4
        { shape: [[1, 1], [1, 1]], color: 'gem-yellow' }, // 2x2 Square
        // L & J shapes
        { shape: [[1, 0], [1, 0], [1, 1]], color: 'gem-purple' }, // L-shape
        { shape: [[0, 1], [0, 1], [1, 1]], color: 'gem-purple' }, // J-shape
        // T-shape
        { shape: [[1, 1, 1], [0, 1, 0]], color: 'gem-blue' }, // T-shape
        // S & Z shapes
        { shape: [[0, 1, 1], [1, 1, 0]], color: 'gem-red' }, // S-shape
        { shape: [[1, 1, 0], [0, 1, 1]], color: 'gem-red' }, // Z-shape
        // More complex shapes
        { shape: [[1]], color: 'gem-green' }, // 1x1 again for more frequency
        { shape: [[1], [1]], color: 'gem-blue' }, // 2x1
        { shape: [[1], [1], [1]], color: 'gem-green' }, // 3x1
        { shape: [[1], [1], [1], [1]], color: 'gem-yellow' }, // 4x1
    ];

    // --- Game State ---
    let score = 0;
    let grid = []; // 2D array representing the game board state
    let currentPieces = []; // The 3 pieces available to the player

    // --- Game Logic ---

    // Function to initialize the game
    function init() {
        console.log("Game Initializing...");
        gameOverMessage.style.display = 'none';
        score = 0;
        updateScore(0); // Reset score display
        createGrid();
        generatePieces();

        // Add board-level drag-and-drop listeners
        gameBoard.addEventListener('dragover', dragOver);
        gameBoard.addEventListener('dragenter', dragEnter);
        gameBoard.addEventListener('dragleave', dragLeave);
        gameBoard.addEventListener('drop', drop);
    }

    // Function to create the visual grid and the internal grid state
    function createGrid() {
        gameBoard.innerHTML = ''; // Clear previous grid
        grid = [];
        for (let row = 0; row < GRID_HEIGHT; row++) {
            const currentRow = [];
            for (let col = 0; col < GRID_WIDTH; col++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.row = row;
                cell.dataset.col = col;
                gameBoard.appendChild(cell);
                currentRow.push(0); // 0 represents an empty cell
            }
            grid.push(currentRow);
        }
        console.log("Grid created:", grid);
    }

    // Function to generate and render the next set of pieces
    function generatePieces() {
        currentPieces = [];
        for (let i = 0; i < 3; i++) {
            const randomIndex = Math.floor(Math.random() * PIECES.length);
            // Create a deep copy of the piece to avoid issues with references
            const piece = JSON.parse(JSON.stringify(PIECES[randomIndex]));
            currentPieces.push(piece);
        }
        renderPieces();

        if (checkGameOver()) {
            gameOver();
        }
    }

    // Function to display the pieces in the pieces container
    function renderPieces() {
        piecesContainer.innerHTML = '';
        currentPieces.forEach((pieceData, index) => {
            if (!pieceData) {
                // Add a placeholder for used pieces to maintain layout
                const placeholder = document.createElement('div');
                placeholder.classList.add('piece-placeholder');
                piecesContainer.appendChild(placeholder);
                return;
            };

            const pieceElement = document.createElement('div');
            pieceElement.classList.add('piece');
            pieceElement.dataset.pieceIndex = index;
            pieceElement.draggable = true;
            pieceElement.addEventListener('dragstart', dragStart);

            const shape = pieceData.shape;
            pieceElement.style.gridTemplateRows = `repeat(${shape.length}, auto)`;
            pieceElement.style.gridTemplateColumns = `repeat(${shape[0].length}, auto)`;

            shape.forEach(row => {
                row.forEach(cell => {
                    const gem = document.createElement('div');
                    if (cell === 1) {
                        gem.classList.add('gem', pieceData.color);
                    } else {
                        gem.style.visibility = 'hidden';
                    }
                    pieceElement.appendChild(gem);
                });
            });
            piecesContainer.appendChild(pieceElement);
        });
    }

    // --- Drag and Drop Logic ---
    let draggedPieceIndex = null;
    let previewCells = [];

    function dragStart(e) {
        draggedPieceIndex = e.target.closest('.piece').dataset.pieceIndex;
    }

    function dragOver(e) {
        e.preventDefault(); // Necessary to allow dropping
    }

    function dragEnter(e) {
        e.preventDefault();
        clearPreview();
        const cell = e.target.closest('.cell');
        if (!cell) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const piece = currentPieces[draggedPieceIndex];

        if (canPlacePiece(piece, row, col)) {
            showPreview(piece, row, col);
        }
    }

    function dragLeave(e) {
        // This is tricky because leaving a cell fires this for the next cell
        // We will mainly rely on dragEnter on the new cell to clear the old preview
    }

    function drop(e) {
        e.preventDefault();
        clearPreview();
        const cell = e.target.closest('.cell');
        if (!cell) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const piece = currentPieces[draggedPieceIndex];

        if (canPlacePiece(piece, row, col)) {
            placePiece(piece, row, col);

            currentPieces[draggedPieceIndex] = null;
            renderPieces();

            if (currentPieces.every(p => p === null)) {
                generatePieces();
            } else {
                if (checkGameOver()) {
                    gameOver();
                }
            }
        }
        draggedPieceIndex = null;
    }

    function showPreview(piece, startRow, startCol) {
        const shape = piece.shape;
        shape.forEach((row, r) => {
            row.forEach((cell, c) => {
                if (cell === 1) {
                    const gridRow = startRow + r;
                    const gridCol = startCol + c;
                    const previewCell = document.querySelector(`.cell[data-row='${gridRow}'][data-col='${gridCol}']`);
                    if (previewCell) {
                        previewCell.style.backgroundColor = '#555'; // Preview color
                        previewCells.push(previewCell);
                    }
                }
            });
        });
    }

    function clearPreview() {
        previewCells.forEach(cell => cell.style.backgroundColor = ''); // Reset to default
        previewCells = [];
    }

    function canPlacePiece(piece, startRow, startCol) {
        const shape = piece.shape;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c] === 1) {
                    const gridRow = startRow + r;
                    const gridCol = startCol + c;

                    // Check bounds
                    if (gridRow >= GRID_HEIGHT || gridCol >= GRID_WIDTH) {
                        return false;
                    }

                    // Check collision with existing pieces
                    if (grid[gridRow][gridCol] !== 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    function placePiece(piece, startRow, startCol) {
        const shape = piece.shape;
        const color = piece.color;
        shape.forEach((row, r) => {
            row.forEach((cell, c) => {
                if (cell === 1) {
                    const gridRow = startRow + r;
                    const gridCol = startCol + c;
                    grid[gridRow][gridCol] = color; // Update internal grid
                }
            });
        });
        updateGrid();
        checkAndClearLines();
    }

    function checkAndClearLines() {
        let rowsToClear = [];
        let colsToClear = [];

        // Check for full rows
        for (let r = 0; r < GRID_HEIGHT; r++) {
            if (grid[r].every(cell => cell !== 0)) {
                rowsToClear.push(r);
            }
        }

        // Check for full columns
        for (let c = 0; c < GRID_WIDTH; c++) {
            let colFull = true;
            for (let r = 0; r < GRID_HEIGHT; r++) {
                if (grid[r][c] === 0) {
                    colFull = false;
                    break;
                }
            }
            if (colFull) {
                colsToClear.push(c);
            }
        }

        const linesClearedCount = rowsToClear.length + colsToClear.length;
        if (linesClearedCount > 0) {
            console.log(`Cleared ${linesClearedCount} lines!`);

            // Animate and then clear
            rowsToClear.forEach(r => {
                for (let c = 0; c < GRID_WIDTH; c++) {
                    const cellElement = document.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
                    cellElement.classList.add('cleared');
                }
            });
            colsToClear.forEach(c => {
                for (let r = 0; r < GRID_HEIGHT; r++) {
                    const cellElement = document.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
                    cellElement.classList.add('cleared');
                }
            });

            // After animation, clear the data and update the grid
            setTimeout(() => {
                rowsToClear.forEach(r => {
                    for (let c = 0; c < GRID_WIDTH; c++) {
                        grid[r][c] = 0;
                    }
                });
                colsToClear.forEach(c => {
                    for (let r = 0; r < GRID_HEIGHT; r++) {
                        grid[r][c] = 0;
                    }
                });
                updateScore(linesClearedCount);
                updateGrid();
            }, 300); // Match animation duration
        }
    }

    function updateScore(clearedLines) {
        if (clearedLines === 0) {
            scoreDisplay.textContent = score;
            return;
        }

        const basePointsPerLine = GRID_WIDTH * 10;
        let moveScore = 0;
        let multiplier = 1;

        switch (clearedLines) {
            case 2: multiplier = 1.5; break;
            case 3: multiplier = 2; break;
            case 4: multiplier = 3; break;
        }

        moveScore = (basePointsPerLine * clearedLines) * multiplier;
        score += moveScore;
        scoreDisplay.textContent = score;
        console.log(`+${moveScore} points! Total: ${score}`);
    }

    function updateGrid() {
        for (let r = 0; r < GRID_HEIGHT; r++) {
            for (let c = 0; c < GRID_WIDTH; c++) {
                const cellElement = document.querySelector(`.cell[data-row='${r}'][data-col='${c}']`);
                // Reset classes
                cellElement.className = 'cell';
                if (grid[r][c] !== 0) {
                    cellElement.classList.add('gem', grid[r][c]);
                }
            }
        }
    }

    function checkGameOver() {
        // Check if any of the current pieces can be placed anywhere
        for (const piece of currentPieces) {
            if (piece === null) continue; // Skip used pieces

            // Try to place this piece on every cell of the grid
            for (let r = 0; r < GRID_HEIGHT; r++) {
                for (let c = 0; c < GRID_WIDTH; c++) {
                    if (canPlacePiece(piece, r, c)) {
                        return false; // Found a valid move, so game is not over
                    }
                }
            }
        }

        // If we get here, no piece could be placed anywhere
        console.log("No more moves possible!");
        return true;
    }

    // Function to handle game over
    function gameOver() {
        console.log("Game Over!");
        finalScoreDisplay.textContent = score;
        gameOverMessage.style.display = 'block';
    }

    // Function to restart the game
    restartButton.addEventListener('click', () => {
        console.log("Restarting game...");
        gameOverMessage.style.display = 'none';
        init();
    });

    // --- Start the game ---
    init();
});
