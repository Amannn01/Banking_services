const { createTransaction, createInitialFundsTransaction } = require('../controller/transactionController');
const {authMiddleware,systemAuthMiddleware} = require('../middleware/authMiddleware');

const router = require('express').Router(); 

router.post('/new',authMiddleware,createTransaction)
router.post('/system',systemAuthMiddleware,createInitialFundsTransaction)

module.exports = router;