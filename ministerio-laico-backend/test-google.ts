import { google } from "googleapis";

import dotenv from "dotenv";
dotenv.config();

console.log("CLIENT_ID:", process.env.GOOGLE_DRIVE_CLIENT_ID);
console.log("REFRESH_TOKEN:", process.env.GOOGLE_DRIVE_REFRESH_TOKEN);

async function test() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_DRIVE_CLIENT_ID,
    process.env.GOOGLE_DRIVE_CLIENT_SECRET,
    process.env.GOOGLE_DRIVE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
  });

  try {
    const { token } = await oauth2Client.getAccessToken();

    console.log("Access Token:", token);
    console.log("✅ Refresh Token válido");
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

test();