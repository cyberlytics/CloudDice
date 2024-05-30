let lobbies = [];

function createLobby() {
    const lobbyCode = generateLobbyCode();
    const newLobby = {
        code: lobbyCode,
        players: [],
        gameData: {}
    };
    lobbies.push(newLobby);
    return newLobby;
}

function generateLobbyCode() {
    let code = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const codeLength = 6;

    for (let i = 0; i < codeLength; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    if (lobbies.some(lobby => lobby.code === code)) {
        return generateLobbyCode();
    }
    return code;
}

function joinLobby(lobbyCode, playerName) {
    const lobby = lobbies.find(lobby => lobby.code === lobbyCode);
    if (!lobby) {
        throw new Error('Lobby with this code does not exist');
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

module.exports = {
    createLobby, joinLobby, rollDice, selectCombination
};
