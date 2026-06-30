// /* eslint-disable no-unused-vars */
// /* eslint-disable react-refresh/only-export-components */

// import { createContext, useEffect, useState } from "react";
// import axios from "axios"
// import { toast } from "react-hot-toast"
// import { io } from "socket.io-client"

// const backendUrl = import.meta.env.VITE_BACKEND_URL;

// axios.defaults.baseURL = backendUrl

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {

//     const [token, setToken] = useState(localStorage.getItem("token"));
//     const [authUser, setAuthUser] = useState(null);
//     const [onlineUsers, setOnlineUsers] = useState([])
//     const [socket, setSocket] = useState(null);


//     // Create function to verify if user is authenticated, set the user data if authenticated

//     const checkAuth = async () => {
//         try {
//             const { data } = await axios.get("/api/auth/check")

//             if (data.success) {
//                 setAuthUser(data.user)
//                 connectSocket(data.user)
//             }

//         } catch (error) {
//             toast.error(error.message)
//             console.log(error.message)
//         }

//     }

//     // Login and Register function to handle user auth and socket connection

//     const login = async (state, credentials) => {
//         try {
//             const { data } = await axios.post(`/api/auth/${state}`, credentials)

//             if (data.success) {
//                 setAuthUser(data.userData);
//                 connectSocket(data.userData);
//                 axios.defaults.headers.common["token"] = data.token
//                 setToken(data.token);
//                 // Store the token in the LocalStorage
//                 localStorage.setItem("token", data.token)
//                 toast.success(data.message)
//             } else {
//                 toast.error(data.message)
//             }

//         } catch (error) {
//             console.log(error.message)
//             toast.error(error.message)
//         }
//     }

//     // Logout function handle user logout and socket disconnection
//     // Removed async from this function
//     const logout = async () => {
//         localStorage.removeItem("token")
//         setToken(null)
//         setAuthUser(null)
//         setOnlineUsers([])
//         axios.defaults.headers.common["token"] = null;
//         toast.success("Logout Successful")
//         socket.disconnect()
//     }

//     // Update profile function to handle user profile updates.

//     const updateProfile = async (body) => {
//         try {

//             const { data } = await axios.put("/api/auth/update-profile", body)

//             if (data.success) {
//                 setAuthUser(data.user)
//                 toast.success("Profile updated")
//             }

//         } catch (error) {
//             console.log(error.message)
//             toast.error(error.message)
//         }
//     }

//     // Connect socket function to handle socket connection and online users real-time updates
//     // 4:15:00

//     const connectSocket = (userData) => {

//         if (!userData || socket?.connected) return;

//         // Creating new socket

//         const newSocket = io(backendUrl, {
//             query: {
//                 userId: userData._id
//             }
//         })

//         newSocket.connect()

//         setSocket(newSocket)

//         newSocket.on("getOnlineUsers", (userIds) => {
//             setOnlineUsers(userIds)
//         })

//     }

//     useEffect(() => {

//         if (token) {

//             // add the token for all the API request using Axios library
//             axios.defaults.headers.common["token"] = token
//         }

//         checkAuth()

//     }, [])

//     // Create a value object to Store data that persists through app

//     const value = {
//         axios,
//         authUser,
//         onlineUsers,
//         socket,
//         login,
//         logout,
//         updateProfile
//     }

//     // Returning a AuthContext Provider to wrap around main.jsx App
//     return (
//         <AuthContext.Provider value={value}>
//             {children}
//         </AuthContext.Provider>
//     )


// }

/* eslint-disable no-unused-vars */
/* eslint-disable react-refresh/only-export-components */

import { createContext, useEffect, useState } from "react";
import axios from "axios"
import { toast } from "react-hot-toast"
import { io } from "socket.io-client"

const backendUrl = import.meta.env.VITE_BACKEND_URL;

axios.defaults.baseURL = backendUrl

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([])
    const [socket, setSocket] = useState(null);


    // Create function to verify if user is authenticated, set the user data if authenticated

    const checkAuth = async () => {
        try {
            // Make sure to include the token in this request
            const { data } = await axios.get("/api/auth/check", {
                headers: {
                    token: token // Explicitly send the token
                }
            })

            if (data.success) {
                setAuthUser(data.user)
                connectSocket(data.user)
            }

        } catch (error) {
            console.log("CheckAuth error:", error)
            // Don't show toast error for auth check failures (user might not be logged in)
        }

    }

    // Login and Register function to handle user auth and socket connection

    const login = async (state, credentials) => {
        try {
            const { data } = await axios.post(`/api/auth/${state}`, credentials)

            if (data.success) {
                setAuthUser(data.userData);
                connectSocket(data.userData);
                axios.defaults.headers.common["token"] = data.token
                setToken(data.token);
                // Store the token in the LocalStorage
                localStorage.setItem("token", data.token)
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error.message)
            toast.error(error.response?.data?.message || error.message)
        }
    }

    // Logout function handle user logout and socket disconnection
    const logout = async () => {
        localStorage.removeItem("token")
        setToken(null)
        setAuthUser(null)
        setOnlineUsers([])
        axios.defaults.headers.common["token"] = null;
        toast.success("Logout Successful")
        if (socket) {
            socket.disconnect()
        }
    }

    // Update profile function to handle user profile updates.

    const updateProfile = async (body) => {
        try {

            const { data } = await axios.put("/api/auth/update-profile", body)

            if (data.success) {
                setAuthUser(data.user)
                toast.success("Profile updated")
            }

        } catch (error) {
            console.log(error.message)
            toast.error(error.response?.data?.message || error.message)
        }
    }

    // Connect socket function to handle socket connection and online users real-time updates

    const connectSocket = (userData) => {

        if (!userData || socket?.connected) return;

        // Creating new socket

        const newSocket = io(backendUrl, {
            query: {
                userId: userData._id
            }
        })

        newSocket.connect()

        setSocket(newSocket)

        newSocket.on("getOnlineUsers", (userIds) => {
            setOnlineUsers(userIds)
        })

    }

    useEffect(() => {

        if (token) {
            // Set the default headers first
            axios.defaults.headers.common["token"] = token
            // Then check auth
            checkAuth()
        }

    }, [token]) // Add token as dependency

    // Create a value object to Store data that persists through app

    const value = {
        axios,
        authUser,
        onlineUsers,
        socket,
        login,
        logout,
        updateProfile
    }

    // Returning a AuthContext Provider to wrap around main.jsx App
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )


}
