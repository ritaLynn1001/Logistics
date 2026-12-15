import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendTemporaryPasswordEmail = async (
  to: string,
  name: string,
  temporaryPassword: string
) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Your Logistics Account",
    text: `
Hello ${name},

Your Logistics account has been created.

Email: ${to}
Temporary Password: ${temporaryPassword}

Please log in and change your password.

Thank you.
    `,
  });
};