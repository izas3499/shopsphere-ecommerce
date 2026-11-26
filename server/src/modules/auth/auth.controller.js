const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const authService = require('./auth.service');

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const setTokenCookie = (res, token) => {
  res.cookie('token', token, cookieOptions);
};

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  setTokenCookie(res, token);

  res.status(201).json(
    new ApiResponse(201, { user, token }, 'Registration successful'),
  );
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  setTokenCookie(res, token);

  res.status(200).json(
    new ApiResponse(200, { user, token }, 'Login successful'),
  );
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  res.status(200).json(
    new ApiResponse(200, null, 'Logout successful'),
  );
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, { user: req.user }, 'User retrieved successfully'),
  );
});

module.exports = { register, login, logout, getMe };
