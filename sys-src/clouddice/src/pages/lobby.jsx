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
  const [players, setPlayers] = useState([]);
  const [startingPlayer, setStartingPlayer] = useState("");
  const {
    host = false,
    id: LobbyId = 0,
    ownName = "Default",
  } = location.state || {};
  const [checkLobbyStatusTimeout, setCheckLobbyStatusTimeout] = useState(null);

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
      console.log(data.startingPlayer);
      if (data.success) {
        setStartingPlayer(data.startingPlayer);
        if (startingPlayer === ownName) {
          console.log(ownName, true);
          navigate("/game", {
            state: {
              id: LobbyId,
              players: players,
              ownName: ownName,
              starting: true,
            },
          });
        } else {
          console.log(ownName, true);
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

  function getPlayerNames() {
    fetch("http://localhost:3000/lobby/open-lobbies")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Netzwerkantwort war nicht ok");
        }
        return response.json();
      })
      .then((data) => {
        const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
        setPlayers(matchingLobby.players);
      })
      .catch((error) => {
        console.error("Fehler beim Abrufen der offenen Lobbys:", error);
      });
  }

  async function checkLobbyStatus() {
    const response = await fetch(`http://localhost:3000/lobby/open-lobbies`);
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    if (matchingLobby.isGameStarted) {
      clearTimeout(checkLobbyStatusTimeout);
      if (startingPlayer === ownName) {
        console.log(ownName, true);
        navigate("/game", {
          state: {
            id: LobbyId,
            players: players,
            ownName: ownName,
            starting: true,
          },
        });
      } else {
        console.log(ownName, false);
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
      setCheckLobbyStatusTimeout(setTimeout(checkLobbyStatus, 2000)); // Alle 2 Sekunden erneut überprüfen
    }
  }

  useEffect(() => {
    getPlayerNames();
    if (host == false) {
      checkLobbyStatus();
    }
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
