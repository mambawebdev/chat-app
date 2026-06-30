import jwt from 'jsonwebtoken';

export const generateToken = (userId) => {
    console.log('Generating token with JWT_SECRET:', !!process.env.JWT_SECRET);
    
    if (!process.env.JWT_SECRET) {
        throw new Error('jwt_secret is not defined');
    }
    
    return jwt.sign(
        { userId }, 
        process.env.JWT_SECRET, 
        { expiresIn: '7d' }
    );
};