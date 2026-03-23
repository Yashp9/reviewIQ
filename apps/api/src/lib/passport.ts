import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { db, users, businessProfiles } from "@reviewiq/db";
import { eq } from "drizzle-orm";

export function initializePassport() {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: process.env.GOOGLE_REDIRECT_URI!,
        scope: [
          "profile",
          "email",
          "https://www.googleapis.com/auth/business.manage",
        ],
      },
      async (_accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(new Error("No email from Google"));

          let [user] = await db
            .select()
            .from(users)
            .where(eq(users.googleId, profile.id));

          if (!user) {
            [user] = await db
              .insert(users)
              .values({
                email,
                name: profile.displayName,
                avatarUrl: profile.photos?.[0]?.value,
                googleId: profile.id,
              })
              .returning();

            await db.insert(businessProfiles).values({
              userId: user.id,
              businessName: profile.displayName,
              accessToken: _accessToken,
              refreshToken: refreshToken ?? null,
            });
          } else {
            await db
              .update(businessProfiles)
              .set({ accessToken: _accessToken, refreshToken: refreshToken ?? undefined })
              .where(eq(businessProfiles.userId, user.id));
          }

          return done(null, user);
        } catch (err) {
          return done(err as Error);
        }
      }
    )
  );
}

export default passport;
