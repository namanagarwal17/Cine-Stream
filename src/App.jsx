import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { useFavorites } from './hooks/useFavorites';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const {
    favorites,
    favoritesCount,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  } = useFavorites();

  return (
    <div className="app-shell">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        favoritesCount={favoritesCount}
      />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                favorites={favorites}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                onClearFavorites={clearFavorites}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>
          Cine-Stream &bull; Powered by OMDb REST API &bull; Prodesk Sprint 8
        </p>
      </footer>
    </div>
  );
}
