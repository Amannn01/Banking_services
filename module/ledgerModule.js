const mongoose = require('mongoose'); 

const ledgerSchema = new mongoose.Schema({
    account :{
        type: mongoose.Schema.Types.ObjectId ,
        ref:'Account',
        required:[true,'Ledger entry must be associated with an account'],
        index:true,
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Transaction',
        required:[true,'Ledger entry must be associated with a transaction'],
        index:true,
        immutable:true
    },
    amount:{
        type:Number,
        required:[true,'Ledger entry must have an amount'],
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:['DEBIT','CREDIT'],
            message:'{VALUE} is not a valid ledger entry type'
        },
        required:[true,'Ledger entry must have a type'],
        immutable:true
    },


}, { timestamps: true });

ledgerSchema.pre('save', async function () {
    if (!this.isNew) {
        return next(new Error('Ledger entries cannot be modified once created'));
    }
});

ledgerSchema.pre(['updateOne', 'findOneAndUpdate', 'updateMany', 'findOneAndReplace'], function () {
    throw new Error('Ledger entries cannot be modified once created');
});

ledgerSchema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], function () {
    throw new Error('Ledger entries cannot be deleted');
});

const LedgerModel = mongoose.model('Ledger', ledgerSchema);

module.exports = LedgerModel;