import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

function App() {
  const [userInfo, setUserInfo] = useState<any>(null);
  const [error, setError] = useState<string>("");

  const handleLoginSuccess = async (credentialResponse: any) => {
    if (!credentialResponse.credential) {
      setError("Missing Google credential token");
      return;
    }

    try {
      const response = await fetch("/auth/google/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ token: credentialResponse.credential }),
      });

      if (response.ok) {
        const data = await response.json();
        setUserInfo(data.user);
        setError("");
      } else {
        setError("Failed to login");
      }
    } catch (err) {
      setError("Error during login");
      console.error(err);
    }
  };

  const handleLoginError = () => {
    setError("Google login failed");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>MealMate 🍽️</h1>
      {userInfo ? (
        <div>
          <p>Bem-vindo(a), {userInfo.displayName || "utilizador"}</p>
        </div>
      ) : (
        <GoogleLogin onSuccess={handleLoginSuccess} onError={handleLoginError} />
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default App;
