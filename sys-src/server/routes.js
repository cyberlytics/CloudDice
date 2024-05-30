const express = require('express');
const router = express.Router();
const { createLobby, joinLobby, rollDice, selectCombination } = require('./kniffel');

router.post('/lobby', (req, res) => {
    const lobby = createLobby();
    res.json(lobby);
});

router.post('/lobby/:lobbyCode/join', (req, res) => {
    const lobbyCode = req.params.lobbyCode;
    const playerName = req.body.playerName;
    try {
        const player = joinLobby(lobbyCode, playerName);
        res.json(player);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.post('/lobby/:lobbyCode/roll-dice', (req, res) => {
    const count_dices = req.body.count_dices;
    const diceResults = rollDice(count_dices);
    res.json(diceResults);
});

router.post('/lobby/:lobbyCode/select-combination', (req, res) => {
    const lobbyCode = req.params.lobbyCode;
    const combination = req.body.combination;
    
    const updatedScore = selectCombination(lobbyCode, combination);
    res.json(updatedScore);
});

module.exports = router;
