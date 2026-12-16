import { asyncHandler } from '../utils/asyncHandler.js';
import { registerUser, loginUser, refreshAccessToken as refreshAccessTokenService } from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { user } = await registerUser(req.body);
  res.status(201).json({ success: true, data: { user } });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body);
  res.json({ success: true, data: { user, accessToken, refreshToken } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

export const refresh = asyncHandler(async (req, res) => {
  const { accessToken } = await refreshAccessTokenService(req.body?.refreshToken);
  res.json({ success: true, data: { accessToken } });
});