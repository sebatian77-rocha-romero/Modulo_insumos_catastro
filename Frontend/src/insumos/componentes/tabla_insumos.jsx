import { useState } from "react";

export function Menu_hamburguesa() {
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState("Resumen");
  const opciones = ["Resumen", "Ventas", "Clientes", "Ajustes"];

  return (
    <>
      {/* Botón hamburguesa */}
      <button
        onClick={() => setAbierto(true)}
        aria-label="Abrir menú"
        className="rounded-lg bg-blue-600 px-3 py-2 text-xl text-white hover:bg-blue-700"
      >
        ☰
      </button>

      {/* Fondo oscuro: al hacer clic cierra el menú */}
      <div
        onClick={() => setAbierto(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
          abierto ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Panel lateral */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-56 bg-gray-900 p-4 text-gray-300 shadow-2xl transition-transform duration-300 ${
          abierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Panel</h2>
          <button onClick={() => setAbierto(false)} aria-label="Cerrar menú" className="hover:text-white">
            ✕
          </button>
        </div>

        <nav className="space-y-1">
          {opciones.map((o) => (
            <button
              key={o}
              onClick={() => {
                setActiva(o);
                setAbierto(false);
              }}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                activa === o ? "bg-blue-600 text-white" : "hover:bg-gray-800"
              }`}
            >
              {o}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}