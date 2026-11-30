import "dotenv/config";
import Pusher from "pusher";

// Validate environment variables
const requiredVariables = [
  "PUSHER_APP_ID",
  "PUSHER_KEY",
  "PUSHER_SECRET",
  "PUSHER_CLUSTER"
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(
      `Missing environment variable: ${variable}`
    );
  }
}

// Initialize Pusher server instance
const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,

  key: process.env.PUSHER_KEY,

  secret: process.env.PUSHER_SECRET,

  cluster: process.env.PUSHER_CLUSTER,

  useTLS: true
});

export default pusher;