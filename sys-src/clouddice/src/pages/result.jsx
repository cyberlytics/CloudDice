import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";

function Result() {
  const {
    id: LobbyId = 0,
    players: playerNames = [],
    ownName = "Default",
  } = location.state || {};
  const [winner, setWinner] = useState("");
  const [scores, setScores] = useState({});
  const navigate = useNavigate();

  function checkEndresults() {
    console.log(playerNames);
    playerNames.map((player) => {
      const url = `http://localhost:3000/lobby/${LobbyId}/player/${player}`;

      fetch(url, {
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          playerName: player,
          requestedProperties: "totalPoints",
        }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Netzwerkantwort war nicht ok");
          }
          return response.json();
        })
        .then((data) => {
          console.log(data);
          updateScore(player, data.totalPoints);
        })
        .catch((error) => {
          console.error("Es gab ein Problem mit der Fetch-Operation:", error);
        });
    });
  }

  const updateScore = (playerName, newScore) => {
    setScores((prevScores) => ({
      ...prevScores,
      [playerName]: newScore,
    }));
    const highestScorer = Object.keys(scores).reduce((a, b) =>
      scores[a] > scores[b] ? a : b
    );

    // Aktualisieren des Gewinners
    setWinner(highestScorer);
  };

  async function resetLobby() {
    const url = `http://localhost:3000/lobby/${LobbyId}/reset`;
    fetch(url)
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

  async function closeLobby() {
    const url = `http://localhost:3000/lobby/${LobbyId}/close`;
    fetch(url)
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
  }

  useEffect(() => {
    checkEndresults();
  }, []);

  return (
    <div>
      <Typography variant="h1" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>
      <Typography variant="h1" component="h2">
        Spiel beendet
      </Typography>

      <Typography variant="h2" component="h3">
        Gewinner: {winner}
      </Typography>

      <Typography variant="h2" component="h3">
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
