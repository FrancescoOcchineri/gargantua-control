import { Route, Routes } from "react-router";
import { RottaProtetta } from "./auth/RottaProtetta.jsx";
import { Layout } from "./components/Layout.jsx";
import Attivita from "./pages/Attivita.jsx";
import Chat from "./pages/Chat.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Luci from "./pages/Luci.jsx";
import NonTrovata from "./pages/NonTrovata.jsx";
import Programmazioni from "./pages/Programmazioni.jsx";
import Scene from "./pages/Scene.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<RottaProtetta />}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="luci" element={<Luci />} />
          <Route path="scene" element={<Scene />} />
          <Route path="programmazioni" element={<Programmazioni />} />
          <Route path="chat" element={<Chat />} />
          <Route path="attivita" element={<Attivita />} />
          <Route path="*" element={<NonTrovata />} />
        </Route>
      </Route>
    </Routes>
  );
}
