/**
 * FX WinGo Auto • auth.js
 * Pre-Login, Slider CAPTCHA, Login, GetUserInfo & Wallet Sync Controller
 */

const crypto = require('node:crypto');
const { signWebApi } = require('./signature.js');

const WEBAPI_BASE = 'https://api.api51gameapi.com';
const ORIGIN_SITE = 'https://51gameq.com';

async function postWebApi(path, extra = {}, token = '') {
  const signed = extra.signature ? extra : signWebApi(extra);
  const headers = {
    'Content-Type': 'application/json;charset=UTF-8',
    'Accept': 'application/json, text/plain, */*',
    'X-App-Type': 'H5',
    'Ar-Origin': ORIGIN_SITE,
    'Origin': ORIGIN_SITE,
    'Referer': `${ORIGIN_SITE}/`
  };
  if (token) {
    headers['Authorization'] = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  }

  const res = await fetch(`${WEBAPI_BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(signed)
  });
  return res.json();
}

const getRegisterState = () => postWebApi('/api/webapi/RegisterState');
const getCaptcha = () => postWebApi('/api/webapi/Captcha');

async function login({ username, pwd, captchaId, track, deviceId }) {
  return postWebApi('/api/webapi/Login', {
    username,
    captchaId,
    track,
    pwd,
    phonetype: 1,
    logintype: 'mobile',
    packId: '',
    deviceId: deviceId || crypto.randomBytes(16).toString('hex'),
    pixelId: '',
    fbcId: '',
    fbc: '',
    fbp: '',
    adId: '',
    language: 0
  });
}

const getUserInfo = (token) => postWebApi('/api/webapi/GetUserInfo', {}, token);
const recoverSaasBalance = (token) => postWebApi('/api/webapi/RecoverSaasBalance', {}, token);
const transferBalance = (token) => postWebApi('/api/webapi/Transfer', {}, token);
const updateOnlineStatus = (token) => postWebApi('/api/webapi/UpdateOnlineStatus', {}, token);
const logout = (token) => postWebApi('/api/webapi/LoginOff', {}, token);

module.exports = {
  WEBAPI_BASE,
  ORIGIN_SITE,
  postWebApi,
  getRegisterState,
  getCaptcha,
  login,
  getUserInfo,
  recoverSaasBalance,
  transferBalance,
  updateOnlineStatus,
  logout
};
