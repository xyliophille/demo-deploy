const axios = require("axios");
require("dotenv").config();

let cachedToken = null;
let tokenExpiry = null;

async function getZoomAccessToken() {
  // Return cached token if still valid (with 2-minute buffer)
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const authString = Buffer.from(
      `${process.env.ZOOM_CLIENT_ID}:${process.env.ZOOM_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(
      'https://zoom.us/oauth/token',
      new URLSearchParams({
        grant_type: 'account_credentials',
        account_id: process.env.ZOOM_ACCOUNT_ID,
      }),
      {
        headers: {
          'Authorization': `Basic ${authString}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    cachedToken = response.data.access_token;
    // Set expiry with 2-minute buffer
    tokenExpiry = Date.now() + (response.data.expires_in - 120) * 1000;

    console.log('Zoom OAuth token refreshed');
    return cachedToken;
  } catch (err) {
    console.error("Error fetching Zoom OAuth token:", err.response?.data || err.message);
    throw err;
  }
}

module.exports = { getZoomAccessToken };