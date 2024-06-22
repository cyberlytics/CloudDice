import React from "react";
import { FormGroup, FormControlLabel, Switch, Typography } from "@mui/material";

// DiceSelection-Komponente, die für die Anzeige und Steuerung der Würfelauswahl verantwortlich ist
const DiceSelection = ({ diceResults, checked, handleChange }) => {
  return (
    <FormGroup>
      {diceResults.map((die, index) => (
        <FormControlLabel
          control={
            // Schalter, der den Zustand (an/aus) basierend auf `checked[index]` anzeigt und bei Änderung `handleChange` aufruft
            <Switch
              checked={checked[index]}
              onChange={() => handleChange(index)}
              size="small"
            />
          }
          // Beschriftung für den Schalter, zeigt die Augenzahl des Würfels an
          label={
            <Typography style={{ fontSize: "1.2rem" }}>
              {`Würfel ${index + 1} Augenzahl: ${die}`}
            </Typography>
          }
          key={index}
        />
      ))}
    </FormGroup>
  );
};

export default DiceSelection; // Exportiert die Komponente für die Verwendung in anderen Teilen der Anwendung
