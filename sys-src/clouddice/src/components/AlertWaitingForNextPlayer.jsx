import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import Alert from "@mui/material/Alert";

function AlertWaitingForNextPlayer({ isOpen }) {
  const [open, setOpen] = useState(false);
  const [checkLobbyStatusTimeout, setCheckLobbyStatusTimeout] = useState(null);

  useEffect(() => {
    setOpen(isOpen);
    checkLobbyStatus();
  }, [isOpen]);

  async function checkLobbyStatus() {
    const response = await fetch(`http://localhost:3000/lobby/open-lobbies`);
    const data = await response.json();
    const matchingLobby = data.find((lobby) => lobby.code === LobbyId);
    if (matchingLobby.isGameStarted) {
      clearTimeout(checkLobbyStatusTimeout);
      if (startingPlayer === ownName) {
      } else {
      }
    } else {
      console.log("Warte auf Spielstart...");
      setCheckLobbyStatusTimeout(setTimeout(checkLobbyStatus, 2000)); // Alle 2 Sekunden erneut überprüfen
    }
  }

  return (
    <div>
      <Dialog
        open={open}
        disableEscapeKeyDown={true}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <Alert severity="info">Ein anderer Spieler ist gerade am Zug.</Alert>
      </Dialog>
    </div>
  );
}

export default AlertWaitingForNextPlayer;
