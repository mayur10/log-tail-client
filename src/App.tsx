import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import './App.css';


function App() {
  const [logs, setLogs] = useState<string[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const socket = io('ws://localhost:3000');
    socketRef.current = socket;

    socket.on("connection", () => {
      console.log("WS connected");
    });


    socket.on("logs-batch", (logs) => {
      setLogs(prevLogs => [...prevLogs, ...logs]);
    });

    socket.on("log", (log) => {
      setLogs(prevLogs => [...prevLogs, log]);
    });

    socket.on("disconnection", () => {
      console.log("WS disconnected");
    });

    socket.on("error", () => {
      console.log("Something went wrong in WS connection");
    })

    return () => {
      socket.disconnect();
      socketRef.current = null;
    }

  }, [])

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTo({
        top: logContainerRef.current.scrollHeight,
        behavior: "smooth"
      })
    }
  }, [logs])


  return (
    <>
      <div className="App">
        <div className="header">
          <h1> Logs Viewer</h1>
          <p>Real-time logs from server</p>
        </div>

        <div className="logs-container" ref={logContainerRef}>
          {logs && logs.map((log, idx) => (
            <div key={idx} className={`log-entry ${idx % 2 === 0 ? 'log-entry_even' : 'log-entry_odd'}`}>
              {log}
            </div>
          ))}
        </div>

      </div>
    </>
  )
}

export default App
