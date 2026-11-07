import styles from './select_fecha.module.css'

export function Filtro_fecha({ fecha, onChange }) {
  return (
    <div className={styles.select_fecha}>
        <label className={styles.label_select_fecha} htmlFor="fecha">Fecha:</label>
        <input className={styles.input_select_fecha}
          type="date"
          id="fecha"
          value={fecha}
          onChange={(e) => onChange(e.target.value)}
        />
    </div>
  )
}

export function Filtro_fecha_rango({ fechaInicio, fechaFin, onChangeInicio, onChangeFin }) {
  return (
    <div className={styles.select_fecha_rango}>
        <label className={styles.label_select_fecha} htmlFor="fechaInicio">Fecha Inicio:</label>
        <input className={styles.input_select_fecha}
          type="date"
            id="fechaInicio"
            value={fechaInicio}
            onChange={(e) => onChangeInicio(e.target.value)}
        />
        <label className={styles.label_select_fecha} htmlFor="fechaFin">Fecha Fin:</label>
        <input className={styles.input_select_fecha}
          type="date"
            id="fechaFin"
            value={fechaFin}
            onChange={(e) => onChangeFin(e.target.value)}
        />
    </div>
  )
}

export function Fecha_actual() {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export function Fecha_select ({ value, onChange }) {
    const dias = [
        { value: "7", text: "7 días" },
        { value: "14", text: "2 semanas" },
        { value: "30", text: "1 mes" },
        { value: "180", text: "6 meses" },
        { value: "365", text: "1 año" },
    ];

    return (
        <select 
            className={styles.fec_sel} 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
        >
            {dias.map((opt) => (
                <option className={styles.opciones} key={opt.value} value={opt.value}>
                    {opt.text}
                </option>
            ))}
        </select>
    );
}