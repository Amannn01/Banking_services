const express = require('express');
const cookies = require('cookie-parser');                    //cookie parser for handling cookies
const connectDB = require('../config/db');              //database connection
const authRouter = require('../router/authRouter');     //auth router
const accountRouter = require('../router/accountRouter');     //account router
const transactionRouter = require('../router/transactionRouter');     //transaction router

connectDB();                                            //database called
const app = express();                                  //express app created
app.use(express.json());                            //middleware for parsing JSON request bodies
app.use(cookies());                               //middleware for parsing cookies


app.use('/api/auth', authRouter);
app.use('/api/account', accountRouter);
app.use('/api/transaction', transactionRouter);

module.exports = app;

                                                                      