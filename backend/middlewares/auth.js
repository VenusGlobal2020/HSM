import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    try {
        const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
        if (!token) return res.status(401).json({ message: 'Not authorized' });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) return res.status(401).json({ message: 'User disabled or not found' });
        next();
    } catch (e) {
        next({ status: 401, message: 'Invalid token' });
    }
};

export const masterOnly = (req, res, next) => {
    if (req.user?.role !== 'master') return res.status(403).json({ message: 'Master only' });
    next();
};

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'You are not authorized for this.' });
        }
        next();
    };
};

