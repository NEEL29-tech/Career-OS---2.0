import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("Connecting to server...");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/v1/health"
        );

        const data = await response.json();

        setMessage(data.message);
      } catch (error) {
        setMessage("Backend connection failed!");
        console.error(error);
      }
    };

    checkBackend();
  }, []);

  return (
    <div>
      <h1>CareerOS 2.0</h1>
      <h2>Backend Connection Test</h2>
      <p>{message}</p>
    </div>
  );
}

export default App;