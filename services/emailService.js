const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN
    },
});

transporter.verify((error, success) => {
    if (error) {
        console.error('Error connecting to email server:', error);
    } else {
        console.log('Email server is ready to send emails.', success);
    }
});

const sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Backend team create Ledger"<${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html,
        });
        // console.log('Email sent successfully:', info.messageId);
        // console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error('Error sending email:', error);

    }
};

async function sendEmailWithAttachment(userEmail, name) {
    const subject = "Welcome to Our Banking System";
    const text = `Hello ${name},\n\nWelcome to our banking system! We are excited to have you on board.\n\nBest regards,\nThe Banking Team`;
    const html = `<p>Hello ${name},</p>
                  <p>Welcome to our banking system! We are excited to have you on board.</p>
                  <p>Best regards,<br>The Banking Team</p>`;
    try {
        await sendEmail(userEmail, subject, text, html);
    } catch (error) {
        console.error('Error sending welcome email:', error);
    }
}

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
    const subject = "Transaction Confirmation";
    const text = `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} has been processed successfully.\n\nThank you for choosing our banking system!`;
    const html = `<p>Hello ${name},</p>
                  <p>Your transaction of $${amount} to account ${toAccount} has been processed successfully.</p>
                  <p>Thank you for choosing our banking system!</p>`;
    try {
        await sendEmail(userEmail, subject, text, html);
    } catch (error) {
        console.error('Error sending transaction email:', error);
    }
}

async function sendTransactionFailedEmail(userEmail, name, amount, toAccount) {
    const subject = "Transaction Failed";
    const text = `Hello ${name},\n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again.\n\nThank you for choosing our banking system!`;
    const html = `<p>Hello ${name},</p>
                  <p>We regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again.</p>
                    <p>Thank you for choosing our banking system!</p>`;
    try {
        await sendEmail(userEmail, subject, text, html);
    }
    catch (error) {
        console.error('Error sending transaction failed email:', error);
    }
}

module.exports = { sendEmailWithAttachment, sendTransactionEmail, sendTransactionFailedEmail };