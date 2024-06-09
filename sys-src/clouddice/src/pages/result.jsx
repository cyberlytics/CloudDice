import React, { useEffect } from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

function Result() {
  const {
    id: LobbyId = 0,
    players: playerNames = [],
    ownName = "Default",
  } = location.state || {};
  const [winner, setWinner] = useState("");
  const [scores, setScores] = useState({});

  //Gewinner und Punktestand abfragen
  function checkEndresults() {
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
      {scores.map((score, index) => (
        <Typography key={index} variant="body1">
          - Spieler {index + 1}: {score} Punkte
        </Typography>
      ))}

      <Button variant="contained">Neues Spiel</Button>

      <Button variant="contained">Zur Startseite</Button>
    </div>
  );
}

export default Result;
