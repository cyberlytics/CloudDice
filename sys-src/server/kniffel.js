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

module.exports = {
  createLobby,
  joinLobby,
  rollDice,
  selectCombination,
  getOpenLobbies,
  disconnectFromLobby,
};
