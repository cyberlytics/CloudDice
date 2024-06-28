const { addLobby, getLobbies, removeLobby } = require('./lobbies');

// Spielerklasse für das Spiel
class Player {
    constructor(name) {
        this.name = name;
        this.results = {};
        this.usedCombinations = {};
        this.currentTurn = new Turn();
        this.bonusAchieved = false;
    }

    // Fügt einen Wurf zum aktuellen Zug hinzu
    addRoll(roll) {
        this.currentTurn.addRoll(roll);
    }

    // Beendet den Zug des Spielers und speichert die Würfelergebnisse
    // Wenn der Spieler den Bonus erreicht hat, wird dieser ebenfalls gespeichert
    endTurn() {
        this.results = { ...this.results, ...this.currentTurn.getRollResults() };
        this.currentTurn = new Turn();
        this.checkBonus();
        if (this.bonusAchieved) {
            this.combinations.push({
                name: 'Bonus',
                points: this.usedCombinations['Bonus']
            });
        }
    }

    // Überprüft, ob eine Kombination bereits verwendet wurde
    hasUsedCombination(combination) {
        return this.usedCombinations.hasOwnProperty(combination);
    }

     // Verwendet eine Kombination und speichert die Punkte
    useCombination(combination, points) {
        this.usedCombinations[combination] = points;
        this.checkBonus();
    }

