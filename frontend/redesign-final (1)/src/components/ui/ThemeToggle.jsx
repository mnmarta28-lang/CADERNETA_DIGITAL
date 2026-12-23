import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function ThemeToggle({ className = '' }) {
  const { tema, alternar } = useTheme();
  const escuro = tema === 'dark';

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
      title={escuro ? 'Modo claro' : 'Modo escuro'}
      className={`group flex h-10 w-10 items-center justify-center rounded-full border border-borda bg-superficie/80 text-texto shadow-sm backdrop-blur transition hover:scale-110 hover:shadow-md active:scale-95 ${className}`}
    >
      <FontAwesomeIcon
        icon={escuro ? faSun : faMoon}
        className="transition-transform duration-500 group-hover:rotate-[25deg]"
        aria-hidden="true"
      />
    </button>
  );
}
