import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home";
import AnimeDetail from "./pages/AnimeDetail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/anime/:slug" element={<AnimeDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
