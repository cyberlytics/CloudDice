import React, { useEffect, useState, useRef } from "react";
import { Button, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

function Result() {
  const navigate = useNavigate();
  const location = useLocation();
  // Extrahiert Variablen aus dem Location-State
  const {
    id: LobbyId = 0,
    players: playerNames = [],
    ownName = "Default",
  } = location.state || {};
  const [winner, setWinner] = useState("");
  const [scores, setScores] = useState({});
  const playersRef = useRef([]);

  // Holt Spieler-Namen basierend auf der Lobby-ID
  async function getPlayerNames() {
    const response = await fetch("http://localhost:3000/lobby/open-lobbies");
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    playersRef.current = matchingLobby.players;

    playersRef.current.map((player) => {
      const url = `http://localhost:3000/lobby/${LobbyId}/player/${player}?properties=totalPoints`;

      fetch(url)
        .then((response) => {
          if (!response.ok) {
            throw new Error("Netzwerkantwort war nicht ok");
          }
          return response.json();
        })
        .then((data) => {
          updateScore(player, data.totalPoints);
        })
        .catch((error) => {
          console.error("Es gab ein Problem mit der Fetch-Operation:", error);
        });
    });
  }

  let playerScores = {};
  // Aktualisiert die Punktzahl eines Spielers
  const updateScore = (playerName, newScore) => {
    setScores((prevScores) => ({
      ...prevScores,
      [playerName]: newScore,
    }));
    playerScores[playerName] = newScore;
    const highestScorer = Object.keys(playerScores).reduce((a, b) =>
      scores[a] > scores[b] ? a : b
    );
    console.log(highestScorer, "Game end");
    // Aktualisieren des Gewinners
    setWinner(highestScorer);
  };

  // Setzt die Lobby zurück für ein neues Spiel
  async function resetLobby() {
    const url = `http://localhost:3000/lobby/${LobbyId}/reset`;
    fetch(url, { method: "POST" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Fehler beim Neustarten der Lobby");
        } else {
          navigate("/lobby", {
            state: {
              host: true,
              id: LobbyId,
              ownName: ownName,
            },
          });
        }
      })
      .catch((error) => {
        console.error("Fehler:", error);
      });
  }

  // Schließt die Lobby und navigiert zurück zur Startseite
  async function closeLobby() {
    const response = await fetch(`http://localhost:3000/lobby/open-lobbies`);
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    if (matchingLobby) {
      const url = `http://localhost:3000/lobby/${LobbyId}/close`;
      fetch(url, { method: "DELETE" })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Fehler beim Beenden der Lobby");
          } else {
            navigate("/");
          }
        })
        .catch((error) => {
          console.error("Fehler:", error);
        });
    } else {
      navigate("/");
    }
  }

  // Initialisiert die Komponente
  useEffect(() => {
    getPlayerNames();
  }, []);

  // Render-Funktion der Komponente
  return (
    <div>
      <Typography variant="h1" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>
      <Typography variant="h4" component="h2">
        Spiel beendet
      </Typography>

      <Typography variant="h3" component="h3">
        Gewinner: {winner}
      </Typography>

      <Typography variant="h4" component="h3">
        Endstand:
      </Typography>
      {Object.entries(scores).map(([playerName, score]) => (
        <Typography key={playerName} variant="body1">
          - {playerName}: {score} Punkte
        </Typography>
      ))}

      <Button
        variant="contained"
        onClick={() => {
          resetLobby();
        }}
      >
        Neues Spiel
      </Button>

      <Button
        variant="contained"
        onClick={() => {
          closeLobby();
        }}
      >
        Zur Startseite
      </Button>
    </div>
  );
}

export default Result;
