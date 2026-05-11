import { useReducer, useState } from "react";

// --- Types ---

type User = { username: string; email: string; roles: string[] };

type AuthState =
  | { type: "loggedOut" }
  | { type: "authenticating"; username: string }
  | { type: "loggedIn"; user: User; expiresAt: number }
  | { type: "loginError"; error: string; attempts: number; username: string }
  | { type: "sessionExpired"; username: string }
  | { type: "passwordReset"; email: string; token: string }
  | { type: "accountLocked"; username: string; lockedUntil: number };

type AuthEvent =
  | { type: "LOGIN"; username: string; password: string }
  | { type: "LOGIN_SUCCESS"; user: User }
  | { type: "LOGIN_FAILURE"; error: string }
  | { type: "LOGOUT" }
  | { type: "SESSION_TIMEOUT" }
  | { type: "INITIATE_RESET"; email: string }
  | { type: "RESET_COMPLETE" };

// --- Transition ---

function transition(state: AuthState, event: AuthEvent): AuthState {
  switch (event.type) {
    case "LOGIN":
      if (state.type === "loggedOut" || state.type === "sessionExpired")
        return { type: "authenticating", username: event.username };
      if (state.type === "loginError" && state.attempts < 3)
        return { type: "authenticating", username: event.username };
      return state;

    case "LOGIN_SUCCESS":
      if (state.type === "authenticating")
        return {
          type: "loggedIn",
          user: event.user,
          expiresAt: Date.now() + 8 * 60 * 60 * 1000,
        };
      return state;

    case "LOGIN_FAILURE":
      if (state.type === "authenticating") {
        const attempts = 1;
        if (attempts >= 3)
          return { type: "accountLocked", username: state.username, lockedUntil: Date.now() + 15 * 60 * 1000 };
        return { type: "loginError", error: event.error, attempts, username: state.username };
      }
      if (state.type === "loginError") {
        const attempts = state.attempts + 1;
        if (attempts >= 3)
          return { type: "accountLocked", username: state.username, lockedUntil: Date.now() + 15 * 60 * 1000 };
        return { ...state, error: event.error, attempts };
      }
      return state;

    case "LOGOUT":
      if (state.type === "loggedIn") return { type: "loggedOut" };
      return state;

    case "SESSION_TIMEOUT":
      if (state.type === "loggedIn")
        return { type: "sessionExpired", username: state.user.username };
      return state;

    case "INITIATE_RESET":
      if (state.type === "loggedOut" || state.type === "loginError")
        return {
          type: "passwordReset",
          email: event.email,
          token: Math.random().toString(36).slice(2, 10),
        };
      return state;

    case "RESET_COMPLETE":
      if (state.type === "passwordReset") return { type: "loggedOut" };
      return state;
  }
}

// --- Demo helpers ---

const DEMO_USER: User = {
  username: "ola.nordmann",
  email: "ola@example.com",
  roles: ["admin", "user"],
};

function simulateLogin(
  username: string,
  password: string,
  dispatch: (e: AuthEvent) => void
) {
  setTimeout(() => {
    if (password === "riktig") {
      dispatch({ type: "LOGIN_SUCCESS", user: { ...DEMO_USER, username } });
    } else {
      dispatch({ type: "LOGIN_FAILURE", error: "Ugyldig brukernavn eller passord" });
    }
  }, 1200);
}

// --- Component ---

export default function AuthFlow() {
  const [state, dispatch] = useReducer(transition, { type: "loggedOut" });

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>🔐 Autentisering</h1>

      <div style={styles.card}>
        <StateBadge state={state} />
        <Screen state={state} dispatch={dispatch} />
      </div>

      {/* Developer panel: trigger server events */}
      {state.type === "loggedIn" && (
        <div style={styles.devPanel}>
          <p style={{ margin: 0, color: "#718096", fontSize: "0.85rem" }}>
            Simuler serverhendelser:
          </p>
          <button
            style={{ ...styles.devBtn, background: "#744210" }}
            onClick={() => dispatch({ type: "SESSION_TIMEOUT" })}
          >
            ⏰ Sesjon utløper
          </button>
        </div>
      )}

      <pre style={styles.debug}>{JSON.stringify(state, null, 2)}</pre>
    </div>
  );
}

