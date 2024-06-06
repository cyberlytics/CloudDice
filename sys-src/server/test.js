const { createLobby, closeLobby, joinLobby, rollDice, selectCombination, getOpenLobbies, disconnectFromLobby, getPossibleCombinations, Player} = require('./kniffel');
const request = require('supertest');
const app = require('./server');
const http = require('http');
const { join } = require('path');

describe('kniffel.js-Test', () => {

    //Test für createLobby, übnerprüft ob die Lobby mit den richtigen Eigenschaften erstellt wird
    test('createLobby - should create a lobby with correct properties', () => {
        const lobby = createLobby();
        expect(lobby).toHaveProperty('code');
        expect(lobby).toHaveProperty('players');
        expect(lobby.players).toBeInstanceOf(Array);
        expect(lobby).toHaveProperty('gameData');
        expect(typeof lobby.code).toBe('string');
        closeLobby(lobby.code);
    });

    //Test für closeLobby, überprüft ob die Lobby aus dem Array entfernt wird
    test('closeLobby - should remove a lobby from the lobbies array', () => {
        const lobby = createLobby();
        closeLobby(lobby.code);
        const openLobbies = getOpenLobbies();
        expect(openLobbies).not.toContain(lobby.code);
    });

    //Test für joinLobby, überprüft ob ein Spieler zur Lobby hinzugefügt wird
    test('joinLobby - should add a player to a lobby', () => {
        const lobby = createLobby();
        joinLobby(lobby.code, 'Test Player');
        expect(lobby.players).toHaveLength(1);
        expect(lobby.players[0].name).toEqual('Test Player');
        closeLobby(lobby.code);
    });

    //Test für rollDice, überprüft ob die richtige Anzahl an Würfelergebnissen zurückgegeben wird
    test('rollDice - should return correct number of dice results', () => {
        const lobby = createLobby();
        const player = joinLobby(lobby.code, 'Test Player');
        const { diceResults } = rollDice(player);
        expect(diceResults).toHaveLength(5);
        closeLobby(lobby.code);
    });
    
    //Test für rollDice, überprüft ob die Würfelergebnisse zwischen 1 und 6 liegen
    test('rollDice - each dice result should be a number between 1 and 6', () => {
        const lobby = createLobby();
        const player = joinLobby(lobby.code, 'Test Player');
        const { diceResults } = rollDice(player);
        diceResults.forEach(result => {
            expect(result).toBeGreaterThanOrEqual(1);
            expect(result).toBeLessThanOrEqual(6);
        });
        closeLobby(lobby.code);
    });

    //Test für getPossibleCombinations, überprüft ob die richtigen Kombinationen zurückgegeben werden
    test('getPossibleCombinations - should return correct combinations', () => {
        const player = new Player('Test Player');
        player.addRoll([1, 1, 1, 2, 3]);
        const combinations = getPossibleCombinations(player);
        expect(combinations).toEqual(expect.arrayContaining([
            { value: 'Einser', count: 3, sum: 3 },
            { value: 'Zweier', count: 1, sum: 2 },
            { value: 'Dreier', count: 1, sum: 3 },
            { value: 'Dreierpasch', count: 8},
            { value: 'Chance', count: 8 },
        ]));
    });

    //Test für selectCombination, überprüft ob Fehler ausgegeben wird, wenn die Lobby nicht existiert
    test('selectCombination - should throw an error if lobby does not exist', () => {
        expect(() => selectCombination('123', 'Test Player', 'Einser')).toThrow('Lobby with this code does not exist');
    });

    //Test für selectCombination, überprüft ob Fehler ausgegeben wird, wenn der Spieler nicht existiert
    test('selectCombination - should throw an error if player does not exist', () => {
        const lobby = createLobby();
        expect(() => selectCombination(lobby.code, 'NonExistentPlayer', 'Einser')).toThrow('Player not found in this lobby');
        closeLobby(lobby.code);
    });

    //Test für selectCombination, überprüft ob Fehler ausgegeben wird, wenn die Kombination bereits ausgewählt wurde
    test('selectCombination - should throw an error if combination already selected', () => {
        const lobby = createLobby();
        const player = joinLobby(lobby.code, 'Test Player');
        player.hasUsedCombination = jest.fn().mockReturnValue(true);
        expect(() => selectCombination(lobby.code, 'Test Player', 'Einser')).toThrow('Combination already selected');
        closeLobby(lobby.code);
    });

    //Test für selectCombination, überprüft ob die richtige Kombination ausgewählt wird
    test('selectCombination - should return correct points for selected combination', () => {
        const lobby = createLobby();
        const player = joinLobby(lobby.code, 'Test Player');
        player.hasUsedCombination = jest.fn().mockReturnValue(false);
        player.currentTurn = {
            getRollResults: jest.fn().mockReturnValue([1, 1, 1, 2, 3])
        };
        const possibleCombinations = getPossibleCombinations(player);
        const selectedCombination = selectCombination(lobby.code, player.name, 'Einser');
        expect(selectedCombination).toEqual({ success: true, combination: 'Einser', points: 3 });
        closeLobby(lobby.code);
    });

    //Test für disconnectFromLobby, überprüft ob ein Spieler aus der Lobby entfernt wird
    test('disconnectFromLobby - should remove a player from a lobby', () => {
        const lobby = createLobby();
        joinLobby(lobby.code, 'Player1');
        joinLobby(lobby.code, 'Player2');
        disconnectFromLobby(lobby.code, 'Player1');
        expect(lobby.players).toHaveLength(1);
        expect(lobby.players).not.toContain('Player1');
        closeLobby(lobby.code);
    });

    //Test für disconnectFromLobby, überprüft ob Fehler ausgegeben wird, wenn die Lobby nicht existiert
    test('disconnectFromLobby - should throw an error if the lobby does not exist', () => {
        lobbies = [];
        expect(() => disconnectFromLobby('123', 'Player1')).toThrow('Lobby with this code does not exist');
    });

    //Test für disconnectFromLobby, überprüft ob Fehler ausgegeben wird, wenn der Spieler nicht existiert
    test('disconnectFromLobby - should throw an error if the player does not exist', () => {
        const lobby = createLobby();
        joinLobby(lobby.code, 'Player2');
        expect(() => disconnectFromLobby(lobby.code, 'Player1')).toThrow('Player not found in this lobby');
        closeLobby(lobby.code);
    });

    //Lobbies werden nicht global gespeichert, deshalb kann dieser Test nicht funktionieren
    test('getOpenLobbies - should return a list of open lobbies', () => {
        lobbies = [
            { code: '123', players: [{ name: 'Player1' }, { name: 'Player2' }] },
            { code: '456', players: [{ name: 'Player3' }, { name: 'Player4' }, { name: 'Player5' }, { name: 'Player6' }] }
        ];
        const openLobbies = getOpenLobbies();
        const expectedOpenLobbies = [
            { code: '123', playerCount: 2, isFull: false },
            { code: '456', playerCount: 4, isFull: true }
        ];
        expect(openLobbies).toEqual(expectedOpenLobbies);
    });
});


