import dotenv from 'dotenv';
dotenv.config();

process.env.JWT_SECRET = 'test_secret_key_12345678901234567890';
console.log('Manually set JWT_SECRET:', process.env.JWT_SECRET);

import express from "express"
import cors from "cors"
import http from "http"
import { connectDB } from "./lib/db.js"
import userRouter from "./routes/user.route.js"
import messageRouter from "./routes/message.route.js"
import { Server } from "socket.io"

// Debug


// Debug - check if .env file exists and is readable
import fs from 'fs';
import path from 'path';

try {
    const envPath = path.resolve('.env');
    console.log('Looking for .env at:', envPath);
    console.log('.env file exists:', fs.existsSync(envPath));
    
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf8');
        console.log('.env file content (first 100 chars):', envContent.substring(0, 100));
        console.log('Has JWT_SECRET line:', envContent.includes('JWT_SECRET'));
    }
} catch (error) {
    console.log('Error reading .env:', error.message);
}

console.log('All process.env keys containing JWT:', Object.keys(process.env).filter(k => k.includes('JWT')));
console.log('JWT_SECRET value:', process.env.JWT_SECRET);


// End of Debug

const app = express()
const server = http.createServer(app)

// Initialize socket.io server

export const io = new Server(server, {
    cors: {origin: "*"},
})


// Store online users

export const userSocketMap = {}; // { userId: socketId }

// Socket.io connection handler

io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log("User connected", userId)

    if(userId) userSocketMap[userId] = socket.id
    // Emit online users to all connected clients

    io.emit("getOnlineUsers", Object.keys(userSocketMap))
    
    // Disconnect event
    
    socket.on("disconnect", () => {
        console.log("User disconnected", userId)
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap))
    })

})


// Middleware

app.use(express.json({
    limit: "4mb"
}))
app.use(cors())
app.use("/api/status", (req, res) => {
    res.send("Server running successfully")
})

// Routes Setup

app.use("/api/auth", userRouter)
app.use("/api/messages", messageRouter)

// Connnect to database

await connectDB()

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
    console.log(`Server running on PORT: ` + PORT)
})