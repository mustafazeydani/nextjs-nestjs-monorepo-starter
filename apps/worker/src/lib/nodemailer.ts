import nodemailer from "nodemailer";
import { appConfig } from "@/config";

export const mailTransporter = nodemailer.createTransport({
  ...appConfig.mail,
  tls: {
    rejectUnauthorized: appConfig.nodeEnv === "production",
  },
});
