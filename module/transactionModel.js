const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'Transaction From account is required'],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'Transaction To account is required'],
        index: true
    },
    status: {
        type: String,
        enum: {
            values:['PENDING', 'COMPLETED', 'FAILED','REVERSED'],
            message: '{VALUE} is not a valid transaction status'
        },
        default: 'PENDING'  
        },
    amount: {
        type: Number,
        required: [true, 'Transaction Amount is required'],
        min: [0, 'Transaction Amount cannot be negative']
    },
    idempotencyKey: {
        type: String,
        required: [true, 'Idempotency Key is required for transaction'],
        unique: true,
        index: true
    }

}, { timestamps: true });

const TransactionModel = mongoose.model('Transaction', transactionSchema);

module.exports = TransactionModel;