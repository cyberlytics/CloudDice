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

function Home() {
  const navigate = useNavigate();
  const [lobbies, setLobbies] = useState([]);
  const [open, setOpen] = useState(true);
  const [ownName, setOwnName] = useState("");

  const handleClose = () => {
    setOpen(false);
  };

  const handleAbbrechen = () => {
    setOwnName("Default");
    setOpen(false);
  };

  const handleNameChange = (event) => {
    setOwnName(event.target.value);
  };

  const fetchLobbies = async () => {
    const response = await fetch("http://localhost:3000/lobby/open-lobbies");
    const data = await response.json();
    console.log(data);
    setLobbies(data);
  };

  const createNewLobby = async () => {
    const response = await fetch("http://localhost:3000/lobby", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        joinLobby(data.code, ownName, true);
      })
      .catch((error) => {
        console.error("Fehler beim Erstellen einer neuen Lobby:", error);
      });
  };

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
      const playerData = await response.json();
      const playerNames = playerData.map((player) => player.name);
      console.log(playerNames);
      navigate("/lobby", {
        state: {
          host: isHost,
          id: lobbyId,
          players: playerNames,
          ownName: ownName,
        },
      });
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
