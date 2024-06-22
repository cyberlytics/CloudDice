import React, { useState, useEffect } from "react";
import {
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  ListItemButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

// Hauptkomponente für die Home-Seite
function Home() {
  const navigate = useNavigate();
  const [lobbies, setLobbies] = useState([]); // Zustand zum Speichern der offenen Lobbies
  const [open, setOpen] = useState(true); // Zustand zum Steuern des Dialogs
  const [ownName, setOwnName] = useState(""); // Zustand zum Speichern des Spielernamens

  // Funktion zum Schließen des Dialogs
  const handleClose = () => {
    setOpen(false);
  };

  // Funktion zum Abbrechen und Setzen eines Default-Namens
  const handleAbbrechen = () => {
    setOwnName("Default");
    setOpen(false);
  };

  // Funktion zum Ändern des Spielernamens
  const handleNameChange = (event) => {
    setOwnName(event.target.value);
  };

  // Funktion zum Abrufen der offenen Lobbies vom Server
  const fetchLobbies = async () => {
    const response = await fetch("http://localhost:3000/lobby/open-lobbies");
    const data = await response.json();
    setLobbies(data);
  };

  // Funktion zum Erstellen einer neuen Lobby
  const createNewLobby = async () => {
    await fetch("http://localhost:3000/lobby", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        joinLobby(data.code, ownName, true); // Neue Lobby erstellen und direkt beitreten
      })
      .catch((error) => {
        console.error("Fehler beim Erstellen einer neuen Lobby:", error);
      });
  };

  // Funktion zum Beitreten einer Lobby
  const joinLobby = async (lobbyId, playerName, isHost) => {
    const response = await fetch(
      `http://localhost:3000/lobby/${lobbyId}/join`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          playerName,
        }),
      }
    );

    if (response.ok) {
      // Navigation zur Lobby-Seite nach erfolgreichem Beitritt
      navigate("/lobby", {
        state: {
          host: isHost,
          id: lobbyId,
          ownName: ownName,
        },
      });
    } else {
      console.error("Fehler beim Beitreten der Lobby:", response.statusText);
    }
  };

  // useEffect-Hook zum Abrufen der Lobbies bei der ersten Darstellung der Komponente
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
      <>
        <Dialog
          open={open}
          onClose={handleClose}
          aria-labelledby="form-dialog-title"
        >
          <DialogTitle id="form-dialog-title">
            Spielername festlegen
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              Bitte geben Sie Ihren Spielernamen ein.
            </DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              id="name"
              label="Spielername"
              type="text"
              fullWidth
              onChange={handleNameChange}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleAbbrechen} color="primary">
              Abbrechen
            </Button>
            <Button onClick={handleClose} color="primary">
              Speichern
            </Button>
          </DialogActions>
        </Dialog>
      </>
      <List>
        <ListItem>
          <ListItemText primary="Vorhandene Lobbies:" />
        </ListItem>
        <Divider />
        {lobbies.map((lobby, index) => (
          <ListItem key={index}>
            <ListItemText
              primary={`Lobby Nr. ${index + 1} : ${lobby.playerCount}/4`}
            />
            {lobby.isFull ? (
              "Lobby voll"
            ) : (
              <ListItemButton
                onClick={() => {
                  joinLobby(lobby.code, ownName, false);
                }}
              >
                <ListItemText primary="Lobby beitreten" />
              </ListItemButton>
            )}
          </ListItem>
        ))}
      </List>
    </div>
  );
}

export default Home;
