const jwt = require('jsonwebtoken');

const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');

const generateToken = (userId) => jwt.sign(
  { id: userId },
  process.env.JWT_SECRET,
  { expiresIn: '7d' },
);

const toSafeUser = (user) => {
  const safeUser = typeof user.toObject === 'function'
    ? user.toObject()
    : { ...user };
  delete safeUser.password;
  return safeUser;
};

const register = async ({ name, email, password }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
  });

  return {
    user: toSafeUser(user),
    token: generateToken(user._id),
  };
};

const login = async ({ email, password }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return {
    user: toSafeUser(user),
    token: generateToken(user._id),
  };
};

module.exports = {
  register,
  login,
  generateToken,
  registerUser: register,
  loginUser: login,
};
