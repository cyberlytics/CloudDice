const express = require("express");
const router = express.Router();
const { getLobbies, addLobby, removeLobby } = require('./lobbies.js');
const {
  createLobby,
  closeLobby,
  joinLobby,
  rollDice,
  selectCombination,
  getOpenLobbies,
  disconnectFromLobby,
  endTurnAndSelectNextPlayer,
  startGame,
  endGame,
  resetScores
} = require("./kniffel");

// Endpoint zum Erstellen einer neuen Lobby
router.post("/lobby", (req, res) => {
  try {
    const lobby = createLobby();
    const newLobbyJSON = lobby;
    res.json(newLobbyJSON);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Schließen einer Lobby anhand des Lobbycodes
router.delete("/lobby/:lobbyCode/close", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  try {
    closeLobby(lobbyCode);
    res.status(200).json({ message: "Lobby closed successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Beitritt eines Spielers zu einer Lobby anhand des Lobbycodes und Spielername
router.post("/lobby/:lobbyCode/join", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  const playerName = req.body.playerName;
  try {
    const player = joinLobby(lobbyCode, playerName);
    res.json(player);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Würfeln in einer Lobby für einen Spieler anhand des Lobbycodes und Spielername
router.post("/lobby/:lobbyCode/roll-dice", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  const playerName = req.body.playerName;
  const reroll = req.body.reroll || [true, true, true, true, true];
  try {
    const lobbies = getLobbies();
    const lobby = lobbies.find((lobby) => lobby.code === lobbyCode);
    if (!lobby) {
      throw new Error("Lobby with this code does not exist");
    }
    const player = lobby.players.find((player) => player.name === playerName);
    if (!player) {
      throw new Error("Player not found in this lobby");
    }
    const result = rollDice(player, reroll);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zur Auswahl einer Kombination durch einen Spieler in einer Lobby
router.post("/lobby/:lobbyCode/select-combination", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  const playerName = req.body.playerName;
  const combination = req.body.combination;
  try {
    const result = selectCombination(lobbyCode, playerName, combination);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Abrufen aller offenen Lobbys
router.get("/lobby/open-lobbies", (req, res) => {
  try {
    const openLobbies = getOpenLobbies();
    res.json(openLobbies);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Abrufen von Spielerinformationen in einer Lobby
router.get("/lobby/:lobbyCode/player/:playerName", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  const playerName = req.params.playerName;
  const requestedProperties = req.query.properties;

  try {
    const lobbies = getLobbies();
    const lobby = lobbies.find((lobby) => lobby.code === lobbyCode);
    if (!lobby) {
      throw new Error("Lobby with this code does not exist");
    }
    const player = lobby.players.find((player) => player.name === playerName);
    if (!player) {
      throw new Error("Player not found in this lobby");
    }

    const allowedProperties = [
      "name",
      "results",
      "usedCombinations",
      "totalPoints",
      "bonusAchieved",
    ];
    const propertiesToReturn = requestedProperties
      ? requestedProperties
          .split(",")
          .filter((prop) => allowedProperties.includes(prop))
      : allowedProperties;

    const playerInfo = {};
    propertiesToReturn.forEach((prop) => {
      if (prop === "totalPoints") {
        playerInfo[prop] = player.calculateTotalPoints();
      } else {
        playerInfo[prop] = player[prop];
      }
    });

    res.json(playerInfo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Trennen eines Spielers von einer Lobby
router.delete("/lobby/:lobbyCode/players/:playerName", (req, res) => {
  try {
    disconnectFromLobby(req.params.lobbyCode, req.params.playerName);
    res.status(200).send({ message: "Player disconnected from the lobby" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Starten eines Spiels in einer Lobby
router.post("/lobby/:lobbyCode/start", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  try {
      const startingPlayer = startGame(lobbyCode);
      res.json({ success: true, startingPlayer });
  } catch (error) {
      res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Beenden eines Spiels in einer Lobby
router.post("/lobby/:lobbyCode/end", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  try {
      endGame(lobbyCode);
      res.json({ success: true, message: 'Game ended' });
  } catch (error) {
      res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Zurücksetzen der Punkte in einer Lobby für ein neues Spiel
router.post("/lobby/:lobbyCode/reset", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  try {
      const startingPlayer = resetScores(lobbyCode);
      res.json({ success: true, message: 'Scores reset. Starting new game.', startingPlayer });
  } catch (error) {
      res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Beenden des aktuellen Spielzugs und Auswahl des nächsten Spielers
router.post("/lobby/:lobbyCode/endturn", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  try {
      const result = endTurnAndSelectNextPlayer(lobbyCode);
      res.json(result);
  } catch (error) {
      res.status(400).json({ error: error.message });
  }
});

// Endpoint zum Abrufen der oberen Sektionspunkte eines Spielers in einer Lobby
router.get("/lobby/:lobbyCode/player/:playerName/uppersectionpoints", (req, res) => {
  const lobbyCode = req.params.lobbyCode;
  const playerName = req.params.playerName;

  try {
    const lobbies = getLobbies();
    const lobby = lobbies.find((lobby) => lobby.code === lobbyCode);
    if (!lobby) {
      throw new Error("Lobby with this code does not exist");
    }
    const player = lobby.players.find((player) => player.name === playerName);
    if (!player) {
      throw new Error("Player not found in this lobby");
    }

    const upperSectionPoints = player.calculateUpperSectionPoints();
    res.json({ upperSectionPoints });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
