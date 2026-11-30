import { useEffect, useState } from "react";
import BookValidationPage from "./BookValidationPage";
import BookManagementPage from "./BookManagementPage";

export default function App() {
  const [locationHash, setLocationHash] = useState(window.location.hash);

  useEffect(() => {
    const updateLocation = () => setLocationHash(window.location.hash);
    window.addEventListener("hashchange", updateLocation);
    return () => window.removeEventListener("hashchange", updateLocation);
  }, []);

  if (locationHash === "#/books") {
    return <BookManagementPage />;
  }

  return <BookValidationPage />;
}
