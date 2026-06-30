/* eslint-disable no-unused-vars */
// Creating the Chat Message logic with contextProvider 4:36:00 -> 5:00:40

import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {


    const [messages, setMessages] = useState([]);
    // List of users for the left sidebar
    const [users, setUsers] = useState([])
    // Store ID of user that we want to chat with
    const [selectedUser, setSelectedUser] = useState(null)
    // Store UserID and the Unseen Messages with Key Value Pairs
    const [unseenMessages, setUnseenMessages] = useState({})
    const { socket, axios } = useContext(AuthContext);

    // Function to handle users on the sidebar

    const getUsers = async () => {
        try {

            const { data } = await axios.get("/api/messages/users")

            if (data.success) {
                setUsers(data.users)
                setUnseenMessages(data.unseenMessages)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error.message)
        }
    }

    // Function to get messages for SelectedUser

    const getMessages = async (userId) => {
        try {
            const { data } = await axios.get(`/api/messages/${userId}`);
            if (data.success) {
                setMessages(data.messages)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Function to send message to SelectedUser

    const sendMessage = async (messageData) => {
        try {

            const { data } = await axios.post(`/api/messages/send/${selectedUser._id}`, messageData)
            if (data.success) {
                setMessages((prevMessages) => [...prevMessages, data.newMessage])
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error.message)
        }
    }

    // Function to subscribe to message for SelectedUser

    const subscribeToMessages = async () => {
        if (!socket) return;

        // If socket is connected
        socket.on("newMessage", (newMessage) => {
            if (selectedUser && newMessage.senderId === selectedUser._id) {
                // This means that the chat is open for the selected user
                newMessage.seen = true
                // It will add the new message into the message state when we emit any new message in the socket
                setMessages((prevMessages) => [...prevMessages, newMessage])

                // API call to update seen property

                axios.put(`/api/messages/mark/${newMessage._id}`)
            } else {
                // A new message occurs but the senderId is not the same as the selectedUser
                setUnseenMessages((prevUnseenMessages) => ({

                    // Check if there is any unseen messages. If there is a number available we will increment it by 1, if there is no unseen message available we will add 1.

                    ...prevUnseenMessages, [newMessage.senderId]: prevUnseenMessages[newMessage.senderId] ? prevUnseenMessages[newMessage.senderId] + 1 : 1
                }))
            }
        })
    }

    // Function to unsubscribe from messages 

    const unsubscribeFromMessages = () => {
        if (socket) socket.off("newMessage")
    }

    useEffect(() => {
        subscribeToMessages()
        return () => unsubscribeFromMessages();
    }, [socket, selectedUser])


    const value = {
        messages,
        users,
        selectedUser,
        getUsers,
        getMessages,
        sendMessage,
        setSelectedUser,
        unseenMessages,
        setUnseenMessages
    }

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    )

}