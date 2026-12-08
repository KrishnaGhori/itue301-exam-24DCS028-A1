import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) navigate("/my-appointments", { replace: true });
  }, [token, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password, phone })
        });
        setMode("login");
        setPassword("");
        setName("");
        setPhone("");
        setError("Registration successful. Please login.");
        return;
      }
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      login(data.user, data.token);
      navigate(data.user.role === "doctor" ? "/doctor" : "/my-appointments", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-layout">
      <div className="auth-intro">
        <span className="eyebrow">CLINIC APPOINTMENTS</span>
        <h1>Healthcare, scheduled simply.</h1>
        <p>Book, track and manage your clinic visits with MediSlot.</p>
      </div>
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>{mode === "login" ? "Welcome back" : "Create patient account"}</h2>
        {error && <div className="error-message">{error}</div>}
        {mode === "register" && (
          <>
            <label>Name
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label>Phone
              <input value={phone} onChange={(event) => setPhone(event.target.value)} pattern="[0-9]{10}" required />
            </label>
          </>
        )}
        <label>Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? "Please wait..." : (mode === "login" ? "Login" : "Register")}
        </button>
        <button
          className="link-button"
          type="button"
          onClick={() => {
            setError("");
            setMode((current) => current === "login" ? "register" : "login");
          }}
          style={{ width: "100%", marginTop: "12px" }}
        >
          {mode === "login" ? "Create a patient account" : "Back to login"}
        </button>
      </form>
    </section>
  );
}
