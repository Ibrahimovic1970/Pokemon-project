import React from 'react';
import PokemonGrid from './component/PokemonGrid/PokemonGrid';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="title-container">
          <h1 className="title">Pokédex</h1>
          <div className="pokeball-icon"></div>
        </div>
        <p className="subtitle">Temukan semua Pokemon favorit Anda!</p>
        <div className="header-pattern"></div>
      </header>

      <main className="app-main">
        <PokemonGrid />
      </main>

      <footer className="app-footer">
        <p>© 2023 Pokédex - Dibuat dengan React & Vite</p>
        <div className="footer-pokeballs">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="mini-pokeball"></div>
          ))}
        </div>
      </footer>
    </div>
  );
}

export default App;