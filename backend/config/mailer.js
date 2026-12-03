const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

async function sendAlertEmail({ subject, html }) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.log("Gmail credentials not configured yet — skipping email alert.");
    return;
  }

  try {
    await transporter.sendMail({
      from: `"Corporate Buddy Alerts" <${process.env.GMAIL_USER}>`,
      to: process.env.ALERT_RECEIVER_EMAIL || process.env.GMAIL_USER,
      subject,
      html
    });
    console.log("Gmail alert sent:", subject);
  } catch (err) {
    console.error("Failed to send Gmail alert:", err.message);
  }
}

module.exports = { sendAlertEmail };