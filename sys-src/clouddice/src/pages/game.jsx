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
  const playersRef = useRef(playerNames);
  const [playerPoints, setPlayerPoints] = useState(playerNames.map(() => 0));

  const dice = [true, true, true, true, true];
  const [checked, setChecked] = useState(dice.map(() => true));
  const [diceResults, setDiceResults] = useState([0, 0, 0, 0, 0]);
  const [possibleCombinations, setPossibleCombinations] = useState([]);
  const [countWurf, setCountWurf] = useState(0);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const checkWaitingTimeout = useRef();

  //Da Übergabe nicht immer Fehlerfrei ist, werden hier nochmald die Player-Namen geholt
  async function getPlayerNames() {
    const response = await fetch("http://localhost:3000/lobby/open-lobbies");
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    playersRef.current = matchingLobby.players;
  }

  function getPlayerPoints(playerName) {
    const url = `http://localhost:3000/lobby/${LobbyId}/player/${playerName}?properties=totalPoints`;

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Netzwerkantwort war nicht ok");
        }
        return response.json();
      })
      .then((data) => {
        return data.totalPoints;
      })
      .catch((error) => {
        console.error("Es gab ein Problem mit der Fetch-Operation:", error);
      });
  }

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
    getPlayerNames();

    checkWaitingTimeout.current = setTimeout(checkWaitingStatus, 2000); // Alle 2 Sekunden erneut überprüfen
  }

  useEffect(() => {
    setWaitingForPlayer(!starting);
  }, [starting]);

  useEffect(() => {
    checkWaitingStatus();
    let points = [];
    playersRef.current.forEach((player, index) => {
      const tempPoints = getPlayerPoints(player);
      if (tempPoints == undefined) {
        points[index] = 0;
      } else {
        points[index] = tempPoints;
      }
    });
    setPlayerPoints(points);
  }, []);

  return (
    <div>
      <Typography variant="h1" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>

      <Box border={1} p={1} m={2}>
        <Typography variant="h6">Runde: 1, Aktueller Spieler: 1</Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={3}>
          <Box border={1} p={2} m={2}>
            <Typography variant="body1">
              Liste der Spieler und deren Punkte:
            </Typography>
            <List>
              {playersRef.current.map((player, index) => (
                <ListItem key={index}>
                  <ListItemAvatar>
                    <Avatar>{player.charAt(8)}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={player}
                    secondary={`Punkte: ${playerPoints[index]}`}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Grid>
        <Grid item xs={6}>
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
        <Grid item xs={3}>
          <Scorecard
            LobbyId={LobbyId}
            ownName={ownName}
            possibleCombinations={possibleCombinations}
            setWaitingForPlayer={setWaitingForPlayer}
          />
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
