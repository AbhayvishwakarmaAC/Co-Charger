import jwt from "jsonwebtoken";

export function auth(request, response, next) {
  try {
    const header = request.get("Authorization");
    if (!header || !header.startsWith("Bearer ")) {
      return response.status(401).json({ error: "Login required" });
    }

    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.user = payload;
    next();
  } catch (error) {
    return response.status(401).json({ error: "Invalid or expired token" });
  }
}

export const authenticate = auth;
