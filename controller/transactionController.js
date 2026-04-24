const accountModel = require('../module/accountModule');
const ledgerModel = require('../module/ledgerModule');
const emailService = require('../services/emailService');
const transactionModel = require('../module/transactionModel')
const mongoose = require('mongoose')

const createTransaction = async (req, res) => {

    // Validate input
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ message: "Missing required fields: fromAccount, toAccount, amount, idempotencyKey", error: "Bad Request", status: "failed" });
    }
    const fromAcc = await accountModel.findById({ _id: fromAccount });
    const toAcc = await accountModel.findById({ _id: toAccount });
    if (!fromAcc || !toAcc) {
        return res.status(404).json({ message: "From or To account not found", error: "Not Found", status: "failed" });
    }

    //valid idemotency key check
    const existingTransaction = await transactionModel.findOne({ idempotencyKey: idempotencyKey });

    if (existingTransaction) {
        if (existingTransaction.status === 'COMPLETED') {
            return res.status(200).json({ message: "Transaction with the same idempotency key already exists", transaction: existingTransaction });  //status: "success"
        } else if (existingTransaction.status === 'PENDING') {
            return res.status(202).json({ message: "Transaction with the same idempotency key is still pending", transaction: existingTransaction });  //status: "pending"
        } else if (existingTransaction.status === 'FAILED') {
            return res.status(409).json({ message: "Transaction with the same idempotency key already exists but failed", transaction: existingTransaction });  //status: "failed"
        } else if (existingTransaction.status === 'REVERSED') {
            return res.status(409).json({ message: "Transaction with the same idempotency key already exists but was reversed", transaction: existingTransaction });  //status: "failed"
        }
    }

    //check account status 
    if (fromAcc.status !== 'ACTIVE' || toAcc.status !== 'ACTIVE') {
        return res.status(403).json({ message: "One or both accounts are not active", error: "Forbidden", status: "failed" });
    }

    //check sufficient balance
    const fromAccBalance = await fromAcc.getBalance();
    if (fromAccBalance < amount) {
        return res.status(403).json({ message: `Insufficient balance in the from account. current balance is ${fromAccBalance}, required amount is ${amount}`, error: "Forbidden", status: "failed" });
    }
    let transaction;
    try {
        // create transaction
        const session = await mongoose.startSession();
        session.startTransaction();

        transaction = (await transactionModel.create([{ fromAccount, toAccount, amount, idempotencyKey, status: 'PENDING' }], { session }))[0];

        const debitLedgerEntry = await ledgerModel.create([{
            account: fromAccount,
            type: 'DEBIT',
            amount: amount,
            transaction: transaction._id
        }], { session });

        await (() => {
            return new Promise((resolve) => { setTimeout(() => { resolve() }, 15 * 1000) }); 
        })();

        const creditLedgerEntry = await ledgerModel.create([{
            account: toAccount,
            type: 'CREDIT',
            amount: amount,
            transaction: transaction._id
        }], { session });

       await transactionModel.findOneAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        );

        await session.commitTransaction();
        session.endSession();
    } catch (error) {
        console.error("Error during transaction:", error);
        return res.status(500).json({ message: "An error occurred while processing the transaction", error: error.message, status: "failed" });
    }
    //send email notification

    await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount);
    res.status(201).json({ message: "Transaction completed successfully", transaction: transaction, status: "success" });

}

const createInitialFundsTransaction = async (req, res) => {
    const { toAccount, amount, idempotencyKey } = req.body;

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ message: "Missing required fields: toAccount, amount, idempotencyKey", error: "Bad Request", status: "failed" });
    }
    // console.log("toAccount:", toAccount);
    const toAcc = await accountModel.findById(toAccount);
    // console.log("Found Account:", toAcc);
    if (!toAcc) {
        return res.status(404).json({ message: "To account not found", error: "Not Found", status: "failed" });
    }
    const fromAcc = await accountModel.findOne({ user: req.user._id });
    if (!fromAcc) {
        return res.status(404).json({ message: "System account not found", error: "Not Found", status: "failed" });
    }
        const session = await mongoose.startSession();
        session.startTransaction();

        const transaction = new transactionModel({ fromAccount: fromAcc._id, toAccount, amount, idempotencyKey, status: 'PENDING' });

        const debitLedgerEntry = await ledgerModel.create([{
            account: fromAcc._id,
            type: 'DEBIT',
            amount: amount,
            transaction: transaction._id 
        }], { session });

        const creditLedgerEntry = await ledgerModel.create([{
            account: toAccount,
            type: 'CREDIT',
            amount: amount,
            transaction: transaction._id
        }], { session });

         transaction.status= 'COMPLETED' ;
        await transaction.save({ session });

        await session.commitTransaction();
        session.endSession();
    

    res.status(201).json({ message: "Initial funds transaction completed successfully", transaction: transaction, status: "success" });

    await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)

    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: transaction
    })
}

module.exports = { createTransaction, createInitialFundsTransaction };