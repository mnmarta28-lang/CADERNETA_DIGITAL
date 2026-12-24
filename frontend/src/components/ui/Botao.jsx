import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-70';
const variantes = {
  primario: 'bg-ouro text-grafite hover:brightness-105',
  secundario: 'border border-borda bg-superficie text-texto hover:border-texto-suave',
};

export default function Botao({ variante = 'primario', to, aCarregar = false, icone, children, className = '', ...props }) {
  const classes = `${base} ${variantes[variante]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {icone && <FontAwesomeIcon icon={icone} aria-hidden="true" />}
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} disabled={aCarregar || props.disabled} aria-busy={aCarregar} {...props}>
      {aCarregar ? (
        <FontAwesomeIcon icon={faSpinner} className="animate-spin" aria-hidden="true" />
      ) : (
        icone && <FontAwesomeIcon icon={icone} aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
