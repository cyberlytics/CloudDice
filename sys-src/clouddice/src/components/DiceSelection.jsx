// DiceSwitches.jsx
import React from "react";
import { FormGroup, FormControlLabel, Switch, Typography } from "@mui/material";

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

export default DiceSelection;
