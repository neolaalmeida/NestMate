import { NavLink, useNavigate } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/meals", label: "Meal Planner" },
  { to: "/calendar", label: "Meal Calendar" },
  { to: "/groceries", label: "Groceries" },
  { to: "/compare-prices", label: "Compare Prices" },
  { to: "/budget", label: "Budget" },
  { to: "/ask", label: "Ask NestMate" },
  { to: "/settings", label: "Settings" },
];

function Navbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("selectedMeals");
    navigate("/", { replace: true });
  };

  return (
    <nav className="nestmate-navbar" aria-label="Main navigation">
      <NavLink to="/dashboard" className="nestmate-brand">
        🪺 NestMate
      </NavLink>

      <div className="nestmate-nav-links">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `nestmate-nav-link ${isActive ? "active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      <button
        type="button"
        className="nestmate-logout"
        onClick={logout}
      >
        Logout
      </button>
    </nav>
  );
}

export default Navbar;
