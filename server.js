const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

let users = {};

io.on("connection", (socket) => {

  socket.on("join", (username) => {
    users[socket.id] = username;
    io.emit("updateUsers", users);
  });

  socket.on("chatMessage", (data) => {
    io.emit("chatMessage", {
      user: users[socket.id],
      message: data.message,
      time: new Date().toLocaleTimeString()
    });
  });

  socket.on("privateMessage", (data) => {
    io.to(data.to).emit("privateMessage", {
      from: users[socket.id],
      message: data.message,
      time: new Date().toLocaleTimeString()
    });
  });

  socket.on("typing", () => {
    socket.broadcast.emit("typing", users[socket.id]);
  });

  socket.on("fileMessage", (data) => {
    io.emit("fileMessage", {
      user: users[socket.id],
      fileName: data.fileName,
      fileData: data.fileData,
      time: new Date().toLocaleTimeString()
    });
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("updateUsers", users);
  });

});

server.listen(3000, () => {
  console.log("🔥 Server running at http://localhost:3000");
});