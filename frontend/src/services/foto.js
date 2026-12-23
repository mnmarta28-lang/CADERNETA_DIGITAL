// As fotos ficam só neste navegador: o backend ainda não tem campo para elas.
export const lerFoto = (chave) => { try { return localStorage.getItem(`caderneta-foto:${chave}`) || ''; } catch { return ''; } };
export function guardarFoto(chave, url) {
  try {
    if (url) localStorage.setItem(`caderneta-foto:${chave}`, url);
    else localStorage.removeItem(`caderneta-foto:${chave}`);
  } catch { /* armazenamento cheio */ }
}
export async function reduzir(ficheiro) {
  const img = await createImageBitmap(ficheiro);
  const lado = Math.min(img.width, img.height);
  const tela = Object.assign(document.createElement('canvas'), { width: 240, height: 240 });
  tela.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 240, 240);
  return tela.toDataURL('image/jpeg', 0.85);
}
