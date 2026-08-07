import express from "express"
import router from "./router.js"
import connectDB from "./db.js"

const PORT = 5000
const server = express()

server.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "http://localhost:4200")
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization")
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    if (req.method === "OPTIONS") {
        return res.sendStatus(200)
    }
    next()
})

server.use(express.json())
server.use(router)

connectDB().then(() => {
    server.listen(PORT, () => {
        console.log(`App is running on http://localhost:${PORT}`)
    })
})

// const express = require("express");
// const fs = require("fs");
// const path = require("path");
// const app = express();
// const PORT = 3000;
// app.get("/read/:filename", (req, res) => {
//     const fileName = req.params.filename;
//     const filePath = path.join(__dirname, "files", fileName);
//     if (fs.existsSync(filePath)) {
//         fs.readFile(filePath, "utf8", (err, data) => {
//             if (err) {
//                 return res.status(500).send("Error reading the file");
//             }
//             res.send({
//                 message: "File found",
//                 content: data
//             });
//         });

//     } else {
//         res.status(404).send({
//             message: "No such file exists"
//         });
//     }
// });
// app.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
// });