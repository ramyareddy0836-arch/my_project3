const socket = io();
let myUsername = "";
let selectedUser = null;

function joinChat() {
  myUsername = document.getElementById("usernameInput").value;
  if (!myUsername) return;

  socket.emit("join", myUsername);

  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("chatContainer").classList.remove("hidden");
}

function sendMessage() {
  const input = document.getElementById("messageInput");
  const message = input.value;
  if (!message) return;

  if (selectedUser) {
    socket.emit("privateMessage", { to: selectedUser, message });
  } else {
    socket.emit("chatMessage", { message });
  }

  input.value = "";
}

document.getElementById("messageInput").addEventListener("input", () => {
  socket.emit("typing");
});

socket.on("chatMessage", (data) => {
  addMessage(`${data.user}: ${data.message} (${data.time})`, "received");
});

socket.on("privateMessage", (data) => {
  addMessage(`(Private) ${data.from}: ${data.message} (${data.time})`, "received");
});

socket.on("fileMessage", (data) => {
  const li = document.createElement("li");
  li.className = "received";
  li.innerHTML = `
    <strong>${data.user}</strong> (${data.time})<br>
    <a href="${data.fileData}" download="${data.fileName}">
      📎 ${data.fileName}
    </a>
  `;
  document.getElementById("messages").appendChild(li);
});

socket.on("typing", (user) => {
  document.getElementById("typing").innerText = user + " is typing...";
  setTimeout(() => {
    document.getElementById("typing").innerText = "";
  }, 1500);
});

socket.on("updateUsers", (users) => {
  const usersList = document.getElementById("usersList");
  usersList.innerHTML = "";

  for (let id in users) {
    const li = document.createElement("li");
    li.textContent = users[id];
    li.onclick = () => {
      selectedUser = id;
      alert("Private chat with " + users[id]);
    };
    usersList.appendChild(li);
  }
});

document.getElementById("fileInput").addEventListener("change", function () {
  const file = this.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function () {
    socket.emit("fileMessage", {
      fileName: file.name,
      fileData: reader.result
    });
  };

  reader.readAsDataURL(file);
});

function addMessage(msg, type) {
  const li = document.createElement("li");
  li.textContent = msg;
  li.className = type;
  document.getElementById("messages").appendChild(li);
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
}