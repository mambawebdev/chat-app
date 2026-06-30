// Send Message

import cloudinary from "../lib/cloudinary.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import {io, userSocketMap} from "../server.js"

// Receive Messages

// Get List of Users (For Sidebar UI)

export const getUsersForSidebar = async (req, res) => {
    try {
        
        // Getting the userId from the request

        const userId = req.user._id;
        
        // Filter user from the list

        const filteredUsers = await User.find({
            // $ne is not equal to
            _id: {$ne: userId},
        }).select("-password")

        // Count the number of messages that have not been read

        const unseenMessages = {}

        // Find unseen message where the receiver is Variable userId

        const promises = filteredUsers.map(async (user) => {

            // Logic to get all unseen messages from the DB
            const messages = await Message.find({
                senderId: user._id,
                receiverId: userId,
                seen: false,
            })

            // Check the length of the messages that have not been read

            if(messages.length > 0){
                unseenMessages[user._id] = messages.length
            }

        })

        await Promise.all(promises);

        res.json({
            success: true,
            users: filteredUsers,
            unseenMessages
        })

    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: error.message,
            success: false
        })
    }
}

// Read Messages from Selected User 

export const getMessages = async (req, res) => {
    try {
        // Selected User from Client
        const {id: selectedUserId} = req.params;

        // Logged in user
        const myId = req.user._id;

        // Find all messages between users in DB
        const messages = await Message.find({
            $or: [
                {  senderId: myId, receiverId: selectedUserId, },
                {  senderId: selectedUserId, receiverId: myId, },
            ]
        })

        // When we open a chat or select a user all messages will be seen
        await Message.updateMany({
            senderId: selectedUserId,
            receiverId: myId,
        }, {seen: true})

        res.json({
            success: true,
            messages
        })

    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: error.message,
            success: false
        })
    }
}

// Mark message as seen for individual message

export const markMessageAsSeen = async (req, res) => {
    try {
        
        // Capture messageId from params

        const {id} = req.params;

        await Message.findByIdAndUpdate(id, { seen: true, })

        res.json({
            success: true,
        })

    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: error.message,
            success: false
        })
    }
}

// Send message to selectedUser

export const sendMessage = async (req, res) => {
    try {
        
        const {text, image} = req.body;
        const receiverId = req.params.id;
        // Capturing user data from Middleware
        const senderId = req.user._id;

        let imageUrl;

        if(image){
            // Upload image to Cloudinary Media Library
            const uploadResponse = await cloudinary.uploader.upload(image)
            // After uploading the image we will get the image URL and save it in the variable imageUrl
            imageUrl = uploadResponse.secure_url;
        }

        // Store message data in the DB using the Message Model

        const newMessage = await Message.create({
            senderId,
            receiverId,
            text,
            image: imageUrl,
        })
        // Using Socket.IO we can have the user that is receiving the message to receive it in real time.

        // Update message in the socket (emit the new message to the receiver's socket)

        const receiverSocketId = userSocketMap[receiverId]
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage)
        }

        res.json({
            success: true,
            newMessage
        })


    } catch (error) {
        console.log(error.message)
        res.json({
            message: error.message,
            success: false
        })
    }
}