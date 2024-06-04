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
  const { host } = location.state || { host: false }; // Standardwert verwenden, wenn kein Zustand übergeben wurde
  const { LobbyId } = location.state || { id: 0 };
  const [players, setPlayers] = useState([]);

  const fetchPlayers = async () => {
    const response = await fetch(`/lobby/${LobbyId}/players`);
    const data = await response.json();
    setPlayers(data);
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  function startGame() {
    // Hier könnte der Server informiert werden, dass das Spiel gestartet werden soll

    navigate("/game");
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
            <ListItemText primary={player.name} />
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
