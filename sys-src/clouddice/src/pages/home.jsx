import React from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import ListItemButton from "@mui/material/ListItemButton";

function Home() {
  return (
    <div>
      <Typography variant="h2" component="h2">
        Cloud Dice
      </Typography>
      <Typography variant="h3" component="h3">
        Eine Kniffel-Mehrspielerarena
      </Typography>
      <Button variant="contained">Neue Lobby erstellen</Button>

      <List>
        {/*HIER NUR DUMMIE WERTE*/}
        <ListItem>
          <ListItemText primary="Lobby Nr. 1 : 3/4" />
          <ListItemButton>
            <ListItemText primary="Lobby beitreten" />
          </ListItemButton>
        </ListItem>
        <Divider />
        <ListItem>
          <ListItemText primary="Lobby Nr. 2 : 1/4" />
          <ListItemButton>
            <ListItemText primary="Lobby beitreten" />
          </ListItemButton>
        </ListItem>
      </List>
    </div>
  );
}

export default Home;
