/**
 * FX WinGo Auto • signature.js
 * HAR-Verified MD5 Request Signing Engine for 51gameq.com & ar-lottery01.com
 */

const crypto = require('node:crypto');

function computeSignature(payload) {
  const sorted = {};
  Object.keys(payload)
    .filter(
      (k) =>
        k !== 'signature' &&
        k !== 'track' &&
        k !== 'timestamp' &&
        payload[k] !== '' &&
        payload[k] !== null &&
        payload[k] !== undefined &&
        !Array.isArray(payload[k])
    )
    .sort()
    .forEach((k) => {
      sorted[k] = payload[k];
    });

  return crypto
    .createHash('md5')
    .update(JSON.stringify(sorted), 'utf8')
    .digest('hex')
    .toUpperCase();
}

function signWebApi(extra = {}) {
  const body = {
    ...extra,
    language: extra.language !== undefined ? extra.language : 0,
    random: extra.random || crypto.randomBytes(16).toString('hex')
  };
  body.signature = computeSignature(body);
  body.timestamp = Math.floor(Date.now() / 1000);
  return body;
}

function signLottery(extra = {}) {
  const obj = {
    ...extra,
    language: extra.language || 'en',
    random: extra.random || Math.floor(100000000000 + Math.random() * 899999999999)
  };
  obj.signature = computeSignature(obj);
  obj.timestamp = Math.floor(Date.now() / 1000);
  return obj;
}

module.exports = { computeSignature, signWebApi, signLottery };
