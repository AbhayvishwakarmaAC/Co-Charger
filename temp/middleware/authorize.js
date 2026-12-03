// Restrict access to administrators after JWT authentication.
export function admin(request, response, next) {
  if (request.user && request.user.role === "ADMIN") {
    next();
  } else {
    return response.status(403).json({ error: "Admin only" });
  }
}

export const authorize = admin;
