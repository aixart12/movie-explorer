import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Shell from './components/Shell';
import Discover from './pages/Discover';
import MovieDetail from './pages/MovieDetail';
import People from './pages/People';
import PersonDetail from './pages/PersonDetail';
import Watchlist from './pages/Watchlist';
import './styles.css';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Discover />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/people" element={<People />} />
          <Route path="/actor/:id" element={<PersonDetail />} />
          <Route path="/director/:id" element={<PersonDetail />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="*" element={<Discover />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
