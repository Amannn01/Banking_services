const mongoose = require('mongoose');

const tokenBlacklistSchema = new mongoose.Schema({
    token: {
         type: String, 
         required: [true,"Token is required"],
            unique:[ true,"Token must be unique"]
    }
}, { timestamps: true });

tokenBlacklistSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

const tokenBlacklistModel = mongoose.model('TokenBlacklist', tokenBlacklistSchema);

module.exports = tokenBlacklistModel;