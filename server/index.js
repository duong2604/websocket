import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const PORT = process.env.PORT || 8000;

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:5173" },
});

io.on("connection", (socket) => {
  console.log("a user connected!", socket.id);

  // Client calls this to enter a room
  socket.on("join-room", (room) => {
    // Leave all previous rooms (except the default socket.id room)
    socket.rooms.forEach((r) => {
      if (r !== socket.id) socket.leave(r);
    });

    socket.join(room);
    console.log(`${socket.id} joined room: ${room}`);

    // Notify everyone in the room that a new user arrived
    io.to(room).emit("system", { text: `A new user joined room "${room}"` });
  });

  socket.on("message", (data) => {
    // Only broadcast to sockets inside the same room
    io.to(data.room).emit("message", {
      text: data.text,
      username: data.username,
      id: socket.id,
    });
  });

  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`server running at http://localhost:${PORT}`);
});
