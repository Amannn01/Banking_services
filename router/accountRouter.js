const router = require('express').Router();
const {createAccount, getBalance, getAccount}  = require('../controller/accountController');
const {authMiddleware} = require('../middleware/authMiddleware');

router.post('/create',authMiddleware,createAccount)
router.get('/details',authMiddleware,getAccount)
router.get('/balance/:accountId',authMiddleware,getBalance)

module.exports = router;