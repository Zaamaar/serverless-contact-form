// src/dynamo.js
// This file saves each form submission
// as an item in our DynamoDB table

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");

const client = new DynamoDBClient({ region: "us-east-1" });
const docClient = DynamoDBDocumentClient.from(client);

const saveSubmission = async (data) => {
  const item = {
    submissionId: uuidv4(),
    timestamp: new Date().toISOString(),
    name: data.name.trim(),
    email: data.email.toLowerCase().trim(),
    message: data.message.trim(),
    ipAddress: data.ipAddress || "unknown",
    captchaScore: data.captchaScore,
  };

  await docClient.send(new PutCommand({
    TableName: "ContactFormSubmissions",
    Item: item,
  }));

  return item.submissionId;
};

module.exports = { saveSubmission };