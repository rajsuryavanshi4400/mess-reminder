import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Clerk proxy must be mounted before body parsers — it streams raw bytes
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

app.use(cors({ credentials: true, origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Resolve publishable key — prefer explicit env var, fall back to host-based resolution
const resolvedPublishableKey =
  process.env.CLERK_PUBLISHABLE_KEY ||
  process.env.VITE_CLERK_PUBLISHABLE_KEY ||
  "";

const resolvedSecretKey = process.env.CLERK_SECRET_KEY || "";

console.log(
  {
    publishableKeyConfigured: !!resolvedPublishableKey,
    publishableKeyStart: resolvedPublishableKey ? resolvedPublishableKey.substring(0, 20) : "none",
    secretKeyConfigured: !!resolvedSecretKey,
    secretKeyStart: resolvedSecretKey ? resolvedSecretKey.substring(0, 20) : "none",
  },
  "Clerk configuration initialized"
);

app.use(
  clerkMiddleware({
    publishableKey: resolvedPublishableKey,
    secretKey: resolvedSecretKey,
  }),
);

// Debug middleware to log what getAuth returns
app.use((req, res, next) => {
  const auth = getAuth(req);
  console.log(
    {
      path: req.path,
      clerkAuth: JSON.stringify({
        userId: auth?.userId,
        sessionId: auth?.sessionId,
        sessionClaims: auth?.sessionClaims,
        publicMetadata: auth?.sessionClaims?.publicMetadata,
        privateMetadata: auth?.sessionClaims?.privateMetadata,
      }),
    },
    "Clerk auth extracted"
  );
  next();
});

app.use("/api", router);

// Global error handler — converts Clerk auth errors (key mismatch, handshake
// failures, etc.) to 401 instead of crashing with 500.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  const msg = err.message ?? "";
  const isClerkAuthError =
    msg.includes("jwk-kid-mismatch") ||
    msg.includes("token verification failed") ||
    msg.includes("Handshake") ||
    msg.includes("Clerk:");
  if (isClerkAuthError) {
    logger.warn({ msg: "Clerk auth error (key mismatch?)" }, err.message);
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  logger.error({ err }, "Unhandled server error");
  res.status(500).json({ error: "Internal server error" });
});

export default app;
app.get("/", (_req, res) => res.send("API server is running"));