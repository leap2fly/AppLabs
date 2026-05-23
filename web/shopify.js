import { LATEST_API_VERSION } from "@shopify/shopify-app-express";
import { shopifyApp } from "@shopify/shopify-app-express";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./prisma.js";

const shopify = shopifyApp({
  api: {
    apiVersion: LATEST_API_VERSION,
    restResources: {},
    billing: undefined,
  },
  auth: {
    path: "/api/auth",
    callbackPath: "/api/auth/callback",
  },
  webhooks: {
    path: "/api/webhooks",
  },
  sessionStorage: new PrismaSessionStorage(prisma),
});

export default shopify;
