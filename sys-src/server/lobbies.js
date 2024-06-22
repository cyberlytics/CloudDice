let lobbies = [];

// Funktion, die die Liste der Lobbys zurückgibt
function getLobbies() {
  return lobbies;
}

// Funktion zum Hinzufügen einer Lobby zur Liste
function addLobby(lobby) {
  lobbies.push(lobby);
}

// Funktion zum Entfernen einer Lobby aus der Liste basierend auf ihrem Index
function removeLobby(lobbyIndex) {
    lobbies.splice(lobbyIndex, 1);
}

module.exports = { lobbies, getLobbies, addLobby, removeLobby };
