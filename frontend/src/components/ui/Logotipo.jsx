import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBookOpen } from '@fortawesome/free-solid-svg-icons';

export default function Logotipo({ claro = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ouro text-grafite shadow-md">
        <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" />
      </span>
      <span className={`text-lg font-semibold tracking-tight ${claro ? 'text-white' : 'text-texto'}`}>
        Caderneta Digital
      </span>
    </div>
  );
}
