import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs"

// Register or Sign Up User

export const signUp = async (req, res) => {
    
    const {fullName, email, password, bio} = req.body;

    try {
        
        if(!fullName || !email || !password || !bio){
            return res.status(400).json({
                message: "Missing details",
                success: false,
            })
        }

        // Create User and Encrypt password

        const user = await User.findOne({
            email
        })

        if(user){
            return res.status(400).json({
                message: "Account already exists",
                success: false,
            })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        // Create new User

        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            bio
        })

        // Create JWT Token to Authenticate User

        const token = generateToken(newUser._id)

        res.status(201).json({
            success: true,
            message: "Account created successfully.",
            userData: newUser,
            token
        })


    } catch (error) {

        console.log(error.message)
        res.status(500).json({
            success: false,
            message: error.message
        })
        
    }
}

// Login User

export const login = async (req, res) => {
    try {

        const {email, password} = req.body;

        if(!email || !password){
               return res.status(400).json({
                message: "Missing details",
                success: false,
            })
        }

        const userData = await User.findOne({
            email
        });

        // Checking password with Hashed Password

        const isPasswordCorrect = await bcrypt.compare(password, userData.password)

        if(!isPasswordCorrect){
            return res.status(400).json({
                message: "Invalid credentials",
                success: false
            })
        }

        const token = generateToken(userData._id)

        res.status(201).json({
            success: true,
            message: "Login successful.",
            userData,
            token
        })


    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

// Check User Authentication Status

export const checkAuth = (req, res) => {
    res.json({
        success: true,
        user: req.user,
    })
}

// Update User Profile

export const updateProfile = async (req, res) => {

    try {

        const {profilePic, bio, fullName} = req.body;

        const userId = req.user._id;

        let updatedUser;

        // Update name and bio? or all three?

        if(!profilePic){
            updatedUser = await User.findByIdAndUpdate(userId, {bio, fullName}, {new: true})
        }else{

            // If user inputs all three required fields

            const upload = await cloudinary.uploader.upload(profilePic);

            // Update User Data

            updatedUser = await User.findByIdAndUpdate(userId, {profilePic: upload.secure_url, bio, fullName}, {new: true})

        }

        res.status(200).json({
            success: true,
            user: updatedUser
        })



    } catch (error) {

        console.log(error.message)

        res.status(500).json({
            success: false,
            message: error.message
        })
        
    }

}