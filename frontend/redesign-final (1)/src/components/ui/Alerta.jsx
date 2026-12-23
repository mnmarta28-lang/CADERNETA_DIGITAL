import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircleExclamation } from '@fortawesome/free-solid-svg-icons';

const estilos = {
  erro: 'border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200',
  sucesso: 'border-green-300 bg-green-50 text-green-800 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-200',
};

export default function Alerta({ tipo = 'erro', children, className = '' }) {
  return (
    <div
      role={tipo === 'erro' ? 'alert' : 'status'}
      className={`animate-pop flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${estilos[tipo]} ${className}`}
    >
      <FontAwesomeIcon icon={tipo === 'erro' ? faCircleExclamation : faCircleCheck} className="mt-0.5" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