describe('routes.js-Test', () => {
    let server;

    beforeAll((done) => {
        server = http.createServer(app);
        server.listen(done);
    });

    afterAll((done) => {
        server.close(done);
    });

    //Test für POST /lobby, überprüft ob eine neue Lobby erstellt wird
    test('POST /lobby - should create a new lobby and return it', async () => {
        const res = await request(app)
            .post('/lobby')
            .send();
        expect(res.statusCode).toEqual(200);
        const body = JSON.parse(res.text);
        expect(body).toHaveProperty('code');
        expect(body).toHaveProperty('players');
        expect(body).toHaveProperty('gameData');
    });

    //Test für POST /lobby/:lobbyCode/join, überprüft ob ein Spieler zur Lobby hinzugefügt wird
    test('POST /lobby/:lobbyCode/join - should add a player to a lobby and return the player', async () => {
        const lobbyResponse = await request(app)
            .post('/lobby')
            .send();
        const lobbyCode = JSON.parse(lobbyResponse.text).code;
        const res = await request(app)
            .post(`/lobby/${lobbyCode}/join`)
            .send({ playerName: 'Test Player' });
        expect(res.statusCode).toEqual(200);
        const player = JSON.parse(res.text);
        expect(player).toHaveProperty('name');
        expect(player.name).toEqual('Test Player');
    });

    //Test für POST /lobby/:lobbyCode/join, überprüft ob Fehler ausgegeben wird, wenn die Lobby nicht existiert
    test('POST /lobby/:lobbyCode/join - should return an error if the lobby does not exist', async () => {
        const res = await request(app)
            .post('/lobby/NonexistentLobby/join')
            .send({ playerName: 'Test Player' });
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });

    //Test für POST /lobby/open-lobbies, überprüft ob eine Liste von offenen Lobbies zurückgegeben wird
    test('GET /lobby/open-lobbies - should return a list of open lobbies', async () => {
        const res = await request(app).get('/lobby/open-lobbies');
        expect(res.statusCode).toEqual(200);
        const openLobbies = JSON.parse(res.text);
        expect(openLobbies).toBeInstanceOf(Array);
        openLobbies.forEach(lobby => {
            expect(lobby).toHaveProperty('code');
            expect(lobby).toHaveProperty('playerCount');
            expect(lobby).toHaveProperty('isFull');
        });
    });

    //Test für DELETE /lobby/:lobbyCode/players/:playerName, überprüft ob ein Spieler aus der Lobby entfernt wird
    test('DELETE /lobby/:lobbyCode/players/:playerName - should remove a player from a lobby', async () => {
        const lobbyResponse = await request(app)
            .post('/lobby')
            .send();
        const lobbyCode = JSON.parse(lobbyResponse.text).code;
        const playerResponse = await request(app)
            .post(`/lobby/${lobbyCode}/join`)
            .send({ playerName: 'Test Player' });
        const playerName = JSON.parse(playerResponse.text).name;
        const res = await request(app)
            .delete(`/lobby/${lobbyCode}/players/${playerName}`)
            .send();
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('message');
        expect(res.body.message).toEqual('Player disconnected from the lobby');
    });

    //Test für DELETE /lobby/:lobbyCode/players/:playerName, überprüft ob Fehler ausgegeben wird, wenn die Lobby nicht existiert
    test('DELETE /lobby/:lobbyCode/players/:playerName - should return an error if the lobby does not exist', async () => {
        const res = await request(app)
            .delete('/lobby/NonexistentLobby/players/TestPlayer')
            .send();
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });

    //Test für DELETE /lobby/:lobbyCode/players/:playerName, überprüft ob Fehler ausgegeben wird, wenn der Spieler nicht existiert
    test('DELETE /lobby/:lobbyCode/players/:playerName - should return an error if the player does not exist', async () => {
        const lobbyResponse = await request(app)
            .post('/lobby')
            .send();

        const lobbyCode = JSON.parse(lobbyResponse.text).code;

        const res = await request(app)
            .delete(`/lobby/${lobbyCode}/players/NonexistentPlayer`)
            .send();
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });
});
