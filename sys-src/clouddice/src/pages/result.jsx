import React from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

function Result() {
  return (
    <div>
      <Typography variant="h1" component="h2">
        Cloud Dice - Eine Kniffel-Mehrspielerarena
      </Typography>

      <Button variant="contained">Neue Lobby erstellen</Button>

      <Button variant="contained">Lobby beitreten</Button>
    </div>
  );
}

export default Result;
