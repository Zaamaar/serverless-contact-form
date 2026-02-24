// src/emailer.js
// This file sends an email notification
// via Amazon SES when a new submission arrives

const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

const ses = new SESClient({ region: "us-east-1" });

const sendNotification = async ({ name, email, message, submissionId }) => {
  const params = {
    Source: process.env.FROM_EMAIL,
    Destination: {
      ToAddresses: [process.env.TO_EMAIL]
    },
    Message: {
      Subject: {
        Data: `New Lead: ${name} just reached out`
      },
      Body: {
        Html: {
          Data: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 30px; border-radius: 10px;">
              <h2 style="color: #6366f1; margin-bottom: 4px;">New Contact Form Submission</h2>
              <p style="color: #64748b; font-size: 13px; margin-top: 0;">Submission ID: ${submissionId}</p>
              
              <div style="background: white; border-radius: 8px; padding: 20px; margin-top: 20px; border: 1px solid #e2e8f0;">
                <p style="margin: 0 0 12px;"><strong>Name:</strong> ${name}</p>
                <p style="margin: 0 0 12px;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                <p style="margin: 0;"><strong>Message:</strong></p>
                <p style="margin: 8px 0 0; color: #475569; line-height: 1.6;">${message.replace(/\n/g, '<br>')}</p>
              </div>

              <p style="margin-top: 24px; font-size: 13px; color: #94a3b8;">
                Reply directly to this email to respond to ${name}.
              </p>
            </div>
          `
        }
      }
    }
  };

  await ses.send(new SendEmailCommand(params));
};

module.exports = { sendNotification };