import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:8000");

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joinedRoom, setJoinedRoom] = useState(""); // the room the user is currently IN
  const [message, setMessage] = useState("");
  const [msgHistory, setMsgHistory] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    socket.on("message", (data) => {
      if (!data.text) return;
      setMsgHistory((prev) => [...prev, { ...data, type: "chat" }]);
    });

    // System notifications (user joined, etc.)
    socket.on("system", (data) => {
      setMsgHistory((prev) => [...prev, { text: data.text, type: "system" }]);
    });

    return () => {
      socket.off("message");
      socket.off("system");
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgHistory]);

  const onJoinRoom = (e) => {
    e.preventDefault();
    if (!room.trim()) return;

    socket.emit("join-room", room);
    setJoinedRoom(room);
    setMsgHistory([]); // clear history when switching rooms
  };

  const onSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !joinedRoom) return;

    socket.emit("message", {
      text: message,
      username: username || "Anonymous",
      room: joinedRoom, // tell the server which room to broadcast to
    });

    setMessage("");
  };

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Socket.io Chat</h2>

      {/* Step 1: set username & join a room */}
      <form onSubmit={onJoinRoom} style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ display: "block", marginBottom: 8, padding: 8, width: "100%", boxSizing: "border-box" }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            placeholder="Room name (e.g. general, room-42)"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            style={{ flex: 1, padding: 8 }}
          />
          <button type="submit">Join Room</button>
        </div>
      </form>

      {/* Show which room the user is in */}
      {joinedRoom && (
        <div style={{ marginBottom: 12, color: "#555" }}>
          You are in: <strong>#{joinedRoom}</strong>
        </div>
      )}

      {/* Step 2: send messages — only enabled after joining */}
      <form onSubmit={onSendMessage} style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          placeholder={joinedRoom ? "Enter your message..." : "Join a room first"}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={!joinedRoom}
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit" disabled={!joinedRoom}>Send</button>
      </form>

      {/* Message list */}
      <div style={{ marginTop: 24, borderTop: "1px solid #ccc", paddingTop: 12 }}>
        <strong>Messages:</strong>
        {msgHistory.map((msg, index) =>
          msg.type === "system" ? (
            <div key={index} style={{ padding: "4px 0", color: "#999", fontStyle: "italic" }}>
              {msg.text}
            </div>
          ) : (
            <div key={index} style={{ padding: "4px 0" }}>
              <b>{msg.username}:</b> {msg.text}
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

export default App;
