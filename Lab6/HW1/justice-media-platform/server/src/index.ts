import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log(
        `Server running on http://localhost:${env.PORT}`
      );
    });
  } catch (error: unknown) {
    const errorName =
      error instanceof Error
        ? error.name
        : "UnknownError";

    console.error(
      `Server initialization failed: ${errorName}`
    );

    process.exit(1);
  }
}

void startServer();
