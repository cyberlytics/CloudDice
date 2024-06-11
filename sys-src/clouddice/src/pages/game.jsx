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
  const players = playerNames.map((name) => ({ name, points: 0 }));

  const dice = [true, true, true, true, true];
  const [checked, setChecked] = useState(dice.map(() => true));
  const [diceResults, setDiceResults] = useState([0, 0, 0, 0, 0]);
  const [possibleCombinations, setPossibleCombinations] = useState([]);
  const [countWurf, setCountWurf] = useState(0);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);

  function clickWuerfeln(count_dices = [true, true, true, true, true]) {
    setCountWurf(countWurf + 1);
    if (countWurf > 3) {
      //Es darf nicht mehr als drei mal gewürfelt werden
      return;
    } else {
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

  useEffect(() => {
    console.log(starting, "Starting");
    setWaitingForPlayer(!starting);
  }, [starting]);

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
              {players.map((player, index) => (
                <ListItem key={index}>
                  <ListItemAvatar>
                    <Avatar>{player.name.charAt(8)}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={player.name}
                    secondary={`Punkte: ${player.points}`}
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
