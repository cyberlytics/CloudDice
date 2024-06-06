const lobbies = [
  { code: "123", players: [{ name: "Player1" }, { name: "Player2" }] },
  {
    code: "456",
    players: [
      { name: "Player3" },
      { name: "Player4" },
      { name: "Player5" },
      { name: "Player6" },
    ],
  },
];

class Player {
    constructor(name) {
        this.name = name;
        this.results = {};
        this.usedCombinations = {};
        this.currentTurn = new Turn();
        this.bonusAchieved = false;
    }

    addRoll(roll) {
        this.currentTurn.addRoll(roll);
    }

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

    hasUsedCombination(combination) {
        return this.usedCombinations.hasOwnProperty(combination);
    }

    useCombination(combination, points) {
        this.usedCombinations[combination] = points;
        this.checkBonus();
    }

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

    calculateUpperSectionPoints() {
        const upperSectionCombinations = ['Einser', 'Zweier', 'Dreier', 'Vierer', 'Fünfer', 'Sechser'];
        let points = 0;
        for (const comb of upperSectionCombinations) {
            points += this.usedCombinations[comb] || 0;
        }
        return points;
    }

    calculateLowerSectionPoints() {
        const lowerSectionCombinations = ['Dreierpasch', 'Viererpasch', 'Full House', 'Kleine Straße', 'Große Straße', 'Kniffel', 'Chance', 'Bonus'];
        let points = 0;
        for (const comb of lowerSectionCombinations) {
            points += this.usedCombinations[comb] || 0;
        }
        return points;
    }

    calculateTotalPoints() {
        return this.calculateUpperSectionPoints() + this.calculateLowerSectionPoints();
    }
}

class Turn {
    constructor() {
        this.rolls = [];
    }

    addRoll(roll) {
        if (this.rolls.length >= 3) {
            throw new Error('You can only roll three times per turn');
        }
        this.rolls.push(roll);
    }

    getRollResults() {
        if (this.rolls.length === 0) {
            return {};
        }
        return this.rolls[this.rolls.length - 1];
    }
}

function createLobby() {
  const lobbyCode = generateLobbyCode();
  const newLobby = {
    code: lobbyCode,
    players: [],
    gameData: {},
  };
  lobbies.push(newLobby);
  return newLobby;
}

function closeLobby(lobbyCode) {
    const lobbyIndex = lobbies.findIndex(lobby => lobby.code === lobbyCode);
    if (lobbyIndex !== -1) {
        lobbies.splice(lobbyIndex, 1);
    } else {
        throw new Error('Lobby with this code does not exist');
    }
}

function generateLobbyCode() {
  let code = "";
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const codeLength = 6;

  for (let i = 0; i < codeLength; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  if (lobbies.some((lobby) => lobby.code === code)) {
    return generateLobbyCode();
  }
  return code;
}

function getOpenLobbies() {
  return lobbies.map((lobby) => {
    return {
      code: lobby.code,
      playerCount: lobby.players.length,
      isFull: lobby.players.length >= 4,
    };
  });
}

function joinLobby(lobbyCode, playerName) {
  const lobby = lobbies.find((lobby) => lobby.code === lobbyCode);
  if (!lobby) {
    throw new Error("Lobby with this code does not exist");
  }
  if (lobby.players.length >= 4) {
    throw new Error("Lobby is full");
  }
  const player = { name: playerName };
  lobby.players.push(player);
  return player;
}

function rollDice(count_dices) {
  let diceResults = [];
  for (let i = 0; i < count_dices; i++) {
    diceResults.push(Math.floor(Math.random() * 6) + 1);
  }
  return diceResults;
}

function selectCombination(lobbyCode, combination) {
  return { success: true, combination };
}

function disconnectFromLobby(lobbyCode, playerName) {
  const lobby = lobbies.find((lobby) => lobby.code === lobbyCode);
  if (!lobby) {
    throw new Error("Lobby with this code does not exist");
  }
  const playerIndex = lobby.players.findIndex(
    (player) => player.name === playerName
  );
  if (playerIndex === -1) {
    throw new Error("Player not found in this lobby");
  }
  lobby.players.splice(playerIndex, 1);
}

function rollDice(player, reroll = [true, true, true, true, true]) {
    let lastRoll = player.currentTurn.getRollResults() || [0, 0, 0, 0, 0];
    if (!Array.isArray(lastRoll)) {
        lastRoll = [0, 0, 0, 0, 0];
    }
    let diceResults = lastRoll.map((result, index) => reroll[index] ? Math.floor(Math.random() * 6) + 1 : result);
    player.addRoll(diceResults);
    let possibleCombinations = getPossibleCombinations(player);
    return { diceResults, possibleCombinations };
}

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
            combinations.push({ value: upperSectionCombinations[lastResult - 1], count, sum });
            maxCount = Math.max(maxCount, count);
            count = 1;
            sum = sortedResults[i];
            lastResult = sortedResults[i];
        }
    }
    if (upperSectionCombinations[lastResult - 1]) {
        combinations.push({ value: upperSectionCombinations[lastResult - 1], count, sum });
    }
    maxCount = Math.max(maxCount, count);

    let totalSum = sortedResults.reduce((a, b) => a + b, 0);
    if (maxCount >= 3) {
        combinations.push({ value: 'Dreierpasch', count: totalSum });
    }
    if (maxCount >= 4) {
        combinations.push({ value: 'Viererpasch', count: totalSum });
    }
    if (combinations.some(comb => comb.count === 2) && combinations.some(comb => comb.count === 3)) {
        combinations.push({ value: 'Full House', count: 25 });
    }
    if (sortedResults.join(',').includes('1,2,3,4') || sortedResults.join(',').includes('2,3,4,5') || sortedResults.join(',').includes('3,4,5,6')) {
        combinations.push({ value: 'Kleine Straße', count: 30 });
    }
    if (sortedResults.join(',') === '1,2,3,4,5' || sortedResults.join(',') === '2,3,4,5,6') {
        combinations.push({ value: 'Große Straße', count: 40 });
    }
    if (maxCount === 5) {
        combinations.push({ value: 'Kniffel', count: 50 });
    }
    combinations.push({ value: 'Chance', count: totalSum });

    return combinations;
}

function selectCombination(lobbyCode, playerName, combination) {
    const lobby = lobbies.find(lobby => lobby.code === lobbyCode);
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
    points = selectedCombination ? selectedCombination.count : 0;
    player.useCombination(combination, points);
    player.endTurn();
    return { success: true, combination, points };
}

// Beispielaufruf zur Überprüfung

// const lobby = createLobby();
// const player = joinLobby(lobby.code, 'Alice');
// console.log(rollDice(player));
// console.log(rollDice(player, [true, true, false, false, false]));
// console.log(rollDice(player, [false, false, false, true, true]));
// console.log(selectCombination(lobby.code, player.name, 'Chance'));
// console.log(player.results);
// console.log(player.usedCombinations);
// console.log(rollDice(player));
// console.log(rollDice(player, [true, true, false, false, false]));
// console.log(rollDice(player, [false, false, false, true, true]));
// console.log(selectCombination(lobby.code, player.name, 'Kniffel'));
// console.log(player.results);
// console.log(player.usedCombinations);
// console.log('Upper Section Points:', player.calculateUpperSectionPoints());
// console.log('Lower Section Points:', player.calculateLowerSectionPoints());
// console.log('Total Points:', player.calculateTotalPoints());

module.exports = {
  createLobby,
  joinLobby,
  rollDice,
  selectCombination,
  getOpenLobbies,
  disconnectFromLobby,
};