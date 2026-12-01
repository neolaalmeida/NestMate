import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import AskNestmate from "./pages/AskNestmate";
import MealPlanner from "./pages/MealPlanner";
import GroceryPlanner from "./pages/GroceryPlanner";
import Budget from "./pages/Budget";
import PriceComparison from "./pages/PriceComparison";
import Settings from "./pages/Settings";
import WeeklyCalendar from "./pages/WeeklyCalendar";
import RecipeDetails from "./pages/RecipeDetails";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

function AppLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<Onboarding />} />

          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/meals" element={<MealPlanner />} />
            <Route path="/groceries" element={<GroceryPlanner />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/ask" element={<AskNestmate />} />
            <Route path="/compare-prices" element={<PriceComparison />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/calendar" element={<WeeklyCalendar />} />
            <Route path="/recipes/:id" element={<RecipeDetails />} />
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <div className="not-found-page">
              <h1>Page not found</h1>
              <p>The page you're looking for doesn't exist.</p>
              <a href="/">Return to NestMate</a>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;