const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const transporterConfig = {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  };

  // Use 'gmail' service specifically if it's Gmail
  if (process.env.SMTP_HOST === 'smtp.gmail.com') {
    delete transporterConfig.host;
    delete transporterConfig.port;
    transporterConfig.service = 'gmail';
  }

  const transporter = nodemailer.createTransport(transporterConfig);

  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  const info = await transporter.sendMail(message);

  console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
