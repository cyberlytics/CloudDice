import React, { useState, useEffect, useRef } from "react";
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
  const [players, setPlayers] = useState([]);
  const [startingPlayer, setStartingPlayer] = useState("");
  const {
    host = false,
    id: LobbyId = 0,
    ownName = "Default",
  } = location.state || {};
  const checkLobbyStatusTimeout = useRef();
  const playerTimeoutRef = useRef();

  const startGame = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/lobby/${LobbyId}/start`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        throw new Error("Netzwerkantwort war nicht ok");
      }
      const data = await response.json();
      console.log(data.startingPlayer.name);
      if (data.success) {
        setStartingPlayer(data.startingPlayer.name);
        if (data.startingPlayer.name === ownName) {
          navigate("/game", {
            state: {
              id: LobbyId,
              players: players,
              ownName: ownName,
              starting: true,
            },
          });
        } else {
          navigate("/game", {
            state: {
              id: LobbyId,
              players: players,
              ownName: ownName,
              starting: false,
            },
          });
        }
      }
    } catch (error) {
      console.error("Fehler beim Starten des Spiels:", error);
    }
  };

  async function getPlayerNames() {
    const response = await fetch("http://localhost:3000/lobby/open-lobbies");
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    console.log("Setplayer", matchingLobby.players);
    setPlayers(matchingLobby.players);
    playerTimeoutRef.current = setTimeout(getPlayerNames, 2000);
    console.log(playerTimeoutRef.current);
  }

  async function checkLobbyStatus() {
    const response = await fetch(`http://localhost:3000/lobby/open-lobbies`);
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    if (matchingLobby.isGameStarted) {
      clearTimeout(checkLobbyStatusTimeout.current);
      clearTimeout(playerTimeoutRef.current);
      if (startingPlayer === ownName) {
        navigate("/game", {
          state: {
            id: LobbyId,
            players: players,
            ownName: ownName,
            starting: true,
          },
        });
      } else {
        navigate("/game", {
          state: {
            id: LobbyId,
            players: players,
            ownName: ownName,
            starting: false,
          },
        });
      }
    } else {
      console.log("Warte auf Spielstart...");
      checkLobbyStatusTimeout.current = setTimeout(checkLobbyStatus, 2000); // Alle 2 Sekunden erneut überprüfen
    }
  }

  let count = 0;
  useEffect(() => {
    if (count == 0) {
      getPlayerNames();
      if (host == false) {
        checkLobbyStatus();
      }
    }
    count++;
    return () => {
      if (checkLobbyStatusTimeout.current) {
        clearTimeout(checkLobbyStatusTimeout.current);
      }
      if (playerTimeoutRef.current) {
        clearTimeout(playerTimeoutRef.current);
      }
    };
  }, []);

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
