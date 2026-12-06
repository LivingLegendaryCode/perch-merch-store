import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import config from '../config/config.js';

export const authenticateUser = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: 'No authentication token provided' 
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || config.development.jwt.secret);
        
        // Find user
        const user = await User.findByPk(decoded.id);
        
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: 'User not found' 
            });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth error:', error);
        res.status(401).json({ 
            success: false, 
            message: 'Invalid authentication token' 
        });
    }
};

export const authenticateAdmin = async (req, res, next) => {
    if (!req.user) return authenticateUser(req, res, () => authenticateAdmin(req, res, next));
    try {
        if (!req.user?.isAdmin) {
            return res.status(403).json({ 
                success: false, 
                message: 'Admin access required' 
            });
        }
        next();
    } catch (error) {
        console.error('Admin auth error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during authentication' 
        });
    }
};

export const verifyAuth=(req,res)=>res.json({user:{id:req.user.id,username:req.user.username,isAdmin:req.user.isAdmin}});
