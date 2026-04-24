const userModel = require('../module/user.module');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const blacklistModel = require('../module/blackListModule');


const authMiddleware = async (req, res, next) => {
    const token = req.cookies.BankingSystemToken || req.headers.authorization && req.headers.authorization.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized access, token not found", error: "Unauthorized access", status: "failed" });
    }
    const isBlacklisted = await blacklistModel.findOne({ token });
    if (isBlacklisted) {
        return res.status(401).json({ message: "Unauthorized access, token is blacklisted", error: "Unauthorized access", status: "failed" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ message: "Unauthorized access, user not found", error: "Unauthorized access", status: "failed" });
        }
        req.user = user;
        return next();
    } catch (error) {
        res.status(401).json({ message: "Unauthorized access, token failed to verify", error: "Unauthorized access", status: "failed" });
    }
}

const systemAuthMiddleware = async (req, res, next) => {
    const token = req.cookies.BankingSystemToken || req.headers.authorization && req.headers.authorization.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized access, invalid system token", error: "Unauthorized access", status: "failed" });
    }
     const isBlacklisted = await blacklistModel.findOne({ token });
    if (isBlacklisted) {
        return res.status(401).json({ message: "Unauthorized access, token is blacklisted", error: "Unauthorized access", status: "failed" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select("+systemUser");
        if (!user.systemUser) {
            return res.status(401).json({ message: "Unauthorized access, user is not a system user", error: "Unauthorized access", status: "failed" });
        }
        req.user = user;
        return next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized access, token failed to verify", error: "Unauthorized access", status: "failed" });
    }
}




module.exports = { authMiddleware, systemAuthMiddleware };