import React from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

function Result({ winner, scores }) {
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
