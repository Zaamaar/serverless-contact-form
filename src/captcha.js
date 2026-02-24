// src/captcha.js
// This file sends the reCAPTCHA token to Google
// to verify the user is human and get their score

const axios = require("axios");

const verifyCaptcha = async (token, secretKey) => {
  const response = await axios.post(
    "https://www.google.com/recaptcha/api/siteverify",
    null,
    {
      params: {
        secret: secretKey,
        response: token
      }
    }
  );

  const { success, score, action } = response.data;
  return { success, score, action };
};

module.exports = { verifyCaptcha };