// DiceSwitches.jsx
import React from "react";
import { FormGroup, FormControlLabel, Switch } from "@mui/material";

const DiceSelection = ({ diceResults, checked, handleChange }) => {
  return (
    <FormGroup>
      {diceResults.map((die, index) => (
        <FormControlLabel
          control={
            <Switch
              checked={checked[index]}
              onChange={() => handleChange(index)}
              size="small"
            />
          }
          label={`Würfel ${index + 1} Augenzahl: ${die}`}
          key={index}
        />
      ))}
    </FormGroup>
  );
};

export default DiceSelection;
