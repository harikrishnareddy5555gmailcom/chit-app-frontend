export const getUserRole = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));

    // Handle all backend role formats safely
    if (payload.role) {
      return payload.role.startsWith("ROLE_")
        ? payload.role
        : `ROLE_${payload.role}`;
    }

    if (payload.roles && Array.isArray(payload.roles)) {
      const r = payload.roles[0];
      return r.startsWith("ROLE_") ? r : `ROLE_${r}`;
    }

    return null;
  } catch (e) {
    console.error("Invalid JWT", e);
    return null;
  }
};
