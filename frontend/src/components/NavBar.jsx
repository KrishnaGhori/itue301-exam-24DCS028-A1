import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function NavBar() {
  const { token, role, logout } = useAuth();
  return (
    <header className="navbar">
      <Link className="brand" to={token ? "/my-appointments" : "/"}>
        <span className="brand-mark">M</span>
        <span>MediSlot</span>
      </Link>
      {token && (
        <nav className="nav-links">
          <Link to="/book">Book appointment</Link>
          <Link to="/my-appointments">My appointments</Link>
          {role === "doctor" && <Link to="/doctor">Doctor panel</Link>}
          <button className="link-button" type="button" onClick={logout}>Logout</button>
        </nav>
      )}
    </header>
  );
}
