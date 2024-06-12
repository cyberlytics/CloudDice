import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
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
  //const [players, setPlayers] = useState(playersTemp);

  const dice = [true, true, true, true, true];
  const [checked, setChecked] = useState(dice.map(() => true));
  const [diceResults, setDiceResults] = useState([0, 0, 0, 0, 0]);
  const [possibleCombinations, setPossibleCombinations] = useState([]);
  const [countWurf, setCountWurf] = useState(0);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const checkWaitingTimeout = useRef();

  function clickWuerfeln(count_dices = [true, true, true, true, true]) {
    if (countWurf >= 3) {
      setChecked([true, true, true, true, true]);
      setDiceResults([0, 0, 0, 0, 0]);
    } else {
      setCountWurf(countWurf + 1);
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
      setCountWurf(0);
      setWaitingForPlayer(false);
    } else {
      setWaitingForPlayer(true);
    }

    checkWaitingTimeout.current = setTimeout(checkWaitingStatus, 2000); // Alle 2 Sekunden erneut überprüfen
  }

  useEffect(() => {
    setWaitingForPlayer(!starting);
    console.log("starting");
    console.log(!playerScores.hasOwnProperty("Spieler1"));
    if (
      playerScores != undefined &&
      playerScores != null &&
      !playerScores.hasOwnProperty("Spieler1")
    ) {
      const updatedScores = { ...playerScores };
      Object.keys(playerScores).forEach((playerName) => {
        console.log(playerScores[playerName]);
        const points = getPlayerPoints(playerName);
        if (!updatedScores[playerName]) {
          console.log("Sollte eig. nicht vorkommen.");
          updatedScores[playerName] = {};
        }
        Object.keys(points).forEach((key) => {
          updatedScores[playerName][key] = points[key]; // Speichert die Punkte unter dem entsprechenden Key
        });
      });
      setPlayerScores(updatedScores); // Aktualisiert playerScores mit den neuen Werten
    }
  }, [starting]);

  useEffect(() => {
    checkWaitingStatus();
  }, []);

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
        console.log(data.usedCombinations, "usedCombinations");
        return data.usedCombinations;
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
        <Typography variant="h6">Runde: 1, Aktueller Spieler: 1</Typography>
      </Box>

      <Grid container spacing={2} style={{ flexGrow: 1 }}>
        <Grid item xs={8}>
          <Scorecard
            LobbyId={LobbyId}
            ownName={ownName}
            possibleCombinations={possibleCombinations}
            setWaitingForPlayer={setWaitingForPlayer}
            players={playerScores}
          />
        </Grid>
        <Grid item xs={4}>
          <Box border={1} p={2} m={2}>
            <Typography variant="h6">Würfelbereich:</Typography>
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
              disabled={countWurf >= 3}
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
          clearTimeout(checkWaitingTimeout.current);
          navigate("/result", {
            state: { id: LobbyId, players: players, ownName: ownName },
          });
        }}
      >
        Spiel beenden
      </Button>
    </div>
  );
}

export default Game;
