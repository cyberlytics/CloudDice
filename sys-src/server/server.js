const express = require("express");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
const routes = require("./routes");

const {
  createLobby,
  joinLobby,
  rollDice,
  selectCombination,
} = require("./kniffel");
const corsOptions = {
  allowedHeaders: ["Content-Type"],
};

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(cors(corsOptions));
app.use(express.json());
app.use(routes);

app.use(express.static(path.join(__dirname, "public")));

app.get("/socket.io/socket.io.js", (req, res) => {
  res.sendFile(
    path.resolve(
      __dirname,
      "node_modules",
      "socket.io",
      "client-dist",
      "socket.io.js"
    )
  );
});

// Socket.IO Event: Verbindung eines neuen Clients
io.on("connection", (socket) => {
  console.log("A user connected");

  socket.on("joinLobby", ({ lobbyCode, playerName }) => {
    try {
      const player = joinLobby(lobbyCode, playerName);
      console.log(`${playerName} joined lobby ${lobbyCode}`);
      socket.join(lobbyCode);
      io.to(lobbyCode).emit("playerJoined", player);
    } catch (error) {
      socket.emit("error", error.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

const port = 3000;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

module.exports = app;
