const dotenv = require("dotenv");

dotenv.config();

const optionalTrimmed = (value) => typeof value === "string" && value.trim() ? value.trim() : undefined;

const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === "production" ? "" : "local-development-only-not-for-deployment");
if (process.env.NODE_ENV === "production" && jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters in production");
}

const env = {
  PORT: process.env.PORT || 4000,
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/thuephongsv",
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD,
  SEED_LANDLORD_PASSWORD: process.env.SEED_LANDLORD_PASSWORD,
  SEED_TENANT_PASSWORD: process.env.SEED_TENANT_PASSWORD,
  AUTO_CREATED_TENANT_PASSWORD: process.env.AUTO_CREATED_TENANT_PASSWORD,
  CLIENT_URL: process.env.CLIENT_URL || "http://127.0.0.1:5500",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  GEMINI_API_KEY: optionalTrimmed(process.env.GEMINI_API_KEY),
  GEMINI_MODEL: optionalTrimmed(process.env.GEMINI_MODEL) || "gemini-2.5-flash",
};

module.exports = { env, optionalTrimmed };
