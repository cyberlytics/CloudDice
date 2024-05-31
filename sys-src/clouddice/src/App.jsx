import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./App.css";
import Home from "./pages/home";
import Lobby from "./pages/lobby";
import Game from "./pages/game";
import Result from "./pages/result";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />}></Route>
        <Route path="/lobby" element={<Lobby />}></Route>
        <Route path="/game" element={<Game />}></Route>
        <Route path="/result" element={<Result />}></Route>
      </Routes>
    </Router>
  );
}

export default App;
