import express from "express";
import passport from "passport";
import session from "express-session";
import dotenv from "dotenv";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { OAuth2Client } from "google-auth-library";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware para parse de JSON no body
app.use(express.json());

// Middleware session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "changeme",
    resave: false,
    saveUninitialized: false,
  })
);

// Inicializa Passport e sessão
app.use(passport.initialize());
app.use(passport.session());

// Passport Google OAuth config
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    (accessToken, refreshToken, profile, done) => {
      // Aqui podes procurar user na DB ou criar
      // Simplificado:
      const user = { googleId: profile.id, displayName: profile.displayName };
      done(null, user);
    }
  )
);

passport.serializeUser((user: any, done) => {
  done(null, user.googleId);
});

passport.deserializeUser((id: string, done) => {
  // Pega user no DB por googleId
  const user = { googleId: id };
  done(null, user);
});

// Rota para iniciar login Google
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Callback Google
app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  (_req, res) => {
    res.redirect("/"); // ou dashboard
  }
);

// Rota teste
app.get("/health", (_req, res) => {
  res.json({ status: "MealMate backend OK ✅" });
});

// Rota simples para testar sessão
app.get("/api/profile", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ user: req.user });
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Endpoint para validar token Google do frontend
app.post("/auth/google/token", async (req, res) => {
  const token = req.body.token;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) throw new Error("No payload");

    // Lógica para login/registro do user
    req.login({ googleId: payload.sub, displayName: payload.name }, (err) => {
      if (err) {
        return res.status(500).json({ error: "Login failed" });
      }
      res.json({ user: { googleId: payload.sub, displayName: payload.name } });
    });
  } catch (err) {
    console.error(err);
    res.status(401).json({ error: "Invalid token" });
  }
});

app.listen(PORT, () => {
  console.log(`MealMate backend a correr em http://localhost:${PORT}`);
});
