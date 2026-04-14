const path = require("path");
const express = require("express");
const { auth, requiresAuth } = require("express-openid-connect");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const port = process.env.PORT || 3000;

const requiredEnvVars = [
  "AUTH0_SECRET",
  "BASE_URL",
  "AUTH0_CLIENT_ID",
  "AUTH0_ISSUER_BASE_URL",
];

const missingEnvVars = requiredEnvVars.filter((name) => !process.env[name]);

if (missingEnvVars.length > 0) {
  throw new Error(
    `Missing required environment variables in .env: ${missingEnvVars.join(", ")}`,
  );
}

const config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.AUTH0_SECRET,
  baseURL: process.env.BASE_URL,
  clientID: process.env.AUTH0_CLIENT_ID,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
};

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(auth(config));

app.get("/", (req, res) => {
  res.render("index", {
    isAuthenticated: req.oidc.isAuthenticated(),
    user: req.oidc.user || null,
  });
});

app.get("/profile", requiresAuth(), (req, res) => {
  res.type("application/json").send(JSON.stringify(req.oidc.user, null, 2));
});

app.listen(port, () => {
  console.log(`Auth0 demo app listening on http://localhost:${port}`);
});
