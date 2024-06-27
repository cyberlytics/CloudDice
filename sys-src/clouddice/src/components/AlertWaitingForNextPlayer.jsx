import React, { useEffect, useState } from "react";
import { Dialog, Alert } from "@mui/material";

// Komponente, die ein Dialogfenster anzeigt, wenn auf den nächsten Spieler gewartet wird
function AlertWaitingForNextPlayer({ isOpen }) {
  const [open, setOpen] = useState(false); // Zustand, der steuert, ob der Dialog angezeigt wird

  // Aktualisiert den Zustand `open`, wenn sich die Prop `isOpen` ändert
  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  return (
    <div>
      <Dialog
        open={open} // Steuert die Sichtbarkeit des Dialogs
        disableEscapeKeyDown={true} // Verhindert das Schließen des Dialogs durch die Escape-Taste
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <Alert severity="info">Ein anderer Spieler ist gerade am Zug.</Alert> //
        Inhalt des Dialogs
      </Dialog>
    </div>
  );
}

export default AlertWaitingForNextPlayer; // Exportiert die Komponente für die Verwendung in anderen Teilen der Anwendung
