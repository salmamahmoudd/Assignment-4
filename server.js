const express = require("express");
const fs = require("fs");
const port = 3000
const app = express();

app.use(express.json());

const USERS_FILE = "./users.json";

function readUsers() {
  const data = fs.readFileSync(USERS_FILE, "utf8");
  return JSON.parse(data);
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

app.post("/user", (req, res) => {
  const { name, age, email } = req.body;

  if (!name || !age || !email) {
    return res.status(400).send({ message: "All fields are required" });
  }

  const users = readUsers();
  if (users.find(u => u.email === email)) {
    return res.status(400).send({ message: "Email already exists." });
  }

  const newUser = { id: Date.now().toString(), name, age, email };
  users.push(newUser);
  saveUsers(users);

  res.status(201).send({ message: "User added successfully", user: newUser });
});

app.patch("/user/:id", (req, res) => {
  const { id } = req.params;
  const { name, age, email } = req.body;

  const users = readUsers();

  const userIndex = users.findIndex(u => u.id === id);
  if (userIndex === -1) {
    return res.status(404).send({ message: "User ID not found" });
  }

  if (email) {
    const emailExists = users.some(
      user => user.email === email && user.id !== id
    );

    if (emailExists) {
      return res.status(400).send({
        message: "Email already exists"
      });
    }
  }

  if (name) users[userIndex].name = name;
  if (age) users[userIndex].age = age;
  if (email) users[userIndex].email = email;

  saveUsers(users);

  res.send({
    message: "User updated successfully",
    user: users[userIndex]
  });
});

app.delete("/user/:id", (req, res) => {
  const { id } = req.params;
  const users = readUsers();
  const filteredUsers = users.filter(u => u.id !== id);

  if (users.length === filteredUsers.length) {
    return res.status(404).send({ message: "User ID not found" });
  }

  saveUsers(filteredUsers);
  res.send({ message: "User deleted successfully" });
});

app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();
  const filteredUsers = users.filter(u => u.name.toLowerCase() === name.toLowerCase());

  if (!filteredUsers.length) return res.status(404).send({ message: "No users found" });

  res.send(filteredUsers);
});

app.get("/user", (req, res) => {
  res.send(readUsers());
});

app.get("/user/filter", (req, res) => {
  const minAge = parseInt(req.query.minAge);
  const users = readUsers();
  const filteredUsers = users.filter(u => u.age >= minAge);

  if (filteredUsers.length === 0) {
    return res.status(404).send({ message: "User not found" });
  }

  res.send(filteredUsers);
});


app.get("/user/:id", (req, res) => {
  const { id } = req.params;
  const user = readUsers().find(u => u.id === id);
  if (!user) return res.status(404).send({ message: "User not found" });
  res.send(user);
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
});
