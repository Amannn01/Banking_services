const userModel = require('../module/user.module');
const jwt = require('jsonwebtoken');
// const bcrypt = require('bcryptjs');
const emailservice = require('../services/emailService');
require('dotenv').config();
const blacklistModel = require('../module/blackListModule');


//POST :- api/auth/register  ==   New User Registration
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists", status: "failed" });
        }
        const user = new userModel({ name, email, password });
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '3h' });
        res.cookie('BankingSystemToken', token);
        await user.save();

        res.status(201).json({ message: 'User registered successfully', status: "success", token });
        await emailservice.sendEmailWithAttachment(user.email, user.name);
    } catch (error) {
        throw new Error(error);
    }
}

//POST :- api/auth/login  ==   User Login
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email }).select('+password');
        if (!user) {
            return res.status(400).json({ error: "Invalid credentials of email", status: "failed" });
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid credentials of password", status: "failed" });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('BankingSystemToken', token);
        res.status(200).json({ token, status: "success" });
        await emailservice.sendEmailWithAttachment(user.email, user.name);
    } catch (error) {
        throw new Error(error);
    }

}

//POST :- api/auth/logout  ==   User Logout
const logoutUser = async (req, res) => {
    const token = req.cookies.BankingSystemToken || req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(200).json({ message: 'No token provided, logout successful', });
    }
    await blacklistModel.create({token: token });
    res.clearCookie('BankingSystemToken');
    res.status(200).json({ message: 'User logged out successfully', status: "success" });
}


module.exports = { registerUser, loginUser, logoutUser };