// --- Screens per state ---

function StateBadge({ state }: { state: AuthState }) {
  const map: Record<AuthState["type"], { label: string; color: string }> = {
    loggedOut:      { label: "Ikke innlogget",  color: "#4a5568" },
    authenticating: { label: "Autentiserer...", color: "#3182ce" },
    loggedIn:       { label: "Innlogget",       color: "#276749" },
    loginError:     { label: "Feil",            color: "#9b2c2c" },
    sessionExpired: { label: "Sesjon utløpt",   color: "#744210" },
    passwordReset:  { label: "Tilbakestilling", color: "#553c9a" },
    accountLocked:  { label: "Konto sperret",   color: "#702459" },
  };
  const { label, color } = map[state.type];
  return (
    <div style={{ ...styles.badge, background: color }}>
      Tilstand: <strong>{state.type}</strong> — {label}
    </div>
  );
}

function Screen({ state, dispatch }: { state: AuthState; dispatch: (e: AuthEvent) => void }) {
  switch (state.type) {
    case "loggedOut":
      return <LoginForm dispatch={dispatch} simulateLogin={simulateLogin} />;

    case "authenticating":
      return (
        <div style={styles.centered}>
          <div style={styles.spinner} />
          <p style={{ color: "#a0aec0" }}>Logger inn som <strong>{state.username}</strong>...</p>
          <p style={{ color: "#718096", fontSize: "0.8rem" }}>
            (Bruk passord "riktig" for å lykkes)
          </p>
        </div>
      );

    case "loggedIn":
      return (
        <div style={styles.centered}>
          <p style={{ fontSize: "3rem", margin: 0 }}>👋</p>
          <p style={{ fontSize: "1.2rem", margin: 0 }}>
            Hei, <strong>{state.user.username}</strong>!
          </p>
          <p style={{ color: "#a0aec0", margin: 0, fontSize: "0.9rem" }}>
            Roller: {state.user.roles.join(", ")}
          </p>
          <p style={{ color: "#718096", margin: 0, fontSize: "0.85rem" }}>
            Sesjonen utløper: {new Date(state.expiresAt).toLocaleTimeString("no-NO")}
          </p>
          <button
            style={{ ...styles.button, background: "#e53e3e", marginTop: "1rem" }}
            onClick={() => dispatch({ type: "LOGOUT" })}
          >
            Logg ut
          </button>
        </div>
      );

    case "loginError":
      return (
        <div style={styles.centered}>
          <p style={{ color: "#fc8181", fontWeight: "bold" }}>⚠️ {state.error}</p>
          <p style={{ color: "#a0aec0", fontSize: "0.85rem" }}>
            Forsøk {state.attempts} av 3
          </p>
          <LoginForm dispatch={dispatch} simulateLogin={simulateLogin} />
          <button
            style={{ ...styles.linkBtn }}
            onClick={() => {
              const email = prompt("Oppgi e-post for tilbakestilling:") ?? "";
              if (email) dispatch({ type: "INITIATE_RESET", email });
            }}
          >
            Glemt passord?
          </button>
        </div>
      );

    case "sessionExpired":
      return (
        <div style={styles.centered}>
          <p style={{ color: "#f6ad55", fontWeight: "bold" }}>
            ⏰ Sesjonen din er utløpt
          </p>
          <p style={{ color: "#a0aec0", fontSize: "0.9rem" }}>
            Logg inn igjen for å fortsette som <strong>{state.username}</strong>.
          </p>
          <LoginForm dispatch={dispatch} simulateLogin={simulateLogin} defaultUsername={state.username} />
        </div>
      );

    case "passwordReset":
      return (
        <div style={styles.centered}>
          <p style={{ fontSize: "2rem", margin: 0 }}>📧</p>
          <p style={{ fontWeight: "bold" }}>Sjekk innboksen din</p>
          <p style={{ color: "#a0aec0", fontSize: "0.9rem" }}>
            Vi har sendt en lenke til <strong>{state.email}</strong>.
          </p>
          <p style={{ fontFamily: "monospace", color: "#68d391" }}>
            (Demo-token: {state.token})
          </p>
          <button
            style={{ ...styles.button, background: "#48bb78" }}
            onClick={() => dispatch({ type: "RESET_COMPLETE" })}
          >
            Simuler: passord oppdatert
          </button>
        </div>
      );

    case "accountLocked":
      return (
        <div style={styles.centered}>
          <p style={{ fontSize: "2rem", margin: 0 }}>🔒</p>
          <p style={{ color: "#fc8181", fontWeight: "bold" }}>Kontoen er midlertidig sperret</p>
          <p style={{ color: "#a0aec0", fontSize: "0.9rem" }}>
            For mange mislykkede forsøk for <strong>{state.username}</strong>.
          </p>
          <p style={{ color: "#718096", fontSize: "0.85rem" }}>
            Prøv igjen {new Date(state.lockedUntil).toLocaleTimeString("no-NO")}
          </p>
        </div>
      );
  }
}

