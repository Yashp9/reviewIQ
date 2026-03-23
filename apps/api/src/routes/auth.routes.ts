import { Router } from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import type { User } from "@reviewiq/db";

export const authRoutes: Router = Router();

authRoutes.get("/google", passport.authenticate("google", { session: false }));

authRoutes.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    const user = req.user as User;

    const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as jwt.SignOptions["expiresIn"];

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET as jwt.Secret,
      {
        expiresIn,
      }
    );

    res.redirect(`${process.env.WEB_URL}/auth/callback?token=${token}`);
  }
);

authRoutes.get("/me", (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!);
    res.json(payload);
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});
