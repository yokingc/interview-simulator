import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Session } from './pages/Session';
import { Report } from './pages/Report';
import { SessionDetail } from './pages/SessionDetail';
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/session/:id" element={<Session />} />
        <Route path="/report/:id" element={<Report />} />
        <Route path="/detail/:id" element={<SessionDetail />} />
      </Routes>
    </BrowserRouter>
  );
}