    // Überprüft, ob der Bonus erreicht wurde
    checkBonus() {
        const upperSectionCombinations = ['Einser', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'];
        let upperSectionPoints = 0;
        for (const comb of upperSectionCombinations) {
            upperSectionPoints += this.usedCombinations[comb] || 0;
        }
        if (upperSectionPoints >= 63 && !this.bonusAchieved) {
            this.bonusAchieved = true;
            this.usedCombinations['Bonus'] = 35;
        }
    }

    // Berechnet die Punkte des oberen Abschnitts
    calculateUpperSectionPoints() {
        const upperSectionCombinations = ['Einser', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'];
        let points = 0;
        for (const comb of upperSectionCombinations) {
            points += this.usedCombinations[comb] || 0;
        }
        return points;
    }

    // Berechnet die Punkte des unteren Abschnitts
    calculateLowerSectionPoints() {
        const lowerSectionCombinations = ['Dreierpasch', 'Viererpasch', 'Full House', 'Kleine Straße', 'Große Straße', 'Kniffel', 'Chance', 'Bonus'];
        let points = 0;
        for (const comb of lowerSectionCombinations) {
            points += this.usedCombinations[comb] || 0;
        }
        return points;
    }

    // Berechnet die Gesamtpunktzahl des Spielers
    calculateTotalPoints() {
        return this.calculateUpperSectionPoints() + this.calculateLowerSectionPoints();
    }
}

// Spielzug-Klasse für den aktuellen Wurf
class Turn {
    constructor() {
        this.rolls = [];
    }

    // Fügt einen Wurf hinzu, wenn weniger als drei Würfe gemacht wurden
    addRoll(roll) {
        if (this.rolls.length >= 3) {
            throw new Error('You can only roll three times per turn');
        }
        this.rolls.push(roll);
    }

    // Gibt die Ergebnisse des letzten Wurfs zurück
    getRollResults() {
        if (this.rolls.length === 0) {
            return {};
        }
        return this.rolls[this.rolls.length - 1];
    }
}

// Funktion zur Erstellung einer neuen Lobby
function createLobby() {
    const lobbyCode = generateLobbyCode();
    const newLobby = {
        code: lobbyCode,
        players: [],
        gameData: { }
    };
    addLobby(newLobby);
    return newLobby;
}

// Funktion zum Schließen einer Lobby
function closeLobby(lobbyCode) {
    const lobbyIndex = getLobbies().findIndex(lobby => lobby.code === lobbyCode);
    if (lobbyIndex !== -1) {
        removeLobby(lobbyIndex);
    } else {
        throw new Error('Lobby with this code does not exist');
    }
}

// Funktion zum Generieren eines zufälligen Lobby-Codes
function generateLobbyCode() {
    let code = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const codeLength = 6;

    for (let i = 0; i < codeLength; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    if (getLobbies().some(lobby => lobby.code === code)) {
        return generateLobbyCode();
    }
    return code;
}

// Funktion zum Beitreten einer Lobby
function joinLobby(lobbyCode, playerName) {
    const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
    }
    if (lobby.players.length >= 4) {
        throw new Error('Lobby is full');
    }
    const existingPlayer = lobby.players.find(player => player.name === playerName);
    if (existingPlayer) {
        throw new Error('Player with this name already exists in the lobby');
    }
    const player = new Player(playerName);
    lobby.players.push(player);
    return player;
}

// Funktion zum Abrufen aller offenen Lobbies
function getOpenLobbies() {
    return getLobbies().map(lobby => {
        return {
            code: lobby.code,
            playerCount: lobby.players.length,
            isFull: lobby.players.length >= 4,
            players: lobby.players.map(player => player.name),
            isGameStarted: lobby.gameData ? lobby.gameData.started : false,
            currentPlayerIndex: lobby.gameData ? lobby.gameData.currentPlayerIndex : null,
            isGameEnded: lobby.gameData ? lobby.gameData.ended : false
        };
    });
}

// Funktion zum Trennen eines Spielers von einer Lobby
function disconnectFromLobby(lobbyCode, playerName) {
    const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
    }
    const playerIndex = lobby.players.findIndex(player => player.name === playerName);
    if (playerIndex === -1) {
        throw new Error('Player not found in this lobby');
    }
    lobby.players.splice(playerIndex, 1);
}

// Funktion zum Würfeln der Würfel für einen Spieler
function rollDice(player, reroll = [true, true, true, true, true]) {
    const lobby = getLobbies().find(lobby => lobby.players.some(p => p === player));
    if (!lobby) {
        throw new Error('Player not found in any lobby');
    }
    if (!lobby.gameData || !lobby.gameData.started) {
        throw new Error('Game has not been started yet');
    }
    let lastRoll = player.currentTurn.getRollResults() || [0, 0, 0, 0, 0];
    if (!Array.isArray(lastRoll)) {
        lastRoll = [0, 0, 0, 0, 0];
    }
    let diceResults = lastRoll.map((result, index) => reroll[index] ? Math.floor(Math.random() * 6) + 1 : result);
    player.addRoll(diceResults);
    let possibleCombinations = getPossibleCombinations(player);
    return { diceResults, possibleCombinations };
}

// Funktion zur Ermittlung der möglichen Kombinationen für einen Spieler
function getPossibleCombinations(player) {
    let diceResults = player.currentTurn.getRollResults();
    if (!Array.isArray(diceResults)) {
        return [];
    }

    let combinations = [];
    const upperSectionCombinations = ['Einser', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'];
    let sortedResults = diceResults.slice().sort((a, b) => a - b);
    let count = 1;
    let maxCount = 1;
    let lastResult = sortedResults[0];
    let sum = lastResult;

    for (let i = 1; i < sortedResults.length; i++) {
        if (sortedResults[i] === lastResult) {
            count++;
            sum += sortedResults[i];
        } else {
            combinations.push({ value: upperSectionCombinations[lastResult - 1], sum });
            maxCount = Math.max(maxCount, count);
            count = 1;
            sum = sortedResults[i];
            lastResult = sortedResults[i];
        }
    }
    if (upperSectionCombinations[lastResult - 1]) {
        combinations.push({ value: upperSectionCombinations[lastResult - 1], sum });
    }
    maxCount = Math.max(maxCount, count);

    let totalSum = sortedResults.reduce((a, b) => a + b, 0);
    if (maxCount >= 3) {
        combinations.push({ value: 'Dreierpasch', sum: totalSum });
    }
    if (maxCount >= 4) {
        combinations.push({ value: 'Viererpasch', sum: totalSum });
    }
    let counts = new Array(6).fill(0);
    for (let i = 0; i < sortedResults.length; i++) {
        counts[sortedResults[i] - 1]++;
    }
    let pairCount = counts.filter(count => count === 2).length;
    let threeOfAKindCount = counts.filter(count => count === 3).length;
    if (pairCount === 1 && threeOfAKindCount === 1) {
        combinations.push({ value: 'Full House', sum: 25 });
    }
    if (sortedResults.join(',').includes('1,2,3,4') || sortedResults.join(',').includes('2,3,4,5') || sortedResults.join(',').includes('3,4,5,6')) {
        combinations.push({ value: 'Kleine Straße', sum: 30 });
    }
    if (sortedResults.join(',') === '1,2,3,4,5' || sortedResults.join(',') === '2,3,4,5,6') {
        combinations.push({ value: 'Große Straße', sum: 40 });
    }
    if (maxCount === 5) {
        combinations.push({ value: 'Kniffel', sum: 50 });
    }
    combinations.push({ value: 'Chance', sum: totalSum });

    return combinations;
}

// Funktion zur Auswahl einer Kombination für einen Spieler
function selectCombination(lobbyCode, playerName, combination) {
    const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
    }
    const player = lobby.players.find(player => player.name === playerName);
    if (!player) {
        throw new Error('Player not found in this lobby');
    }
    if (player.hasUsedCombination(combination)) {
        throw new Error('Combination already selected');
    }

    let points = 0;
    const diceResults = player.currentTurn.getRollResults();
    const possibleCombinations = getPossibleCombinations(player);
    const selectedCombination = possibleCombinations.find(comb => comb.value === combination);
    points = selectedCombination ? selectedCombination.sum : 0;
    player.useCombination(combination, points);
    player.endTurn();
    return { success: true, combination, points };
}

// Funktion zum Starten des Spiels in einer Lobby
function startGame(lobbyCode) {
    const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
    }
    //if (lobby.players.length < 2) {
    //    throw new Error('Cannot start game with less than 2 players');
    //}
    const startingPlayerIndex = Math.floor(Math.random() * lobby.players.length);
    lobby.gameData = {
        started: true,
        currentPlayerIndex: startingPlayerIndex
    };
    return lobby.players[startingPlayerIndex];
}

