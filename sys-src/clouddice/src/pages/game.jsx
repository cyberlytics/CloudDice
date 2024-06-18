import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import DiceSelection from "../components/DiceSelection";
import Scorecard from "../components/ScoreCard";
import AlertWaitingForNextPlayer from "../components/AlertWaitingForNextPlayer";

const scorecardCategories = [
  "Einser",
  "Zweier",
  "Dreier",
  "Vierer",
  "Fünfer",
  "Sechser",
  "Gesamter oberer Bereich",
  "Bonus (bei 63 Punkten oder mehr)",
  "Dreierpasch",
  "Viererpasch",
  "Full House",
  "Kleine Straße",
  "Große Straße",
  "Kniffel",
  "Chance",
  "Gesamtsumme",
];

function Game() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    id: LobbyId = 0,
    players: playerNames = [],
    ownName = "Default",
    starting = false,
  } = location.state || {};

  const dice = [true, true, true, true, true];
  const [checked, setChecked] = useState(dice.map(() => true));
  const [diceResults, setDiceResults] = useState([0, 0, 0, 0, 0]);
  const [possibleCombinations, setPossibleCombinations] = useState([]);
  const [countWurf, setCountWurf] = useState(1);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const checkWaitingTimeout = useRef();
  const checkEndTimeout = useRef();
  const [gameEnded, setGameEnded] = useState(false);
  const [countRounds, setCountRounds] = useState(1);

  function clickWuerfeln(count_dices = [true, true, true, true, true]) {
    setCountWurf(countWurf + 1);
    if (count_dices.every((d) => !d)) {
      return;
    } else if (countWurf <= 3) {
      fetch(`http://localhost:3000/lobby/${LobbyId}/roll-dice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ playerName: ownName, reroll: count_dices }),
      })
        .then((response) => response.json())
        .then((data) => {
          setDiceResults(data.diceResults);
          setPossibleCombinations(data.possibleCombinations);
        })
        .catch((error) => {
          console.error("Error:", error);
        });
    }
  }

  const handleChange = (index) => {
    setChecked((prevChecked) => {
      const newChecked = [...prevChecked];
      newChecked[index] = !newChecked[index];
      return newChecked;
    });
  };

  async function checkWaitingStatus() {
    const response = await fetch(`http://localhost:3000/lobby/open-lobbies`);
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    const currentIndex = matchingLobby.currentPlayerIndex;
    if (matchingLobby.players[currentIndex] === ownName) {
      setWaitingForPlayer(false);
    } else {
      setWaitingForPlayer(true);
    }

    checkWaitingTimeout.current = setTimeout(checkWaitingStatus, 2000); // Alle 2 Sekunden erneut überprüfen
  }

  async function checkForGameEnd() {
    const response = await fetch(`http://localhost:3000/lobby/open-lobbies`);
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    if (matchingLobby.gameEnded) {
      endGame();
      setGameEnded(true);
    }
    checkEndTimeout.current = setTimeout(checkForGameEnd, 2000); // Alle 2 Sekunden erneut überprüfen
  }

  useEffect(() => {
    setWaitingForPlayer(!starting);
  }, [starting]);

  useEffect(() => {
    checkWaitingStatus();
    checkForGameEnd();
  }, []);

  useEffect(() => {
    if (!playerScores.hasOwnProperty("Spieler1")) {
      Object.keys(playerScores).forEach((playerName) => {
        getPlayerPoints(playerName);
      });
    }
    if (countWurf > 3) {
      setCountWurf(1);
      setChecked([true, true, true, true, true]);
      setDiceResults([0, 0, 0, 0, 0]);
      setCountRounds(countRounds + 1);
    }
    if (countRounds > 13) {
      endGame();
    }
  }, [waitingForPlayer]);

  useEffect(() => {
    if (countWurf === 1) {
      setChecked([true, true, true, true, true]);
      setDiceResults([0, 0, 0, 0, 0]);
      setCountRounds(countRounds + 1);
    }
  }, [countWurf]);

  async function endGame() {
    const url = `http://localhost:3000/lobby/${LobbyId}/end`;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (response.ok) {
        clearTimeout(checkWaitingTimeout.current);
        clearTimeout(checkEndTimeout.current);
        navigate("/result", {
          state: { id: LobbyId, players: playersRef, ownName: ownName },
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Fehler beim Beenden des Spiels:", error.message);
    }
  }

  //________________________________
  const playersRef = useRef([]);

  const [playerScores, setPlayerScores] = useState({
    Spieler1: Object.fromEntries(
      scorecardCategories.map((category) => [category, 0])
    ),
    Spieler2: Object.fromEntries(
      scorecardCategories.map((category) => [category, 0])
    ),
    Spieler3: Object.fromEntries(
      scorecardCategories.map((category) => [category, 0])
    ),
    Spieler4: Object.fromEntries(
      scorecardCategories.map((category) => [category, 0])
    ),
  });

  const createInitialScores = (players, categories) => {
    const initialScores = {};
    players.forEach((player) => {
      initialScores[player] = {};
      categories.forEach((category) => {
        initialScores[player][category] = 0;
      });
    });
    return initialScores;
  };

  //Da Übergabe nicht immer Fehlerfrei ist, werden hier nochmald die Player-Namen geholt
  async function getPlayerNames() {
    const response = await fetch("http://localhost:3000/lobby/open-lobbies");
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    playersRef.current = matchingLobby.players;
    setPlayerScores(
      createInitialScores(playersRef.current, scorecardCategories)
    );
  }

  function getPlayerPoints(playerName) {
    const url = `http://localhost:3000/lobby/${LobbyId}/player/${playerName}?properties=usedCombinations`;

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Netzwerkantwort war nicht ok");
        }
        return response.json();
      })
      .then((data) => {
        const updatedScores = { ...playerScores };
        const points = data.usedCombinations;
        if (!updatedScores[playerName]) {
          console.log("Sollte eig. nicht vorkommen.");
          updatedScores[playerName] = {};
        }
        Object.keys(points).forEach((key) => {
          updatedScores[playerName][key] = points[key];
        });
        setPlayerScores(updatedScores);
      })
      .catch((error) => {
        console.error("Es gab ein Problem mit der Fetch-Operation:", error);
      });
  }

  useEffect(() => {
    getPlayerNames();
  }, []);

  return (
    <div
      style={{
        height: "100vh",
        width: "90vw",
        overflowX: "hidden",
        overflowY: "auto",
      }}
    >
      <Typography variant="h1" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>

      <Box
        border={1}
        p={1}
        m={2}
        style={{ maxHeight: "calc(100vh - 100px)", overflow: "auto" }}
      >
        <Typography variant="h6">Runde: {countRounds} / 13</Typography>
      </Box>

      <Grid container spacing={2} style={{ flexGrow: 1 }}>
        <Grid item xs={8}>
          <Scorecard
            LobbyId={LobbyId}
            ownName={ownName}
            possibleCombinations={possibleCombinations}
            setWaitingForPlayer={setWaitingForPlayer}
            players={playerScores}
            setCountWurf={setCountWurf}
            waitingForPlayer={waitingForPlayer}
          />
        </Grid>
        <Grid item xs={4}>
          <Box border={1} p={2} m={2}>
            <Typography variant="h6">Würfelbereich:</Typography>
            <Typography variant="body1">Wurf {countWurf - 1}/3</Typography>
            <DiceSelection
              diceResults={diceResults}
              checked={checked}
              handleChange={handleChange}
            />
            <Button
              variant="contained"
              onClick={() => {
                clickWuerfeln(checked);
              }}
              disabled={countWurf > 3}
            >
              Würfeln
            </Button>
          </Box>
        </Grid>
      </Grid>
      <Grid item xs={6}>
        <AlertWaitingForNextPlayer
          isOpen={waitingForPlayer}
        ></AlertWaitingForNextPlayer>
      </Grid>
      <Button
        onClick={() => {
          endGame();
        }}
      >
        Spiel beenden
      </Button>
    </div>
  );
}

export default Game;
