const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const GitHubStrategy = require("passport-github2").Strategy;

const router = express.Router();

// === 环境变量（你要在 .env 或 docker-compose 里配置） ===
// GOOGLE_CLIENT_ID
// GOOGLE_CLIENT_SECRET
// GITHUB_CLIENT_ID
// GITHUB_CLIENT_SECRET
// SSO_CALLBACK_BASE   例如：https://api.rbjtglobal.com
// FRONTEND_BASE_URL   例如：https://rbjtglobal.com
// JWT_SECRET          和你 user-service / bff 用的是同一个

const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  SSO_CALLBACK_BASE,
  FRONTEND_BASE_URL,
  JWT_SECRET
} = process.env;

// ====== passport user 序列化（我们不使用 session，这里不会真正用到）======
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// ====== Google Strategy ======
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: `${SSO_CALLBACK_BASE || ""}/auth/sso/google/callback`
      },
      (accessToken, refreshToken, profile, done) => {
        const email =
          profile.emails && profile.emails[0] && profile.emails[0].value;
        const user = {
          provider: "google",
          providerId: profile.id,
          email,
          name: profile.displayName
        };
        return done(null, user);
      }
    )
  );
}

// ====== GitHub Strategy ======
if (GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
        callbackURL: `${SSO_CALLBACK_BASE || ""}/auth/sso/github/callback`
      },
      (accessToken, refreshToken, profile, done) => {
        const emailField =
          (profile.emails && profile.emails[0] && profile.emails[0].value) ||
          null;
        const user = {
          provider: "github",
          providerId: profile.id,
          email: emailField,
          name: profile.displayName || profile.username
        };
        return done(null, user);
      }
    )
  );
}

// 你后续可以加 Microsoft Strategy，这里先占位
// 比如用 passport-azure-ad-oauth2 或其他包

// ====== 根据 email 决定角色（简单规则，你可以日后做复杂映射）======
function decideRole(email) {
  if (!email) return "customer";

  const lower = email.toLowerCase();

  if (lower === "root@test.com" || lower.endsWith("@rbjtglobal.com")) {
    return "root";
  }

  // 例如公司内部员工
  if (lower.endsWith("@runbang.cn") || lower.endsWith("@runbang.com")) {
    return "staff";
  }

  // 默认客户
  return "customer";
}

function issueJwt(email, provider, providerId) {
  const role = decideRole(email);

  const payload = {
    email,
    role,
    provider,
    providerId
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
  return { token, role };
}

// ====== Google Routes ======
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  router.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"], session: false })
  );

  router.get(
    "/google/callback",
    passport.authenticate("google", { session: false, failureRedirect: `${FRONTEND_BASE_URL || ""}/login?error=google` }),
    (req, res) => {
      const { email, provider, providerId } = req.user;
      const { token, role } = issueJwt(email, provider, providerId);

      const redirectUrl =
        `${FRONTEND_BASE_URL || ""}/sso/callback` +
        `?token=${encodeURIComponent(token)}` +
        `&email=${encodeURIComponent(email || "")}` +
        `&role=${encodeURIComponent(role)}` +
        `&provider=google`;

      res.redirect(redirectUrl);
    }
  );
}

// ====== GitHub Routes ======
if (GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET) {
  router.get(
    "/github",
    passport.authenticate("github", { scope: ["user:email"], session: false })
  );

  router.get(
    "/github/callback",
    passport.authenticate("github", { session: false, failureRedirect: `${FRONTEND_BASE_URL || ""}/login?error=github` }),
    (req, res) => {
      const { email, provider, providerId } = req.user;
      const { token, role } = issueJwt(email, provider, providerId);

      const redirectUrl =
        `${FRONTEND_BASE_URL || ""}/sso/callback` +
        `?token=${encodeURIComponent(token)}` +
        `&email=${encodeURIComponent(email || "")}` +
        `&role=${encodeURIComponent(role)}` +
        `&provider=github`;

      res.redirect(redirectUrl);
    }
  );
}

// ====== Microsoft / 其他 SSO 占位（你后续可以扩展） ======
// router.get("/microsoft", ...)
// router.get("/microsoft/callback", ...)

module.exports = router;
