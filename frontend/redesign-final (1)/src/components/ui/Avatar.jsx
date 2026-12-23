export default function Avatar({ src, nome = '', className = 'h-12 w-12' }) {
  const iniciais = nome.trim().split(/\s+/).filter(Boolean);
  const texto = (iniciais[0]?.[0] || '?') + (iniciais.length > 1 ? iniciais.at(-1)[0] : '');
  return src
    ? <img src={src} alt={`Foto de ${nome}`} className={`${className} shrink-0 rounded-full object-cover ring-2 ring-ouro`} />
    : <span aria-hidden="true" className={`${className} flex shrink-0 items-center justify-center rounded-full bg-ouro font-bold uppercase text-grafite`}>{texto}</span>;
}
