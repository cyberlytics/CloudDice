import React, { useState, useEffect } from "react";
import {
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  ListItemButton,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

function Home() {
  const [lobbies, setLobbies] = useState([]);
  const navigate = useNavigate();

  const fetchLobbies = async () => {
    const response = await fetch("/api/lobbies");
    const data = await response.json();
    setLobbies(data);
  };

  const createNewLobby = async () => {
    navigate("/lobby", { state: { host: true } });
    const response = await fetch("/lobby", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        /* hier können Sie Daten senden, die der Server zum Erstellen einer Lobby benötigt */
      }),
    });

    if (response.ok) {
      fetchLobbies();
      navigate("/lobby", { state: { host: true } });
    } else {
      console.error(
        "Fehler beim Erstellen einer neuen Lobby:",
        response.statusText
      );
    }
  };

  const joinLobby = async (lobbyId) => {
    const response = await fetch(`/lobby/${lobbyId}/join`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        /* hier können Sie Daten senden, die der Server zum Beitreten einer Lobby benötigt */
      }),
    });

    if (response.ok) {
      fetchLobbies();
      navigate("/lobby", { state: { host: false, id: lobbyId } });
    } else {
      console.error("Fehler beim Beitreten der Lobby:", response.statusText);
    }
  };

  useEffect(() => {
    fetchLobbies();
  }, []);

  return (
    <div>
      <Typography variant="h2" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>
      <Button variant="contained" onClick={createNewLobby}>
        Neue Lobby erstellen
      </Button>

      <List>
        <ListItem>
          <ListItemText primary="Vorhandene Lobbies:" />
        </ListItem>
        <Divider />
        {lobbies.map((lobby, index) => (
          <ListItem key={index}>
            <ListItemText
              primary={`Lobby Nr. ${index + 1} : ${lobby.players.length}/${
                lobby.maxPlayers
              }`}
            />
            <ListItemButton onClick={() => joinLobby(lobby.id)}>
              <ListItemText primary="Lobby beitreten" />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  );
}

export default Home;