// --- Login Form ---

function LoginForm({
  dispatch,
  simulateLogin,
  defaultUsername = "",
}: {
  dispatch: (e: AuthEvent) => void;
  simulateLogin: (u: string, p: string, d: (e: AuthEvent) => void) => void;
  defaultUsername?: string;
}) {
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    dispatch({ type: "LOGIN", username, password });
    simulateLogin(username, password, dispatch);
    setPassword("");
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <label style={styles.label}>
        Brukernavn
        <input
          style={styles.input}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="brukernavn"
          required
        />
      </label>
      <label style={styles.label}>
        Passord
        <input
          style={styles.input}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder='skriv "riktig" for demo'
          required
        />
      </label>
      <button type="submit" style={{ ...styles.button, background: "#4299e1" }}>
        Logg inn
      </button>
    </form>
  );
}

// --- Styles ---

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1.5rem",
    fontFamily: "sans-serif",
    padding: "2rem",
    background: "#1a202c",
    minHeight: "100vh",
    color: "#e2e8f0",
  },
  heading: { fontSize: "2rem", margin: 0 },
  card: {
    background: "#2d3748",
    border: "1px solid #4a5568",
    borderRadius: "1rem",
    width: "360px",
    maxWidth: "90vw",
    overflow: "hidden",
  },
  badge: {
    padding: "0.5rem 1rem",
    fontSize: "0.8rem",
    color: "#e2e8f0",
    fontFamily: "monospace",
  },
  centered: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.75rem",
    padding: "2rem",
    textAlign: "center",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #4a5568",
    borderTop: "4px solid #4299e1",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    padding: "1.5rem",
    width: "100%",
    boxSizing: "border-box",
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
    fontSize: "0.85rem",
    color: "#a0aec0",
  },
  input: {
    padding: "0.6rem 0.75rem",
    background: "#1a202c",
    border: "1px solid #4a5568",
    borderRadius: "0.375rem",
    color: "#e2e8f0",
    fontSize: "0.95rem",
    outline: "none",
  },
  button: {
    padding: "0.75rem",
    border: "none",
    borderRadius: "0.5rem",
    color: "white",
    fontWeight: "bold",
    fontSize: "0.95rem",
    cursor: "pointer",
    width: "100%",
  },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#63b3ed",
    cursor: "pointer",
    fontSize: "0.85rem",
    textDecoration: "underline",
    padding: 0,
  },
  devPanel: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    background: "#2d3748",
    padding: "0.75rem 1.25rem",
    borderRadius: "0.5rem",
    border: "1px dashed #4a5568",
    fontSize: "0.85rem",
  },
  devBtn: {
    padding: "0.4rem 0.75rem",
    border: "none",
    borderRadius: "0.375rem",
    color: "white",
    fontSize: "0.8rem",
    cursor: "pointer",
  },
  debug: {
    background: "#2d3748",
    padding: "1rem",
    borderRadius: "0.5rem",
    fontSize: "0.75rem",
    color: "#718096",
    width: "360px",
    maxWidth: "90vw",
    overflow: "auto",
  },
};
