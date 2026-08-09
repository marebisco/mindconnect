const nodemailer = require("nodemailer");

// Uses Gmail SMTP. In .env: EMAIL_USER + EMAIL_PASS (a 16-character Gmail "App Password", not your real password)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendEmail(to, subject, html) {
  return transporter.sendMail({
    from: `"MindConnect - QCU San Bartolome" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
}

module.exports = sendEmail;
