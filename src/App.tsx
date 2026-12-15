import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import RecoverPassword from './pages/RecoverPassword';
import Socio from './pages/Socio';
import RutaProtegida from './components/RutaProtegida';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recover" element={<RecoverPassword />} />

        <Route
          path="/dashboard"
          element={
            <RutaProtegida rol="administrativo">
              <Dashboard />
            </RutaProtegida>
          }
        />

        <Route
          path="/socio"
          element={
            <RutaProtegida rol="socio">
              <Socio />
            </RutaProtegida>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}