import { useEffect, useState } from "react";
import BookValidationPage from "./BookValidationPage";
import BookManagementPage from "./BookManagementPage";
import AuthPage from "./auth/AuthPage";

export default function App() {
  const [locationHash, setLocationHash] = useState(window.location.hash);
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("bookclub.session") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const updateLocation = () => setLocationHash(window.location.hash);
    window.addEventListener("hashchange", updateLocation);
    return () => window.removeEventListener("hashchange", updateLocation);
  }, []);

  function authenticated(result) {
    const nextSession = { token: result.accessToken, user: result.utilisateur };
    sessionStorage.setItem("bookclub.session", JSON.stringify(nextSession));
    setSession(nextSession);
    window.location.hash = result.utilisateur?.role === "ADMIN" ? "#/admin" : "#/books";
  }

  function signOut() {
    sessionStorage.removeItem("bookclub.session");
    setSession(null);
    window.location.hash = "#/books";
  }

  if (locationHash === "#/auth") {
    return <AuthPage onAuthenticated={authenticated} onBackToCatalog={() => { window.location.hash = "#/books"; }} />;
  }
  if (locationHash === "#/admin") {
    return session?.user?.role === "ADMIN" ? <BookValidationPage /> : <BookManagementPage user={session?.user ?? null} onSignIn={() => { window.location.hash = "#/auth"; }} onSignOut={signOut} />;
  }
  return (
    <BookManagementPage
      user={session?.user ?? null}
      onSignIn={() => { window.location.hash = "#/auth"; }}
      onSignOut={signOut}
    />
  );
}
