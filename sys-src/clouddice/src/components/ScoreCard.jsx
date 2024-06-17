// ScoreCard.jsx
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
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
  players,
}) => {
  const [usedCombinations, setUsedCombinations] = useState([]);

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

  const combinations = possibleCombinations;

  /*const [categoryScores, setCategoryScores] = useState(
    scorecardCategories.reduce((acc, category) => {
      acc[category] = 0;
      return acc;
    }, {})
  );*/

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
        }
      })
      .catch((error) => {
        console.error("Fehler:", error);
      });
  }

  useEffect(() => {
    getUsedCombinations();
    enableButtonsBasedOnCombinations(possibleCombinations);
    console.log(combinations);
  }, [possibleCombinations]);

  return (
    <TableContainer
      component={Paper}
      style={{ maxHeight: "500px", overflowY: "auto" }}
    >
      <Table aria-label="score card" size="small">
        <TableHead>
          <TableRow>
            <TableCell>Kategorie</TableCell>
            {Object.keys(players).map((playerName) => (
              <TableCell key={playerName} align="right">
                {playerName}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {upperHalfCategories.map((category, index) => (
            <TableRow key={index}>
              <TableCell component="th" scope="row">
                <Button
                  disabled={isButtonDisabled[category]}
                  onClick={() => handleClickCategory(category)}
                  ref={(el) => (buttonRefs.current[category] = el)}
                >
                  {category}
                </Button>
              </TableCell>
              {Object.keys(players).map((playerName) => (
                <TableCell key={playerName} align="right">
                  {players[playerName][category] === 0
                    ? combinations.find(
                        (combination) => combination.value === category
                      )?.sum || 0
                    : players[playerName][category]}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {lowerHalfCategories.map((category, index) => (
            <TableRow key={index}>
              <TableCell component="th" scope="row">
                <Button
                  disabled={isButtonDisabled[category]}
                  onClick={() => handleClickCategory(category)}
                  ref={(el) => (buttonRefs.current[category] = el)}
                >
                  {category}
                </Button>
              </TableCell>
              {Object.keys(players).map((playerName) => (
                <TableCell key={playerName} align="right">
                  {players[playerName][category] === 0
                    ? combinations.find(
                        (combination) => combination.value === category
                      )?.sum || 0
                    : players[playerName][category]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default Scorecard;
