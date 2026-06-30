/* Authentication Middleware (Protecting Routes) 2:49:30 */
import User from '../models/user.model.js'
import jwt from 'jsonwebtoken'


/* export const protectRoute = async (req, res, next) => {
    try {
        
        const token = req.headers.token;

        // Decode token

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decoded.userId).select("-password");

        if(!user){
            return res.json({
                message: "User not found",
                success: false,
            })
        }

        req.user = user;

        next()

    } catch (error) {
        console.log(error)

        res.json({
            success: false,
            message: error.message
        })

    }
} */

export const protectRoute = async (req, res, next) => {
    try {

        console.log('=== AUTH DEBUG ===');
        console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
        console.log('req.headers.token:', req.headers.token);
        console.log('All headers:', Object.keys(req.headers));
        // Get token from headers (check both patterns - your app uses 'token' header)
        const token = req.headers.token || 
                     req.headers.authorization?.replace('Bearer ', '') || 
                     req.cookies?.token;

        // Check if token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from database (excluding password)
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token. User not found.'
            });
        }

        // Add user to request object
        req.user = user;
        next();

    } catch (error) {
        console.log('Auth middleware error:', error.message);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token.'
            });
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired.'
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Server error in authentication.'
        });
    }
};