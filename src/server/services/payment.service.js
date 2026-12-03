import crypto from 'crypto';
import { AppError } from '@/server/http/errors';

function getPayUConfig() {
  const key = process.env.PAYU_MERCHANT_KEY?.trim();
  const salt = process.env.PAYU_MERCHANT_SALT?.trim();
  const isLive = process.env.PAYU_ENV === 'live';

  if (!key || !salt) {
    throw new AppError('PayU credentials are not configured', 503);
  }

  return {
    key,
    salt,
    isLive,
    checkoutUrl: 'https://secure.payu.in/_payment',
    verifyUrl: 'https://info.payu.in/merchant/postservice?form=2',
  };
}

function sha512Hex(input) {
  return crypto.createHash('sha512').update(input, 'utf8').digest('hex');
}

function safeHexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a.toLowerCase(), 'utf8'), Buffer.from(b.toLowerCase(), 'utf8'));
}

/**
 * Generates a unique PayU txnid (max 25 alphanumeric chars).
 */
export function generatePayUTxnId() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(5).toString('hex').toUpperCase();
  return `NX${ts}${rand}`.slice(0, 25);
}

/**
 * Request Hash:
 * sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
 */
export function buildPayUCheckoutPayload({
  txnid,
  amount,
  productinfo,
  firstname,
  email,
  phone = '9999999999',
  udf1 = '',
  udf2 = '',
  udf3 = '',
  udf4 = '',
  udf5 = '',
  surl,
  furl,
}) {
  const { key, salt, checkoutUrl } = getPayUConfig();
  const formattedAmount = Number(amount).toFixed(2);

  const hashString = [
    key,
    txnid,
    formattedAmount,
    productinfo,
    firstname,
    email,
    udf1,
    udf2,
    udf3,
    udf4,
    udf5,
    '',
    '',
    '',
    '',
    '',
    salt,
  ].join('|');

  const hash = sha512Hex(hashString);

  return {
    action: checkoutUrl,
    params: {
      key,
      txnid,
      amount: formattedAmount,
      productinfo,
      firstname,
      email,
      phone,
      udf1,
      udf2,
      udf3,
      udf4,
      udf5,
      surl,
      furl,
      hash,
    },
  };
}

/**
 * Reverse Hash Verification for PayU POST callbacks (surl/furl):
 * Standard:          sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 * AdditionalCharges: sha512(additionalCharges|SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 */
export function verifyPayUResponseHash(payload) {
  const { key, salt } = getPayUConfig();
  const receivedHash = String(payload.hash || '').trim();
  if (!receivedHash) return false;

  const baseParts = [
    salt,
    payload.status || '',
    '',
    '',
    '',
    '',
    '',
    payload.udf5 || '',
    payload.udf4 || '',
    payload.udf3 || '',
    payload.udf2 || '',
    payload.udf1 || '',
    payload.email || '',
    payload.firstname || '',
    payload.productinfo || '',
    payload.amount || '',
    payload.txnid || '',
    payload.key || key,
  ];

  const standardHash = sha512Hex(baseParts.join('|'));
  if (safeHexEqual(standardHash, receivedHash)) return true;

  if (payload.additionalCharges) {
    const withChargesHash = sha512Hex([payload.additionalCharges, ...baseParts].join('|'));
    if (safeHexEqual(withChargesHash, receivedHash)) return true;
  }

  return false;
}

/**
 * Server-to-Server Verify Payment API:
 * hash = sha512(key|verify_payment|txnid|SALT)
 */
export async function verifyPayUTransactionS2S(txnid) {
  const { key, salt, verifyUrl } = getPayUConfig();
  const command = 'verify_payment';
  const hash = sha512Hex(`${key}|${command}|${txnid}|${salt}`);

  const formBody = new URLSearchParams({
    key,
    command,
    var1: txnid,
    hash,
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(verifyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody.toString(),
      signal: controller.signal,
    });

    const data = await res.json();
    const details = data?.transaction_details?.[txnid];

    return {
      ok: res.ok && Number(data?.status) === 1 && Boolean(details),
      status: String(details?.status || '').toLowerCase(),
      mihpayid: details?.mihpayid || null,
      amount: details?.amt || details?.transaction_amount || null,
      mode: details?.mode || null,
      bankRefNum: details?.bank_ref_num || null,
      errorMessage: details?.error_Message || details?.field9 || null,
      raw: details || data,
    };
  } finally {
    clearTimeout(timeout);
  }
}