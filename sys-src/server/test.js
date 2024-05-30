const { createLobby, joinLobby, rollDice, selectCombination } = require('./kniffel');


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

