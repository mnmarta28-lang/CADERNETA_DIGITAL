import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faCircleExclamation, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

const estiloBase =
  'w-full rounded-lg border bg-campo py-2.5 text-sm text-texto placeholder:text-texto-suave/70 transition duration-200 focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25';

// tipo: text | email | password | select (com a lista em `opcoes`: [{ valor, texto }])
export default function Campo({ id, label, icone, erro, ajuda, tipo = 'text', opcoes = [], ...props }) {
  const [ver, setVer] = useState(false);
  const ePassword = tipo === 'password';
  const eSelect = tipo === 'select';
  const ligacoes = [erro && `${id}-erro`, ajuda && `${id}-ajuda`].filter(Boolean).join(' ') || undefined;
  const borda = erro ? 'border-red-500' : 'border-borda hover:border-texto-suave';
  const classes = `${estiloBase} ${borda} ${icone ? 'pl-10' : 'pl-3.5'} ${ePassword || eSelect ? 'pr-11' : 'pr-3.5'}`;
  const comum = { id, 'aria-invalid': Boolean(erro), 'aria-describedby': ligacoes, className: classes, ...props };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        {icone && (
          <FontAwesomeIcon
            icon={icone}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-texto-suave"
            aria-hidden="true"
          />
        )}

        {eSelect ? (
          <>
            <select {...comum} className={`${classes} appearance-none`}>
              {opcoes.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.texto}
                </option>
              ))}
            </select>
            <FontAwesomeIcon
              icon={faChevronDown}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-texto-suave"
              aria-hidden="true"
            />
          </>
        ) : (
          <input {...comum} type={ePassword && ver ? 'text' : tipo} />
        )}

        {ePassword && (
          <button
            type="button"
            onClick={() => setVer((v) => !v)}
            aria-label={ver ? 'Esconder a palavra-passe' : 'Mostrar a palavra-passe'}
            aria-pressed={ver}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-texto-suave transition hover:text-texto"
          >
            <FontAwesomeIcon icon={ver ? faEyeSlash : faEye} aria-hidden="true" />
          </button>
        )}
      </div>

      {erro && (
        <p id={`${id}-erro`} role="alert" className="animate-pop mt-1.5 flex items-start gap-1.5 text-sm text-red-600 dark:text-red-400">
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5" aria-hidden="true" />
          {erro}
        </p>
      )}
      {ajuda && !erro && (
        <p id={`${id}-ajuda`} className="mt-1.5 text-xs text-texto-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}
