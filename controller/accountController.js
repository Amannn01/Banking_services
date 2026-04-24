const accountModel = require('../module/accountModule');

const createAccount = async(req,res)=>{
    const user = req.user;
    const account = await accountModel.create({user: user._id, balance: 0});
    res.status(201).json({message: "Account created successfully", account});
}
const getAccount = async(req,res)=>{
    const user = req.user;
    const account = await accountModel.findOne({user: user._id});
    if(!account){
        return res.status(404).json({message: "Account not found"});
    }
    res.status(200).json({account});   
}

const getBalance = async(req,res)=>{
    const user = req.user;
    const {accountId} = req.params;
    const account = await accountModel.findOne({_id: accountId, user: user._id});
    if(!account){
        return res.status(404).json({message: "Account not found"});
    }
    const balance = await account.getBalance(); 
    res.status(200).json({accountId: account._id, balance:balance });

}

module.exports = {createAccount, getAccount, getBalance};