const jwt = require('jsonwebtoken');

/**
 * Generates a JWT signed with JWT_SECRET and containing the user ID.
 * @param {string} id - The user ID to encode in the token.
 * @returns {string} The signed JWT.
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

module.exports = generateToken;
