const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function api(ruta, opciones = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${ruta}`, {
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opciones.headers,
    },
  });

  if (res.status === 401 && ruta !== "/auth/login") {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/login";
    throw new Error("Sesión expirada");
  }

  if (!res.ok) {
    const detalle = datos?.detail
    const mensaje = Array.isArray(detalle)
      ? detalle.map((d) => `${d.loc?.slice(1).join('.')}: ${d.msg}`).join(' · ')
      : detalle
    throw new Error(mensaje || 'Error del servidor')
  }



  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new Error(datos?.detail || "Error del servidor");
  return datos;
}