import { Link, NavLink } from "react-router-dom";
import { Ticket, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-slate-200 bg-white sticky top-0 z-50 shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link
          to="/events"
          className="flex items-center gap-2 text-xl font-bold text-indigo-600"
        >
          <Ticket size={25} />
          Evently
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium">
          <NavLink to="/events">Events</NavLink>

          {user && (
            <NavLink to="/my-bookings">My Bookings</NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin">Admin</NavLink>
          )}

          {user ? (
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 hover:bg-slate-200"
            >
              <LogOut size={16} />
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;