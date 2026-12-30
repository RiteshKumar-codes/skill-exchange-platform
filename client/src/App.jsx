import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import Search from "./pages/Search";
import Chat from "./pages/Chat";
import Notifications from "./pages/notifications";
import Sessions from "./pages/Sessions";

const App = () => {
  return (

    <BrowserRouter>

      <Navbar />

      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/chat"
            element={<Chat />}
          />

          <Route
            path="/notifications"
            element={<Notifications />}
          />
          <Route
            path="/sessions"
            element={<Sessions />}
          />
        </Route>

        <Route
          path="*"
          element={<NotFound />}
        />

        <Route
          element={<ProtectedRoute />}
        >
          <Route
            path="/search"
            element={<Search />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App;
