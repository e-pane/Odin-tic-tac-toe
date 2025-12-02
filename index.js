(function initTicTacToe() {
    // game board module //
    const gameBoard = (function () {
        let boardArray = Array(9).fill(null);

        const checkEmptyCell = (index) => boardArray[index] === null;
        const markCell = (index, marker) => boardArray[index] = marker; 
        const resetBoard = () => boardArray = Array(9).fill(null);
        const getBoard = () => [...boardArray];

        const checkWinner = () => {
            const winningLines = [
                [0, 1, 2], // top row
                [3, 4, 5], // middle row
                [6, 7, 8], // bottom row
                [0, 3, 6], // left column
                [1, 4, 7], // middle column
                [2, 5, 8], // right column
                [0, 4, 8], // diagonal top-left to bottom-right
                [2, 4, 6], // diagonal top-right to bottom-left
            ];
            for (let line of winningLines) {
                const [a, b, c] = line;
                if (boardArray[a] && boardArray[a] === boardArray[b] && boardArray[b] === boardArray[c]) {
                    return boardArray[a];
                }
            }  
            return null;     
        }
        return { checkEmptyCell, markCell, resetBoard, getBoard, checkWinner }
    })();

    // Player factory //
    function createPlayer (name, marker) {
        return {
            getName() { return name; },
            getMarker() { return marker; },
        }
    }

    // Game factory //
    function createGame(player1, player2) {
        let currentPlayer = player1; 
        let gameOver = false;
        let winner = null;
        let player1Score = 0;
        let player2Score = 0;

        const playerTurnDisplay = document.querySelector(".player-turn");
        playerTurnDisplay.textContent = `It's ${currentPlayer.getName()}'s turn ${currentPlayer.getMarker()}`;

        const getCurrentPlayer = () => currentPlayer;
        const isGameOver = () => gameOver;

        const toggleCurrentPlayer = () => {
            currentPlayer = currentPlayer === player1 ? player2 : player1;
            playerTurnDisplay.textContent = `It's ${currentPlayer.getName()}'s turn ${currentPlayer.getMarker()}`;
        }

        const makeMove = (index) => {
        if (!gameBoard.checkEmptyCell(index) || gameOver) {
            return false;
        }

        const marker = currentPlayer.getMarker();
        gameBoard.markCell(index, marker);
        renderCell(index, marker);

        const result = gameBoard.checkWinner();
        if (result) {
            gameOver = true;
            winner = currentPlayer;
            if (currentPlayer === player1) {
                player1Score++;
            } else {
                player2Score++;
            }

            displayWinner(`${currentPlayer.getName()} wins!!!`);
            updateScoreDisplay(player1Score, player2Score);
            resetAfterDelay();
            return true;
        }

        if (!gameBoard.getBoard().includes(null)) {
            gameOver = true;
            displayWinner("It's a Tie!!!");
            resetAfterDelay();
            return true;
        }

        toggleCurrentPlayer();
        return true;
        }

        function resetAfterDelay() {
            setTimeout(() => {
            gameBoard.resetBoard();
            clearBoardUI();
            gameOver = false;
            winner = null;
            currentPlayer = player1;
            const winnerDisplay =
                document.querySelector(".winnerDisplay");
            winnerDisplay.style.visibility = "hidden";
            winnerDisplay.textContent = "";
            playerTurnDisplay.textContent = `It's ${player1.getName()}'s turn ${player1.getMarker()}`;
            }, 5000);
        }

        return { getCurrentPlayer, isGameOver,makeMove };
    }

    // UI Helpers //
    const myGameBoard = document.querySelector(".gameboard");
    const cellNodeList = myGameBoard.querySelectorAll(".cell");
    const cells = [...cellNodeList];

    function renderCell(index, marker) {
        cells[index].textContent = marker;
    }

    function clearBoardUI() {
        cells.forEach(cell => cell.textContent = "");

    }

    function displayWinner(text) {
        const winnerDisplay = document.querySelector(".winnerDisplay");
        winnerDisplay.textContent = text;
        winnerDisplay.style.visibility = "visible";
    }

    function updateScoreDisplay(p1Score, p2Score) {
        document.querySelector(
            ".player1-score"
        ).textContent = `${player1.getName()}: ${p1Score}`;
        document.querySelector(
            ".player2-score"
        ).textContent = `${player2.getName()}: ${p2Score}`;
    }

    // GameBoard click handlers //
    let game;
    myGameBoard.addEventListener("click", (event) => {
        if (!game) { 
            return;       
        }
        // Find the cell that was actually clicked
        const clickedCell = cells.find((cell) => cell.contains(event.target));
        if (!clickedCell) return; // click was outside any cell
        // Get the index of that cell
        const index = cells.indexOf(clickedCell);
        // Make the move
        game.makeMove(index);
    });

    const submitButton = document.querySelector("#submitBtn");
    let numPlayers = 0;
    let player1, player2;

    submitButton.addEventListener("click", (event) => {
        event.preventDefault
        const name = document.getElementById("playerName").value;
        const marker = document.getElementById("playerMarker").value;

        if (numPlayers === 0) {
            player1 = createPlayer(name, marker);
            numPlayers++;
            submitButton.textContent = "Make Player 2";
        }
        else if (numPlayers === 1) {
            player2 = createPlayer(name, marker);
            numPlayers++;
        }

        document.getElementById("playerName").value = "";
        document.getElementById("playerMarker").value = "";

        if (numPlayers === 2) {
            game = createGame(player1, player2);
            document.getElementById("playerForm").style.display = "none";
            updateScoreDisplay(0, 0);
        }
    });
})();