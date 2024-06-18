let lobbies = [];

function getLobbies() {
  return lobbies;
}

function addLobby(lobby) {
  lobbies.push(lobby);
}

function removeLobby(lobbyIndex) {
    lobbies.splice(lobbyIndex, 1);
}

module.exports = { lobbies, getLobbies, addLobby, removeLobby };
