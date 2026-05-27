import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name") || "Support Professional";

  const handleLogout = async () => {
    try {
      await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/logout`, {
        withCredentials: true,
      });
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("name");
      localStorage.removeItem("email");
      navigate("/login");
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("name");
      localStorage.removeItem("email");
      navigate("/login");
    }
  };

  return (
    <div className="glass-navbar border-b border-[#21262d] px-4 md:px-8 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🎟️</span>
          <h1 className="text-xl font-bold tracking-tight text-white outfit-font glow-text">
            Ticket <span className="text-[#58a6ff]">Pilot</span>
          </h1>
        </Link>
        
        {/* Navigation Links - Only show if authenticated */}
        {token && (
          <div className="hidden md:flex items-center gap-1 text-sm font-medium">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-md transition ${
                location.pathname === "/"
                  ? "bg-[#21262d] text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              My Tickets
            </Link>
            <Link
              to="/create"
              className={`px-3 py-1.5 rounded-md transition ${
                location.pathname === "/create"
                  ? "bg-[#21262d] text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Create Ticket
            </Link>
            {(role === "admin" || role === "moderator") && (
              <Link
                to="/admin"
                className={`px-3 py-1.5 rounded-md transition ${
                  location.pathname === "/admin"
                    ? "bg-[#21262d] text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        )}
      </div>

      {token ? (
        <div className="flex items-center gap-4">
          {/* User badge */}
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-semibold text-gray-200">{name}</span>
            <span className="text-xs text-gray-400 capitalize">
              {role === "admin" ? (
                <span className="text-[#ff7b72] font-semibold">Administrator</span>
              ) : role === "moderator" ? (
                <span className="text-[#d29922] font-semibold">Moderator</span>
              ) : (
                <span>Customer</span>
              )}
            </span>
          </div>

          <div className="flex gap-2">
            {/* Mobile nav indicator */}
            <div className="md:hidden dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost btn-sm text-gray-300">
                Menu
              </label>
              <ul
                tabIndex={0}
                className="menu dropdown-content p-2 shadow-lg bg-[#161b22] border border-[#30363d] rounded-box w-52 mt-4"
              >
                <li>
                  <Link to="/" className="text-gray-300">My Tickets</Link>
                </li>
                <li>
                  <Link to="/create" className="text-gray-300">Create Ticket</Link>
                </li>
                {(role === "admin" || role === "moderator") && (
                  <li>
                    <Link to="/admin" className="text-gray-300">Admin Console</Link>
                  </li>
                )}
              </ul>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-sm btn-outline text-gray-300 hover:text-white border-[#30363d] hover:bg-[#21262d] rounded-md transition"
            >
              Logout
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-4">
          <Link
            to="/login"
            className="text-sm font-medium text-gray-300 hover:text-white px-3 py-1.5 rounded-md"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-sm font-medium bg-[#1f6feb] text-white hover:bg-[#388bfd] px-3.5 py-1.5 rounded-md transition"
          >
            Register
          </Link>
        </div>
      )}
    </div>
  );
};

export default Navbar;
