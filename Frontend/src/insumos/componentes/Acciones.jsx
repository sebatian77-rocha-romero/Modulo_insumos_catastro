import styles from './Acciones.module.css';

export default function Acciones({ onEditar, onEliminar }) {
  return (
    <div className={styles.acciones}>
      <button className={styles.boton_editar} onClick={onEditar}>
        Editar
      </button>
      <button className={styles.boton_eliminar} onClick={onEliminar}>
        Eliminar
      </button>
    </div>
  );
}