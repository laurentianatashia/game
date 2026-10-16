import { buildServer } from "./server.js";
import { env } from "./lib/env.js";

const app = await buildServer();

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  app.log.info(`Threadwave API running on port ${env.PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
