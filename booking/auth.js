const CLIENT_TOKEN = process.env.CLIENT_TOKEN;

function requireToken(req, res, next) {
  if (!CLIENT_TOKEN) {
    return next();
  }

  const auth = req.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : req.get("x-api-token");

  if (token === CLIENT_TOKEN) {
    return next();
  }

  return res.status(401).json({ error: "Token manquant ou invalide" });
}

module.exports = requireToken;
