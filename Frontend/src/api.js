const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function api(ruta, opciones = {}) {
  const token = localStorage.getItem("token");
  const esFormData = typeof FormData !== "undefined" && opciones.body instanceof FormData;
  const res = await fetch(`${API}${ruta}`, {
    ...opciones,
    headers: {
      ...(!esFormData && { "Content-Type": "application/json" }),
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

  const datos = await res.json().catch(() => null);
  if (!res.ok) {
    const detalle = datos?.detail
    const mensaje = Array.isArray(detalle)
      ? detalle.map((d) => `${d.loc?.slice(1).join('.')}: ${d.msg}`).join(' · ')
      : detalle
    throw new Error(mensaje || 'Error del servidor')
  }
  return datos;
}

export async function descargarArchivo(id, nombre) {
  const resp = await fetch(`${API}/archivos/${id}/descargar`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  if (!resp.ok) {
    const cuerpo = await resp.json().catch(() => ({}));
    throw new Error(typeof cuerpo.detail === "string" ? cuerpo.detail : "No se pudo descargar el archivo");
  }
  const url = URL.createObjectURL(await resp.blob());
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}

export async function cargarTodos(ruta) {
  const TAM = 100
  let pagina = 1
  let todos = []
  while (true) {
    const sep = ruta.includes("?") ? "&" : "?"
    const d = await api(
      `${ruta}${sep}por_pagina=${TAM}&pagina=${pagina}&limit=${TAM}&offset=${(pagina - 1) * TAM}`
    )
    if (Array.isArray(d)) return d
    todos = todos.concat(d.items)
    if (d.items.length === 0 || todos.length >= d.total) return todos
    pagina++
  }
}