import dotenv from "dotenv";
dotenv.config();

import { google } from "googleapis";
import * as readline from "readline";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_DRIVE_CLIENT_ID,
  process.env.GOOGLE_DRIVE_CLIENT_SECRET,
  process.env.GOOGLE_DRIVE_REDIRECT_URI
);

const scopes = [
  "https://www.googleapis.com/auth/drive"
];

const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: scopes,
});

console.log("\nAbre esta URL en tu navegador:\n");
console.log(authUrl);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("\nPega aquí el código (code): ", async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code);

    console.log("\n========== TOKENS ==========\n");
    console.log(tokens);

    console.log("\nREFRESH TOKEN:");
    console.log(tokens.refresh_token);

    rl.close();
  } catch (err) {
    console.error(err);
    rl.close();
  }
});