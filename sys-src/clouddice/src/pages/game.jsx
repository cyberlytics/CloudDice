import React from "react";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";

function Game() {
  // Dummy-Spielerdaten
  const players = [
    { name: "Spieler 1", points: 10 },
    { name: "Spieler 2", points: 20 },
    { name: "Spieler 3", points: 30 },
  ];

  // Dummy-Würfeldaten
  const dice = [1, 2, 3, 4, 5];

  // Ergebnisblatt-Kategorien
  const scorecardCategories = [
    "Einsen",
    "Zweien",
    "Dreien",
    "Vieren",
    "Fünfen",
    "Sechsen",
    "Gesamter oberer Bereich",
    "Bonus (bei 63 Punkten oder mehr)",
    "Dreierpasch",
    "Viererpasch",
    "Full House (25 Punkte)",
    "Kleine Straße (30 Punkte)",
    "Große Straße (40 Punkte)",
    "Kniffel (50 Punkte)",
    "Chance",
    "Gesamtsumme",
  ];

  return (
    <div>
      <Typography variant="h1" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>

      <Box border={1} p={1} m={2}>
        <Typography variant="h6">Runde: 1, Aktueller Spieler: 1</Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={3}>
          <Box border={1} p={2} m={2}>
            <Typography variant="body1">
              Liste der Spieler und deren Punkte:
            </Typography>
            <List>
              {players.map((player, index) => (
                <ListItem key={index}>
                  <ListItemAvatar>
                    <Avatar>{player.name.charAt(8)}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={player.name}
                    secondary={`Punkte: ${player.points}`}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Grid>
        <Grid item xs={6}>
          <Box border={1} p={2} m={2}>
            <Typography variant="h5">Würfelbereich:</Typography>
            {dice.map((die, index) => (
              <Typography variant="h6" key={index}>
                Würfel {index + 1}: {die}
              </Typography>
            ))}
            <Button
              variant="contained"
              onClick={() => {
                /* Hier würfeln Funktion aufrufen */
              }}
            >
              Würfeln
            </Button>
          </Box>
        </Grid>
        <Grid item xs={3}>
          <Box border={1} p={2} m={2}>
            <Typography variant="h5">Ergebnisblatt:</Typography>
            {scorecardCategories.map((category, index) => (
              <div key={index}>
                <Typography variant="h6">{category}:</Typography>
                <TextField variant="outlined" />
              </div>
            ))}
          </Box>
        </Grid>
      </Grid>
    </div>
  );
}

export default Game;
