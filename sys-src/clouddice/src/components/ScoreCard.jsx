// ScoreCard.jsx
import {
  Box,
  Button,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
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
const upperHalfCategories = [
  "Einser",
  "Zweier",
  "Dreier",
  "Vierer",
  "Fünfer",
  "Sechser",
  "Gesamter oberer Bereich",
  "Bonus (bei 63 Punkten oder mehr)",
];

const lowerHalfCategories = [
  "Dreierpasch",
  "Viererpasch",
  "Full House",
  "Kleine Straße",
  "Große Straße",
  "Kniffel",
  "Chance",
  "Gesamtsumme",
];

const Scorecard = ({
  LobbyId,
  ownName,
  possibleCombinations,
  setWaitingForPlayer,
}) => {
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

  function handleClickCategory(combination) {
    const url = `http://localhost:3000/lobby/${LobbyId}/select-combination`;
    const requestOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        playerName: ownName,
        combination: combination,
      }),
    };
    fetch(url, requestOptions)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Fehler beim Auswählen der Kombination");
        }
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          setCategoryScores((prevScores) => ({
            ...prevScores,
            [data.combination]: data.points,
          }));
          endTurn();
        }
      })
      .catch((error) => {
        console.error("Fehler:", error);
      });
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
    Object.entries(combinationsState).forEach((combination) => {
      //console.log(combination[1].value, "combination");
      if (usedCombinations === undefined) {
        if (buttonRefs.current[combination[1].value]) {
          buttonRefs.current[combination[1].value].disabled = false;
          setButtonDisabled((prevState) => ({
            ...prevState,
            [combination[1].value]: false,
          }));
        }
      } else {
        if (
          buttonRefs.current[combination[1].value] &&
          !(combination[1].value in usedCombinations)
        ) {
          buttonRefs.current[combination[1].value].disabled = false;
          setButtonDisabled((prevState) => ({
            ...prevState,
            [combination[1].value]: false,
          }));
        }
        /// Buttons, die in usedCombinations enthalten sind, bleiben deaktiviert
        console.log(usedCombinations, "usedCombinations");
        usedCombinations.forEach((usedCombination) => {
          if (buttonRefs.current[usedCombination]) {
            buttonRefs.current[usedCombination].disabled = true;
            setButtonDisabled((prevState) => ({
              ...prevState,
              [usedCombination]: true,
            }));
          }
        });
      }
    });
  };

  function getUsedCombinations() {
    const url = `http://localhost:3000/lobby/${LobbyId}/player/${ownName}?properties=usedCombinations`;

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Netzwerkantwort war nicht ok");
        }
        return response.json();
      })
      .then((data) => {
        setUsedCombinations(Object.keys(data.usedCombinations));
      })
      .catch((error) => {
        console.error("Es gab ein Problem mit der Fetch-Operation:", error);
      });
  }

  function endTurn() {
    const url = `http://localhost:3000/lobby/${LobbyId}/endturn`;
    const requestOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    };
    fetch(url, requestOptions)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Fehler beim Auswählen der Kombination");
        }
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          if (data.nextPlayer === ownName) {
            setWaitingForPlayer(false);
          } else {
            setWaitingForPlayer(true);
          }
        }
      })
      .catch((error) => {
        console.error("Fehler:", error);
      });
  }

  useEffect(() => {
    getUsedCombinations();
    enableButtonsBasedOnCombinations(possibleCombinations);
  }, [possibleCombinations, buttonRefs]);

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
