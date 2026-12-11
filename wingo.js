/**
 * FX WinGo Auto • wingo.js
 * Live WinGo 30S / 1M Timer, Draw History, Balance & WinGoBet Controller
 */

const { signLottery } = require('./signature.js');

const LOTTERY_BASE = 'https://api.ar-lottery01.com';
const DRAW_BASE = 'https://draw.ar-lottery01.com';

async function callLottery(path, method = 'GET', extra = {}, lotteryToken = '') {
  const signed = extra.signature ? extra : signLottery(extra);
  const headers = {
    'Accept': 'application/json, text/plain, */*',
    'Origin': 'https://h5.ar-lottery01.com',
    'Referer': 'https://h5.ar-lottery01.com/',
    'Authorization': lotteryToken.startsWith('Bearer ') ? lotteryToken : `Bearer ${lotteryToken}`
  };

  let url = `${LOTTERY_BASE}${path}`;
  const opts = { method, headers };

  if (method === 'GET') {
    url += `?${new URLSearchParams(signed).toString()}`;
  } else {
    headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(signed);
  }

  const res = await fetch(url, opts);
  const data = await res.json();
  const refreshedToken = res.headers.get('authorization');
  return { data, refreshedToken };
}

async function getDrawTimer(gameCode = 'WinGo_30S') {
  return fetch(`${DRAW_BASE}/WinGo/${gameCode}.json?ts=${Date.now()}`).then((r) => r.json());
}

async function getDrawHistory(gameCode = 'WinGo_30S') {
  return fetch(`${DRAW_BASE}/WinGo/${gameCode}/GetHistoryIssuePage.json?ts=${Date.now()}`).then((r) => r.json());
}

const getLotteryBalance = (token) => callLottery('/api/Lottery/GetBalance', 'GET', {}, token);
const getGameInfo = (gameCode, token) => callLottery('/api/Lottery/GetGameInfo', 'GET', { gameCode }, token);
const getTrendStats = (gameCode, token) => callLottery('/api/Lottery/GetTrendStatistics', 'GET', { gameCode, pageNo: 1, pageSize: 10 }, token);
const getBetRecords = (gameCode, token) => callLottery('/api/Lottery/GetRecordPage', 'GET', { pageSize: 10, pageNo: 1, gameCode }, token);
const getWinLossResult = (issueNumber, token) => callLottery('/api/Lottery/GetWinLossResult', 'GET', { issueNumber }, token);

async function placeWinGoBet({ token, gameCode = 'WinGo_30S', issueNumber, amount = 1, betMultiple = 1, betContent = 'BigSmall_Big' }) {
  return callLottery('/api/Lottery/WinGoBet', 'POST', {
    gameCode,
    issueNumber,
    amount,
    betMultiple,
    betContent
  }, token);
}

module.exports = {
  LOTTERY_BASE,
  DRAW_BASE,
  callLottery,
  getDrawTimer,
  getDrawHistory,
  getLotteryBalance,
  getGameInfo,
  getTrendStats,
  getBetRecords,
  getWinLossResult,
  placeWinGoBet
};
