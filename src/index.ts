import "dotenv/config";
import fs from "fs";
import path from "path";
import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import apiRoutes from "./routes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();
const port = Number(process.env.PORT) || 4500;

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.get("/", (_req, res) => {
  res.redirect(302, "/api-docs");
});

app.get("/favicon.ico", (_req, res) => {
  res.status(204).end();
});

/** Chrome DevTools probes this URL; without a handler the console shows a 404 (harmless). */
app.get("/.well-known/appspecific/com.chrome.devtools.json", (_req, res) => {
  res.type("application/json").send("{}");
});

const swaggerSpecPath = path.join(__dirname, "..", "docs", "swagger.yaml");
const swaggerDocument = YAML.parse(fs.readFileSync(swaggerSpecPath, "utf8")) as Record<string, unknown>;
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use("/api", apiRoutes);

app.use(errorHandler);

export { app };

if (!process.env.VITEST) {
  const server = app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use. Stop the other process (e.g. another terminal running npm run dev) or set PORT in .env to a free port.`,
      );
    } else {
      console.error("Server failed to start:", err);
    }
    process.exit(1);
  });
}
