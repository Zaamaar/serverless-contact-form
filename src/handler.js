// src/handler.js
// This is the main Lambda function
// It runs every time someone submits the form
// and orchestrates all the other files

const { SSMClient, GetParameterCommand } = require("@aws-sdk/client-ssm");
const { validateInput } = require("./validators");
const { verifyCaptcha } = require("./captcha");
const { saveSubmission } = require("./dynamo");
const { sendNotification } = require("./emailer");

const ssm = new SSMClient({ region: "us-east-1" });
let cachedSecret = null;

// Fetch reCAPTCHA secret from SSM
// We cache it so we only call SSM once
// on the first request, not every single time
const getRecaptchaSecret = async () => {
  if (cachedSecret) return cachedSecret;
  const res = await ssm.send(new GetParameterCommand({
    Name: "/contact-form/recaptcha-secret",
    WithDecryption: true
  }));
  cachedSecret = res.Parameter.Value;
  return cachedSecret;
};

// These headers are returned with every response
// CORS headers tell the browser it's okay to
// accept responses from our API domain
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
  "Content-Type": "application/json"
};

const respond = (statusCode, body) => ({
  statusCode,
  headers: corsHeaders,
  body: JSON.stringify(body)
});

exports.submit = async (event) => {
  // Handle CORS preflight request
  // Browsers send this OPTIONS request first
  // to check if the API allows cross-origin requests
  if (event.httpMethod === "OPTIONS") {
    return respond(200, {});
  }

  // Parse the incoming JSON body
  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return respond(400, { error: "Invalid JSON" });
  }

  // Step 1: Validate inputs
  const { valid, errors } = validateInput(body);
  if (!valid) {
    return respond(422, { errors });
  }

  // Step 2: Verify reCAPTCHA
  const secret = await getRecaptchaSecret();
  const captcha = await verifyCaptcha(body.captchaToken, secret);
  if (!captcha.success || captcha.score < 0.5) {
    return respond(403, { error: "CAPTCHA verification failed. Are you a bot?" });
  }

  // Step 3: Save to DynamoDB
  const ipAddress = event.requestContext?.identity?.sourceIp;
  const submissionId = await saveSubmission({
    name: body.name,
    email: body.email,
    message: body.message,
    ipAddress,
    captchaScore: captcha.score
  });

  // Step 4: Send email notification
  await sendNotification({
    name: body.name,
    email: body.email,
    message: body.message,
    submissionId
  });

  // Step 5: Return success to the browser
  return respond(200, {
    message: "Message received! We will be in touch within 24 hours.",
    submissionId
  });
};