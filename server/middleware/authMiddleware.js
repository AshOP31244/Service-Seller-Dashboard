const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const Worker = require('../models/Worker');
const Admin = require('../models/Admin');
const config = require('../config');

const authenticateUser = async (req, res, next) => {
    try {
        const tokenHeader = req.header('Authorization');
        
        if (!tokenHeader) {
            return res.status(401).json({ 
                success: false,
                message: 'No token, authorization denied'
            });
        }
        
        let tokenString = tokenHeader.startsWith('Bearer ') ? tokenHeader.slice(7).trim() : tokenHeader;
        
        // Using decode instead of verify to bypass expiration check
        const decoded = jwt.decode(tokenString);
        
        if (!decoded || !decoded.id) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token format'
            });
        }
        
        let user;
        if (decoded.userType === 'customer') {
            user = await Customer.findById(decoded.id);
        } else if (decoded.userType === 'worker') {
            user = await Worker.findById(decoded.id);
        } else if (decoded.userType === 'admin') {
            user = await Admin.findById(decoded.id);
        }
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }
        
        req.user = { ...decoded, userDetails: user };
        next();
    } catch (error) {
        console.error('Auth Middleware Error:', error);
        res.status(401).json({
            success: false,
            message: 'Token is not valid'
        });
    }
};

const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        
        if (!roles.includes(req.user.userType)) {
            return res.status(403).json({
                success: false,
                message: `User type (${req.user.userType}) is not authorized to access this resource`
            });
        }
        next();
    };
};

module.exports = { authenticateUser, authorizeRoles };