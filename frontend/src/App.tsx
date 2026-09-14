import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import UploadDocument from "./pages/UploadDocument";
import SmartSearch from "./pages/SmartSearch";
import Notifications from "./pages/Notifications";
import Administration from "./pages/Administration";

import "./styles/index.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/documents" element={<Documents />} />

        <Route path="/upload" element={<UploadDocument />} />

        <Route path="/search" element={<SmartSearch />} />

        <Route path="/notifications" element={<Notifications />} />

        <Route
          path="/administration"
          element={<Administration />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;