// Funktion zum Beenden des Spiels in einer Lobby
function endTurnAndSelectNextPlayer(lobbyCode) {
    const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
    }
    const currentPlayerIndex = lobby.gameData.currentPlayerIndex;
    let nextPlayerIndex = (currentPlayerIndex + 1) % lobby.players.length;
    let nextPlayer = lobby.players[nextPlayerIndex];
    
    let allPlayersFinished = true;
    for (const player of lobby.players) {
        if (!player.results.hasOwnProperty('Chance')) {
            allPlayersFinished = false;
            break;
        }
    }
    if (allPlayersFinished) {
          const winner = calculateWinner(lobby);
        return { success: true, message: winner };
    }
    lobby.gameData.currentPlayerIndex = nextPlayerIndex;
    return { success: true, nextPlayer: nextPlayer.name };
}

// Funktion zur Ermittlung des Gewinners in einer Lobby
function calculateWinner(lobby) {
    let maxPoints = 0;
    let winner = null;
    for (const player of lobby.players) {
        const totalPoints = player.calculateTotalPoints();
        if (totalPoints > maxPoints) {
            maxPoints = totalPoints;
            winner = player;
        }
    }
    return winner;
}

// Funktion zum Beenden des Spiels in einer Lobby
function endGame(lobbyCode) {
  const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
  if (lobby) {
    lobby.gameData = {
        ended: true
    };
  } else {
      throw new Error('Lobby with this code does not exist');
  }
}

// Funktion zum Zurücksetzen der Punkte und Zustände in einer Lobby
function resetScores(lobbyCode) {
    const lobby = getLobbies().find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
    }
    for (const player of lobby.players) {
        player.results = {};
        player.usedCombinations = {};
        player.currentTurn = new Turn();
        player.bonusAchieved = false;
    }
    return(startGame(lobbyCode));
}


module.exports = {
    createLobby,
    closeLobby,
    joinLobby,
    rollDice,
    selectCombination,
    getOpenLobbies,
    disconnectFromLobby,
    getPossibleCombinations,
    Player,
    endTurnAndSelectNextPlayer,
    startGame,
    endGame,
    resetScores,
    calculateWinner
};