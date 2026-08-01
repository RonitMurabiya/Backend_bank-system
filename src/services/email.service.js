const nodemailer = require("nodemailer");

const authConfig = process.env.EMAIL_PASS
  ? {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    }
  : {
      type: "OAuth2",
      user: process.env.EMAIL_USER,
      clientId: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      refreshToken: process.env.REFRESH_TOKEN,
      accessToken: process.env.ACCESS_TOKEN, // optional if generated dynamically
    };

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: authConfig,
});

transporter.verify((err, success) => {
  if (err) {
    console.error("Error connecting to email server:", err);
  } else {
    console.log("Email server is ready to send messages");
  }
});

const sendMail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Bank System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("Email sent:", info.messageId);
    return info;
  } catch (err) {
    console.error("Mail Error:", err);
    throw err;
  }
};

const sendRegistrationEmail = async (userEmail, name) => {
  const subject = "Welcome to Bank";

  const text = `Hello ${name},

Thank you for registering at Bank. We're excited to have you on board!

Best regards,
The Bank Team`;

  const html = `
    <h2>Welcome to Bank</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Thank you for registering at Bank.</p>
    <p>We're excited to have you on board!</p>
    <br />
    <p>Best regards,</p>
    <p><strong>The Bank Team</strong></p>
  `;

  return await sendMail(userEmail, subject, text, html);
};

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Successful!";
  const text = `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} was successful.\n\nBest regards,\nThe Backend Ledger Team`;
  const html = `<p>Hello ${name},</p><p>Your transaction of $${amount} to account ${toAccount} was successful.</p><p>Best regards,<br>The Backend Ledger Team</p>`;

  await sendMail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Failed";
  const text = `Hello ${name},\n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please try again later.\n\nBest regards,\nThe Backend Ledger Team`;
  const html = `<p>Hello ${name},</p><p>We regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please try again later.</p><p>Best regards,<br>The Backend Ledger Team</p>`;

  await sendMail(userEmail, subject, text, html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail,
};
