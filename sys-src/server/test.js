const { createLobby, closeLobby, joinLobby, rollDice, selectCombination, getOpenLobbies, disconnectFromLobby, getPossibleCombinations, Player } = require('./kniffel');
const request = require('supertest');
const app = require('./server');
const http = require('http');

describe('kniffel.js-Test', () => {
    let lobbies = [];

    beforeEach(() => {
        lobbies = [];
    });

    test('createLobby - should create a lobby with correct properties', () => {
        const lobby = createLobby();
        expect(lobby).toHaveProperty('code');
        expect(lobby).toHaveProperty('players');
        expect(lobby.players).toBeInstanceOf(Array);
        expect(lobby).toHaveProperty('gameData');
        expect(typeof lobby.code).toBe('string');
        closeLobby(lobby.code);
    });

    test('rollDice - should return correct number of dice results', () => {
        const lobby = createLobby();
        const player = joinLobby(lobby.code, 'Test Player');
        const { diceResults } = rollDice(player);
        expect(diceResults).toHaveLength(5);
        closeLobby(lobby.code);
    });
    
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
    
    test('getPossibleCombinations - should handle Kniffel correctly', () => {
        const player = new Player('Test Player');
        player.addRoll([1, 1, 1, 1, 1]); // Kniffel
        const combinations = getPossibleCombinations(player);
        expect(combinations).toEqual(expect.arrayContaining([
            { value: 'Kniffel', count: 50 },
        ]));
    });    

    test('disconnectFromLobby - should remove a player from a lobby', () => {
        const lobby = createLobby();
        joinLobby(lobby.code, 'Player1');
        joinLobby(lobby.code, 'Player2');
        disconnectFromLobby(lobby.code, 'Player1');
        const updatedLobby = lobbies.find(l => l.code === lobby.code);
        expect(updatedLobby.players).toHaveLength(1);
        closeLobby(lobby.code);
    });

    test('disconnectFromLobby - should throw an error if the lobby does not exist', () => {
        lobbies = [];
        expect(() => disconnectFromLobby('123', 'Player1')).toThrow('Lobby with this code does not exist');
    });

    test('disconnectFromLobby - should throw an error if the player does not exist', () => {
        const lobby = createLobby();
        joinLobby(lobby.code, 'Player2');
        expect(() => disconnectFromLobby(lobby.code, 'Player1')).toThrow('Player not found in this lobby');
        closeLobby(lobby.code);
    });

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

    test('POST /lobby - should create a new lobby and return it', async () => {
        const res = await request(app)
            .post('/lobby')
            .send();
        expect(res.statusCode).toEqual(200);
        console.log(res.text)
        const body = JSON.parse(res.text);
        expect(body).toHaveProperty('code');
        expect(body).toHaveProperty('players');
        expect(body).toHaveProperty('gameData');
    });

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

    test('POST /lobby/:lobbyCode/join - should return an error if the lobby does not exist', async () => {
        const res = await request(app)
            .post('/lobby/NonexistentLobby/join')
            .send({ playerName: 'Test Player' });
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });

    test('GET /lobby/open-lobbies - should return a list of open lobbies', async () => {
        const res = await request(app).get('/lobby/open-lobbies');
        expect(res.statusCode).toEqual(200);
        console.log(JSON.parse(res.text));
        const openLobbies = JSON.parse(res.text);
        expect(openLobbies).toBeInstanceOf(Array); // bekommt was aber kein array???
        openLobbies.forEach(lobby => {
            expect(lobby).toHaveProperty('code');
            expect(lobby).toHaveProperty('playerCount');
            expect(lobby).toHaveProperty('isFull');
        });
    });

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

    test('DELETE /lobby/:lobbyCode/players/:playerName - should return an error if the lobby does not exist', async () => {
        const res = await request(app)
            .delete('/lobby/NonexistentLobby/players/TestPlayer')
            .send();
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });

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
