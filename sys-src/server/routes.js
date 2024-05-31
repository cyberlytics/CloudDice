const express = require('express');
const router = express.Router();
const { createLobby, joinLobby, rollDice, selectCombination, getOpenLobbies, disconnectFromLobby } = require('./kniffel');

router.post('/lobby', (req, res) => {
    try {
        const lobby = createLobby();
        const newLobbyJSON = JSON.stringify(lobby);
        res.json(newLobbyJSON);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
router.post('/lobby/:lobbyCode/join', (req, res) => {
    const lobbyCode = req.params.lobbyCode;
    const playerName = req.body.playerName;
    try {
        const player = joinLobby(lobbyCode, playerName);
        res.json(JSON.stringify(player));
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.post('/lobby/:lobbyCode/roll-dice', (req, res) => {
    try {
        const count_dices = req.body.count_dices;
        const diceResults = rollDice(count_dices);
        res.json(JSON.stringify(diceResults));
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.post('/lobby/:lobbyCode/select-combination', (req, res) => {
    const lobbyCode = req.params.lobbyCode;
    const playerName = req.body.playerName;
    const combination = req.body.combination;
    const diceResults = req.body.diceResults;
    try {
        const updatedScore = selectCombination(lobbyCode, playerName, combination, diceResults);
        res.json(JSON.stringify(updatedScore));
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/lobby/open-lobbies', (req, res) => {
    try {
        const openLobbies = getOpenLobbies();
        res.json(JSON.stringify(openLobbies));
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/lobby/:lobbyCode/players/:playerName', (req, res) => {
    try {
        disconnectFromLobby(req.params.lobbyCode, req.params.playerName);
        res.status(200).send({ message: 'Player disconnected from the lobby' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
