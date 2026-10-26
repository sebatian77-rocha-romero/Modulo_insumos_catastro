function BarraSuperior() {
  return (
    <header className="flex items-center justify-between bg-slate-900 px-8 py-3 text-white">
      <div className="text-xl font-bold">MiTienda</div>
      <nav className="flex gap-6">
        <a href="#">Tienda</a>
        <a href="#">Comunidad</a>
        <a href="#">Soporte</a>
      </nav>
      <button className="rounded bg-blue-600 px-4 py-1">Iniciar sesión</button>
    </header>
  )
}

function BarraTienda() {
  return (
    <div className="flex items-center justify-between bg-slate-800 px-8 py-2 text-gray-300">
      <div className="flex gap-4">
        <a href="#">Tu tienda</a>
        <a href="#">Novedades</a>
        <a href="#">Categorías</a>
      </div>
      <input className="rounded bg-slate-700 px-3 py-1" placeholder="Buscar" />
    </div>
  )
}

function Destacados() {
  return (
    <section className="grid grid-cols-3 gap-4 px-8 py-6">
      <div className="col-span-2 h-72 rounded bg-slate-600">{/* imagen grande */}</div>
      <div className="flex flex-col gap-2">{/* lista de juegos */}</div>
    </section>
  )
}

function TarjetaJuego({ nombre, precio }) {
  return (
    <div className="w-48 rounded bg-slate-700 p-2 text-white">
      <div className="h-24 rounded bg-slate-500">{/* imagen */}</div>
      <p className="mt-2">{nombre}</p>
      <p className="text-green-400">{precio}</p>
    </div>
  )
}

function SeccionJuegos({ titulo, juegos }) {
  return (
    <section className="px-8 py-4">
      <h2 className="mb-3 text-lg font-bold text-white">{titulo}</h2>
      <div className="flex gap-4 overflow-x-auto">
        {juegos.map((j) => (
          <TarjetaJuego key={j.nombre} nombre={j.nombre} precio={j.precio} />
        ))}
      </div>
    </section>
  )
}

function Footer() {
  return <footer className="bg-slate-900 p-8 text-gray-400">© 2026 MiTienda</footer>
}

export default function PantallaInicio() {
  const ofertas = [
    { nombre: "Juego 1", precio: "$199" },
    { nombre: "Juego 2", precio: "$349" },
  ]

  return (
    <div className="min-h-screen bg-slate-950">
      <BarraSuperior />
      <BarraTienda />
      <Destacados />
      <SeccionJuegos titulo="Ofertas especiales" juegos={ofertas} />
      <SeccionJuegos titulo="Más vendidos" juegos={ofertas} />
      <Footer />
    </div>
  )
}