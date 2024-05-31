const { createLobby, joinLobby, rollDice, selectCombination, getOpenLobbies, disconnectFromLobby } = require('./kniffel');
const request = require('supertest');
const app = require('./server'); 
const http = require('http');

describe('createLobby', () => {
    test('should create a lobby with correct properties', () => {
        const lobby = createLobby();
        console.log(lobby.code);
        expect(lobby).toHaveProperty('code');
        expect(lobby).toHaveProperty('players');
        expect(lobby.players).toBeInstanceOf(Array);
        expect(lobby).toHaveProperty('gameData');
        expect(typeof lobby.code).toBe('string');
    });
});

describe('rollDice', () => {
    test('should return correct number of dice results', () => {
        const count_dices = 5;
        const diceResults = rollDice(count_dices);
        console.log(diceResults);
        expect(diceResults.length).toBe(count_dices);
    });

    test('each dice result should be a number between 1 and 6', () => {
        const count_dices = 5;
        const diceResults = rollDice(count_dices);
        console.log(diceResults);
        diceResults.forEach(result => {
            expect(result).toBeGreaterThanOrEqual(1);
            expect(result).toBeLessThanOrEqual(6);
        });
    });
});

describe('disconnectFromLobby', () => {
    it('should remove a player from a lobby', () => {
        const lobbies = [
            { code: '123', players: [{ name: 'Player1' }, { name: 'Player2' }] },
            { code: '456', players: [{ name: 'Player3' }, { name: 'Player4' }] }
        ];
        disconnectFromLobby('123', 'Player1', lobbies);
        expect(lobbies[0].players).toHaveLength(1);
    });

    it('should throw an error if the lobby does not exist', () => {
        const lobbies = [];
        expect(() => disconnectFromLobby('123', 'Player1', lobbies)).toThrow('Lobby with this code does not exist');
    });

    it('should throw an error if the player does not exist', () => {
        const lobbies = [{ code: '123', players: [{ name: 'Player2' }] }];
        expect(() => disconnectFromLobby('123', 'Player1', lobbies)).toThrow('Player not found in this lobby');
    });
});

describe('getOpenLobbies', () => {
    it('should return a list of open lobbies', async () => {
        const lobbies = [
            { code: '123', players: [{ name: 'Player1' }, { name: 'Player2' }] },
            { code: '456', players: [{ name: 'Player3' }, { name: 'Player4' }, { name: 'Player5' }, { name: 'Player6' }] }
        ];
        const openLobbies = getOpenLobbies(lobbies);
        expect(openLobbies).toEqual([
            { code: '123', playerCount: 2, isFull: false },
            { code: '456', playerCount: 4, isFull: true }
        ]);
    });
});

let server;

beforeAll((done) => {
    server = http.createServer(app);
    server.listen(done);
});

afterAll((done) => {
    server.close(done);
});

describe('POST /lobby', () => {
    it('should create a new lobby and return it', async () => { 
        const res = await request(app)        
            .post('/lobby')
            .send();
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('code');
        expect(res.body).toHaveProperty('players');
        expect(res.body).toHaveProperty('gameData');
    });
});

describe('POST /lobby/:lobbyCode/join', () => {
    it('should add a player to a lobby and return the player', async () => {
        const lobby = await request(app)
            .post('/lobby')
            .send();
        const res = await request(app)
            .post(`/lobby/${lobby.body.code}/join`)
            .send({ playerName: 'Test Player' });
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('name');
        expect(res.body.name).toEqual('Test Player');
    });

    it('should return an error if the lobby does not exist', async () => {
        const res = await request(app)
            .post('/lobby/NonexistentLobby/join')
            .send({ playerName: 'Test Player' });
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });
});

describe('GET /lobby/open-lobbies', () => {
    it('should return a list of open lobbies', async () => {
        const res = await request(app).get('/lobby/open-lobbies');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toBeInstanceOf(Array);
        res.body.forEach(lobby => {
            expect(lobby).toHaveProperty('code');
            expect(lobby).toHaveProperty('playerCount');
            expect(lobby).toHaveProperty('isFull');
        });
    });
});

describe('DELETE /lobby/:lobbyCode/players/:playerName', () => {
    it('should remove a player from a lobby', async () => {
        const lobby = await request(app)
            .post('/lobby')
            .send();

        const player = await request(app)
            .post(`/lobby/${lobby.body.code}/join`)
            .send({ playerName: 'Test Player' });

        const res = await request(app)
            .delete(`/lobby/${lobby.body.code}/players/${player.body.name}`)
            .send();

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('message');
        expect(res.body.message).toEqual('Player disconnected from the lobby');
    });

    it('should return an error if the lobby does not exist', async () => {
        const res = await request(app)
            .delete('/lobby/NonexistentLobby/players/TestPlayer')
            .send();

        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });

    it('should return an error if the player does not exist', async () => {
        const lobby = await request(app)
            .post('/lobby')
            .send();

        const res = await request(app)
            .delete(`/lobby/${lobby.body.code}/players/NonexistentPlayer`)
            .send();

        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error');
    });
});
