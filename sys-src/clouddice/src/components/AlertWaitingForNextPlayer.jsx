import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import Alert from "@mui/material/Alert";

function AlertWaitingForNextPlayer({ isOpen }) {
  const [open, setOpen] = useState(false);

  var count = 0;
  useEffect(() => {
    count++;
    if (count == 0) {
      console.log(isOpen, "isOpen");
      setOpen(isOpen);
      count = 0;
    }
  }, [isOpen]);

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
