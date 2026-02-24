// src/validators.js
// This file checks that the form inputs are valid
// before we do anything else in Lambda

const validateInput = (body) => {
  const errors = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!body.name || body.name.trim().length < 2)
    errors.push("Name must be at least 2 characters");

  if (!body.email || !emailRegex.test(body.email))
    errors.push("Valid email address is required");

  if (!body.message || body.message.trim().length < 10)
    errors.push("Message must be at least 10 characters");

  if (body.message && body.message.length > 2000)
    errors.push("Message must be under 2000 characters");

  return { valid: errors.length === 0, errors };
};

module.exports = { validateInput };