# Serverless Contact Form — AWS Lambda, API Gateway, SES & DynamoDB

A production-grade, fully serverless lead capture system built on AWS.
Demonstrates core cloud engineering skills including Lambda, API Gateway,
DynamoDB, SES, SSM, IAM, and Infrastructure as Code.

---

## Architecture
```
[Static HTML Form]
       │
       ▼
[Google reCAPTCHA v3] — silent bot scoring
       │
       ▼
[Amazon API Gateway] — public HTTPS endpoint
       │
       ▼
[AWS Lambda] — orchestrates everything
       │
       ├──► [AWS SSM] — fetches reCAPTCHA secret securely
       ├──► [Amazon DynamoDB] — stores every submission
       └──► [Amazon SES] — sends email notification
```

---

## Tech Stack

| Service | Purpose |
|---|---|
| AWS Lambda | Serverless compute — runs on form submission |
| Amazon API Gateway | Public HTTPS endpoint |
| Amazon DynamoDB | NoSQL database for submissions |
| Amazon SES | Email notifications |
| AWS SSM Parameter Store | Secure secret storage |
| Google reCAPTCHA v3 | Silent spam protection |
| Serverless Framework | Infrastructure as Code deployment |

---

## Project Structure
```
serverless-contact-form/
├── frontend/
│   └── index.html          # Static form UI
├── src/
│   ├── handler.js          # Lambda entry point
│   ├── validators.js       # Input validation
│   ├── captcha.js          # reCAPTCHA verification
│   ├── dynamo.js           # DynamoDB operations
│   └── emailer.js          # SES email sending
├── serverless.yml          # Infrastructure as Code
└── package.json
```

---

## Features

- Serverless architecture — zero servers to manage
- reCAPTCHA v3 spam protection — invisible to real users
- Input validation on both frontend and Lambda
- Permanent lead storage in DynamoDB
- HTML email notifications via SES
- Secrets managed via SSM — nothing hardcoded
- CORS configured for cross-origin requests
- IAM least privilege — Lambda only has exact permissions needed
- One command deployment with Serverless Framework

---

## Prerequisites

- AWS account
- Node.js 18+
- AWS CLI configured
- Google reCAPTCHA v3 keys
- Serverless Framework v3

---

## Setup & Deployment

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/serverless-contact-form.git
cd serverless-contact-form
```

**2. Install dependencies**
```bash
npm install
```

**3. Verify your email in SES**
```bash
aws ses verify-email-identity \
  --email-address you@gmail.com \
  --region us-east-1
```

**4. Create DynamoDB table**
```bash
aws dynamodb create-table \
  --table-name ContactFormSubmissions \
  --attribute-definitions AttributeName=submissionId,AttributeType=S \
  --key-schema AttributeName=submissionId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

**5. Store reCAPTCHA secret in SSM**
```bash
aws ssm put-parameter \
  --name "/contact-form/recaptcha-secret" \
  --value "YOUR_SECRET_KEY" \
  --type SecureString \
  --region us-east-1
```

**6. Update environment variables**

In `serverless.yml` update:
```yaml
environment:
  FROM_EMAIL: your-email@gmail.com
  TO_EMAIL: your-email@gmail.com
```

In `frontend/index.html` update:
```javascript
const SITE_KEY = 'YOUR_RECAPTCHA_SITE_KEY';
```

**7. Deploy**
```bash
npx serverless deploy
```

**8. Update the API URL in frontend**

Copy the endpoint URL from the deploy output and update:
```javascript
const API_URL = 'YOUR_API_GATEWAY_URL/submit';
```

---

## How It Works

1. Visitor fills the form — reCAPTCHA silently scores them
2. Browser requests a token from Google
3. Form data + token sent to API Gateway
4. Lambda validates inputs
5. Lambda fetches reCAPTCHA secret from SSM
6. Lambda verifies token with Google — rejects score below 0.5
7. Submission saved to DynamoDB with UUID + timestamp
8. Email notification sent via SES
9. Success response returned to browser

---

## Security Decisions

**Principle of Least Privilege** — Lambda IAM role has exactly
three permissions. Nothing more.

**Secrets in SSM** — reCAPTCHA secret never touches the codebase.
Fetched at runtime by Lambda.

**Server-side validation** — inputs validated in Lambda regardless
of frontend validation. Never trust the client.

**reCAPTCHA threshold** — submissions scoring below 0.5 rejected
before anything is saved or emailed.

---

## Cost Estimate (10,000 submissions/month)

| Service | Cost |
|---|---|
| Lambda | ~$0.00 (free tier) |
| API Gateway | ~$0.035 |
| DynamoDB | ~$0.00 (free tier) |
| SES | ~$1.00 |
| SSM | $0.00 |
| **Total** | **~$1.04/month** |

---

## Author

**Ayotomiwa Ayorinde**
[LinkedIn](https://www.linkedin.com/in/ayotomiwa-ayorinde-5a1b20378/) •
[Medium](https://medium.com/@ayotomiwavictor1/building-a-serverless-contact-form-with-aws-lambda-api-gateway-ses-dynamodb-0e7fe68b34e2)