const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const authService = require('./auth.service');

const isProduction = process.env.NODE_ENV === 'production';

const baseCookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? 'none' : 'lax',
  secure: isProduction,
};

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    ...baseCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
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
  res.clearCookie('token', baseCookieOptions);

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