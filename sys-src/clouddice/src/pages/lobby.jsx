import React, { useState, useEffect } from "react";
import {
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

function Lobby() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    host = false,
    id: LobbyId = 0,
    players = [],
    ownName = "Default",
  } = location.state || {};

  function startGame() {
    console.log(LobbyId);
    navigate("/game", {
      state: { id: LobbyId, players: players, ownName: ownName },
    });
  }

  return (
    <div>
      <Typography variant="h2" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>

      <Typography variant="h4" component="h4">
        Lobby {LobbyId}
      </Typography>
      <Typography variant="h4" component="h4">
        Liste der Spieler:
      </Typography>
      <List>
        {players.map((player, index) => (
          <ListItem key={index}>
            <ListItemText primary={player} />
          </ListItem>
        ))}
      </List>

      {host ? (
        <Button variant="contained" onClick={startGame}>
          Spiel starten
        </Button>
      ) : (
        <Typography variant="h4" component="h4">
          Warten auf den Host zum Starten des Spiels
        </Typography>
      )}
    </div>
  );
}

export default Lobby;
