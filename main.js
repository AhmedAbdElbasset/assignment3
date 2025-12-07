const fs = require("node:fs");
const path = require("node:path");
const filePath = path.resolve("./blog.txt");
// Part1: Core Modules
// 1. Use a readable stream to read a file in chunks and log each chunk
const readStream = fs.createReadStream(filePath, { encoding: "utf-8" });
readStream.on("data", (chunck) => {});

// 2. Use readable and writable streams to copy content from one file to another. (0.5 Grade)
const destPath = path.resolve("./dest.txt");
const writeStream = fs.createWriteStream(destPath);
readStream.on("data", (chunk) => {
  writeStream.write(chunk);
  console.log("File copied using streams");
});
// 3. Create a pipeline that reads a file, compresses it, and writes it to another fileb
const { createGzip } = require("node:zlib");
const zip = createGzip();
const zipFilePath = path.resolve("zipFilePath.gzip");
const writeFIleStream = fs.createWriteStream(zipFilePath);
// readStream.pipe(zip).pipe(writeFIleStream)

// Part2: Simple CRUD Operations Using HTTPconst http=require('node:http')
const http = require("node:http");
let port = 3000;
const dataPath = path.resolve("./data.json");
const jsonData = JSON.parse(fs.readFileSync(dataPath, { encoding: "utf-8" }));
const server = http.createServer((req, res) => {
  const { method, url } = req;
  // Create an API that adds a new user to your users stored in a JSON file.
  if (url === "/signup" && method === "POST") {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      const newUser = JSON.parse(data);
      jsonData.unshift(newUser);
      fs.writeFileSync(dataPath, JSON.stringify(jsonData, null, 2), {
        encoding: "utf-8",
      });

      res.writeHead(201, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "user added successfully" }));
    });
  }

  // 2. Create an API that updates an existing user
  else if (url.startsWith("/update/") && method === "PATCH") {
    let id = parseInt(url.split("/")[2]);
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      const updates = JSON.parse(data);

      const userIndex = jsonData.findIndex((user) => parseInt(user.id) === id);
      if (userIndex === -1) {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "User not found" }));
        return;
      }

      jsonData[userIndex] = { ...jsonData[userIndex], ...updates };

      fs.writeFileSync(dataPath, JSON.stringify(jsonData, null, 2), {
        encoding: "utf-8",
      });

      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          message: "User updated successfully",
          user: jsonData[userIndex],
        })
      );
    });
  }
  // 3. Create an API that deletes a User by ID. The user id should be retrieved from the URL
  else if (method === "DELETE" && url.startsWith("/user/")) {
    const id = parseInt(url.split("/")[2]);

    const userIndex = jsonData.findIndex((user) => parseInt(user.id) === id);

    if (userIndex === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "User not found" }));
    }

    jsonData.splice(userIndex, 1);

    fs.writeFile(dataPath, JSON.stringify(jsonData, null, 2), "utf8", () => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User deleted successfully" }));
    });

    return;
  } 
  // 4. Create an API that gets all users from the JSON file.
  else if (url === "/users" && method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Users", jsonData }));
  }
  // 5.Create an API that gets User by id
else if (method === "GET" && url.startsWith("/user/")) {
  const id = parseInt(url.split("/")[2]);

  const user = jsonData.find(user => parseInt(user.id) === id);

  if (!user) {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "User not found" }));
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ message: "User found", user }));
}

});
server.listen(port, "127.0.0.1", () => {
  console.log("Server is running", port);
});
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    ++port;
    server.listen(port, "127.0.0.1", () => {
      console.log("Server is running", port);
    });
  } else {
    server.on("close", () => {
      console.log("server is close");
    });
  }
});
