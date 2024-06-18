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
  Tab,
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
  "Dreierpasch",
  "Viererpasch",
  "Full House",
  "Kleine Straße",
  "Große Straße",
  "Kniffel",
  "Chance",
];
const upperHalfCategories = [
  "Einser",
  "Zweier",
  "Dreier",
  "Vierer",
  "Fünfer",
  "Sechser",
];

const lowerHalfCategories = [
  "Dreierpasch",
  "Viererpasch",
  "Full House",
  "Kleine Straße",
  "Große Straße",
  "Kniffel",
  "Chance",
];

const Scorecard = ({
  LobbyId,
  ownName,
  possibleCombinations,
  setWaitingForPlayer,
  players,
  setCountWurf,
  waitingForPlayer,
}) => {
  const [usedCombinations, setUsedCombinations] = useState([]);
  const [upperHalfScore, setUpperHalfScore] = useState({});
  const [bonusAchieved, setBonusAchieved] = useState(false);
  const [totalPoints, setTotalPoints] = useState({});
  const [
    possibleCombinationsForOwnPlayer,
    setPossibleCombinationsForOwnPlayer,
  ] = useState(possibleCombinations);

  const buttonRefs = useRef(
    scorecardCategories.reduce((acc, category) => {
      acc[category] = null;
      return acc;
    }, {})
  );

  const [isButtonDisabled, setButtonDisabled] = useState(
    scorecardCategories.reduce((acc, category) => {
      acc[category] = false;
      return acc;
    }, {})
  );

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
    // Zuerst setzen wir die Farbe aller Buttons auf Standard
    Object.values(buttonRefs.current).forEach((button) => {
      button.style.backgroundColor = ""; // Standardfarbe, entfernt die grüne Farbe
      button.style.color = "";
    });

    // Dann setzen wir die Farbe der Buttons, die in den möglichen Kombinationen enthalten sind
    // und nicht in usedCombinations enthalten sind, auf Grün
    Object.entries(combinationsState).forEach((combination) => {
      if (usedCombinations === undefined) {
        if (buttonRefs.current[combination[1].value]) {
          buttonRefs.current[combination[1].value].style.backgroundColor =
            "green";
          buttonRefs.current[combination[1].value].style.color = "black";
        }
      } else {
        if (
          buttonRefs.current[combination[1].value] &&
          !(combination[1].value in usedCombinations)
        ) {
          buttonRefs.current[combination[1].value].style.backgroundColor =
            "green";
          buttonRefs.current[combination[1].value].style.color = "black";
        }
        // Buttons, die in usedCombinations enthalten sind, behalten ihre Standardfarbe
        usedCombinations.forEach((usedCombination) => {
          if (buttonRefs.current[usedCombination]) {
            buttonRefs.current[usedCombination].disabled = true;
            setButtonDisabled((prevState) => ({
              ...prevState,
              [usedCombination]: true,
            }));
            buttonRefs.current[usedCombination].style.backgroundColor = ""; // Standardfarbe
            buttonRefs.current[usedCombination].style.color = "";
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
          Object.values(buttonRefs.current).forEach((button) => {
            button.style.backgroundColor = "";
            button.style.color = "";
          });
          setPossibleCombinationsForOwnPlayer([]);
          setCountWurf(1);
        }
      })
      .catch((error) => {
        console.error("Fehler:", error);
      });
  }

  function getUpperHalfScore(playerName) {
    const url = `http://localhost:3000/lobby/${LobbyId}/player/${playerName}/uppersectionpoints`;
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Netzwerkantwort war nicht ok");
        }
        return response.json();
      })
      .then((data) => {
        setUpperHalfScore((prevScores) => ({
          ...prevScores,
          [playerName]: data.upperSectionPoints,
        }));
      })
      .catch((error) => {
        console.error("Es gab ein Problem mit der Fetch-Operation:", error);
      });
  }

  function checkForBonus(playerName) {
    const url = `http://localhost:3000/lobby/${LobbyId}/player/${playerName}`;
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Netzwerkantwort war nicht ok");
        }
        return response.json();
      })
      .then((data) => {
        if (data.bonusAchieved) {
          setBonusAchieved(true);
        }
        setTotalPoints((prevScores) => ({
          ...prevScores,
          [playerName]: data.totalPoints,
        }));
      })
      .catch((error) => {
        console.error("Es gab ein Problem mit der Fetch-Operation:", error);
      });
  }

  useEffect(() => {
    getUsedCombinations();
    enableButtonsBasedOnCombinations(possibleCombinations);
    setPossibleCombinationsForOwnPlayer(possibleCombinations);
  }, [possibleCombinations]);

  useEffect(() => {
    if (!players.hasOwnProperty("Spieler1") && players !== undefined) {
      Object.keys(players).forEach((playerName) => {
        getUpperHalfScore(playerName);
        checkForBonus(playerName);
      });
    }
  }, [waitingForPlayer]);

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
                <TableCell
                  key={playerName}
                  align="right"
                  sx={{
                    color:
                      playerName === ownName
                        ? usedCombinations.includes(category)
                          ? "black"
                          : "green"
                        : "black",
                  }}
                >
                  {playerName === ownName
                    ? players[playerName][category] === 0
                      ? possibleCombinationsForOwnPlayer.find(
                          (combination) => combination.value === category
                        )?.sum || 0
                      : players[playerName][category]
                    : players[playerName][category]}
                </TableCell>
              ))}
            </TableRow>
          ))}
          <TableRow key={"UpperArea"}>
            <TableCell component="th" scope="row">
              Gesamter oberer Bereich
            </TableCell>
            {Object.keys(players).map((playerName) => (
              <TableCell key={playerName} align="right">
                {upperHalfScore[playerName] || 0}
              </TableCell>
            ))}
          </TableRow>
          <TableRow key={"Bonus"}>
            <TableCell component="th" scope="row">
              Bonus (bei 63 Punkten oder mehr)
            </TableCell>
            {Object.keys(players).map((playerName) => (
              <TableCell key={playerName} align="right">
                {bonusAchieved ? 35 : 0}
              </TableCell>
            ))}
          </TableRow>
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
                <TableCell
                  key={playerName}
                  align="right"
                  sx={{
                    color:
                      playerName === ownName
                        ? usedCombinations.includes(category)
                          ? "black"
                          : "green"
                        : "black",
                  }}
                >
                  {playerName === ownName
                    ? players[playerName][category] === 0
                      ? possibleCombinationsForOwnPlayer.find(
                          (combination) => combination.value === category
                        )?.sum || 0
                      : players[playerName][category]
                    : players[playerName][category]}
                </TableCell>
              ))}
            </TableRow>
          ))}
          <TableRow key={"Gesamtsumme"}>
            <TableCell component="th" scope="row">
              Gesamtsumme
            </TableCell>
            {Object.keys(players).map((playerName) => (
              <TableCell key={playerName} align="right">
                {totalPoints[playerName] || 0}
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default Scorecard;
