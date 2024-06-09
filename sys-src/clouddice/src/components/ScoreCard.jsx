// ScoreCard.jsx
import { Box, Button, Typography } from "@mui/material";
import React, { useState, useRef, useEffect } from "react";

// Ergebnisblatt-Kategorien
const scorecardCategories = [
  "Einser",
  "Zweier",
  "Dreier",
  "Vierer",
  "Fünfer",
  "Sechser",
  "Gesamter oberer Bereich",
  "Bonus (bei 63 Punkten oder mehr)",
  "Dreierpasch",
  "Viererpasch",
  "Full House",
  "Kleine Straße",
  "Große Straße",
  "Kniffel",
  "Chance",
  "Gesamtsumme",
];

const Scorecard = ({ LobbyId, ownName, possibleCombinations }) => {
  const buttonRefs = useRef(
    scorecardCategories.reduce((acc, category) => {
      acc[category] = null;
      return acc;
    }, {})
  );

  const [isButtonDisabled, setButtonDisabled] = useState(
    scorecardCategories.reduce((acc, category) => {
      acc[category] = true;
      return acc;
    }, {})
  );

  const [categoryScores, setCategoryScores] = useState(
    scorecardCategories.reduce((acc, category) => {
      acc[category] = 0;
      return acc;
    }, {})
  );

  const [usedCombinations, setUsedCombinations] = useState([]);

  // Funktion handleClickCategory hier einfügen
  function handleClickCategory(combination) {
    // const url = `http://localhost:3000/lobby/${LobbyId}/select-combination`;
    // const requestOptions = {
    //   method: "POST",
    //   headers: {
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify({
    //     playerName: ownName,
    //     combination: combination,
    //   }),
    // };
    // fetch(url, requestOptions)
    //   .then((response) => {
    //     if (!response.ok) {
    //       throw new Error("Fehler beim Auswählen der Kombination");
    //     }
    //     return response.json();
    //   })
    //   .then((data) => {
    //     console.log("Erfolg:", data);
    //     if (data.success) {
    //       setCategoryScores((prevScores) => ({
    //         ...prevScores,
    //         [data.combination]: data.points,
    //       }));
    //     }
    //   })
    //   .catch((error) => {
    //     console.error("Fehler:", error);
    //   });
    setCategoryScores((prevScores) => ({
      ...prevScores,
      [combination]: 10,
    }));
  }
  const enableButtonsBasedOnCombinations = (combinationsState) => {
    // Zuerst deaktivieren wir alle Buttons
    Object.values(buttonRefs.current).forEach((button) => {
      button.disabled = true;
    });
    setButtonDisabled(
      scorecardCategories.reduce((acc, category) => {
        acc[category] = true;
        return acc;
      }, {})
    );

    // Dann aktivieren wir die Buttons, die in den möglichen Kombinationen enthalten sind
    // und nicht in usedCombinations enthalten sind
    combinationsState.forEach((combination) => {
      if (
        buttonRefs.current[combination] &&
        !usedCombinations.includes(combination)
      ) {
        buttonRefs.current[combination].disabled = false;
        setButtonDisabled((prevState) => ({
          ...prevState,
          [combination]: false,
        }));
      }
    });

    // Buttons, die in usedCombinations enthalten sind, bleiben deaktiviert
    usedCombinations.forEach((combination) => {
      if (buttonRefs.current[combination]) {
        buttonRefs.current[combination].disabled = true;
        setButtonDisabled((prevState) => ({
          ...prevState,
          [combination]: true,
        }));
      }
    });
  };

  function getUsedCombinations() {
    const url = `http://localhost:3000/lobby/${LobbyId}/player/${ownName}`;

    fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        playerName: ownName,
        requestedProperties: "usedCombinations",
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
        setUsedCombinations(data.usedCombinations);
      })
      .catch((error) => {
        console.error("Es gab ein Problem mit der Fetch-Operation:", error);
      });
  }

  useEffect(() => {
    console.log(possibleCombinations, "HIER");
    enableButtonsBasedOnCombinations(possibleCombinations);
    getUsedCombinations();
  }, [possibleCombinations]);

  return (
    <Box border={1} p={2} m={2}>
      <Typography variant="h6">Ergebnisblatt:</Typography>
      {scorecardCategories.map((category, index) => (
        <Box key={index} display="flex" alignItems="center">
          <Button
            disabled={isButtonDisabled[category]}
            onClick={() => handleClickCategory(category)}
            ref={(el) => (buttonRefs.current[category] = el)}
          >
            {category}:
          </Button>
          <Typography variant="body1">{categoryScores[category]}</Typography>
        </Box>
      ))}
    </Box>
  );
};

export default Scorecard;
