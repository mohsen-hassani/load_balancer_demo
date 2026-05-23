import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState({ text: "", error: false });
  const { saveToken } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({ text: "", error: false });
    try {
      if (mode === "register") {
        await api.register(email, password);
        setMode("login");
        setMessage({ text: "Registered! Please log in.", error: false });
      } else {
        const data = await api.login(email, password);
        saveToken(data.access_token);
        navigate("/");
      }
    } catch (err) {
      setMessage({ text: err.message, error: true });
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h2>{mode === "login" ? "Login" : "Register"}</h2>
      {message.text && (
        <p style={{ color: message.error ? "red" : "green" }}>{message.text}</p>
      )}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
          />
        </div>
        <button type="submit" style={{ width: "100%", padding: 10 }}>
          {mode === "login" ? "Login" : "Register"}
        </button>
      </form>
      <p style={{ textAlign: "center", marginTop: 16 }}>
        {mode === "login" ? (
          <>
            No account?{" "}
            <button
              type="button"
              onClick={() => { setMode("register"); setMessage({ text: "", error: false }); }}
              style={{ background: "none", border: "none", color: "blue", cursor: "pointer" }}
            >
              Register
            </button>
          </>
        ) : (
          <>
            Have an account?{" "}
            <button
              type="button"
              onClick={() => { setMode("login"); setMessage({ text: "", error: false }); }}
              style={{ background: "none", border: "none", color: "blue", cursor: "pointer" }}
            >
              Login
            </button>
          </>
        )}
      </p>
    </div>
  );
}
