import { useState } from "react";
import "./App.css";
import { AuthForm } from "./components/AuthForm";
import { Dashboard } from "./components/Dashboard";

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(localStorage.getItem("token")),
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <main className="auth-wrapper">
        <AuthForm onSuccess={() => setIsAuthenticated(true)} />
      </main>
    );
  }

  return <Dashboard onLogout={handleLogout} />;
}

export default App;
