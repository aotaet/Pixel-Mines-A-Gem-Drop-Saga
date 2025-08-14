# Pixel Mines: A Gem Drop Saga

This is a web-based puzzle game where players place colorful gem clusters onto a grid to clear lines and score points. It is a prototype implementation of the "Gem Drop" game concept.

## How to Play

1.  **Objective**: The goal is to score as many points as possible by clearing lines on the grid.
2.  **Placing Pieces**: At the bottom of the screen, you are presented with three different gem clusters. Click and drag a piece from the container and drop it onto an empty space on the game board.
3.  **Line Clearing**: When you place a piece that completes a solid line of gems across the grid, either horizontally or vertically, that line is cleared from the board.
4.  **Scoring**:
    *   You get 10 points for each gem block in a cleared line.
    *   Clearing multiple lines with a single piece placement grants a combo bonus for a higher score.
5.  **Game Over**: The game ends when none of the three available gem clusters can physically fit into the empty spaces on the grid. Your final score will be displayed.
6.  **Restart**: To play again, simply click the "Play Again" button.

## How to Run

This is a simple client-side web application. To run the game:
1.  Clone or download the repository to your local machine.
2.  Open the `index.html` file in any modern web browser (e.g., Chrome, Firefox, Safari, Edge).

No special servers or dependencies are required.

## Technologies Used

*   **HTML5**: For the structure and content of the game.
*   **CSS3**: For styling the game board, pieces, and overall layout.
*   **Vanilla JavaScript**: For all the game logic, including piece generation, drag-and-drop, scoring, and game state management.
