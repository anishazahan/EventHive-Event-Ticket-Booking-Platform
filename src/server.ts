import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(
        `eventHive server is running on--- http://localhost:${env.PORT}`,
      );
    });
  } catch (error) {
    console.error("Failed to start EventHive server:", error);
    process.exit(1);
  }
};

void startServer();
