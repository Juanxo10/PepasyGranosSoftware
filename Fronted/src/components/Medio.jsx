// Un espacio de la portada: muestra la foto o, si el admin subió un video, el video en bucle y sin sonido.
import { useMedios } from "../data/medios";

// fondo: la imagen se pinta como fondo (permite el efecto fijo y el zoom de la portada)
export default function Medio({ clave, alt = "", className = "", fondo = false }) {
  const medio = useMedios();
  if (medio.esVideo(clave)) {
    return <video key={medio(clave)} src={medio(clave)} className={`${className} object-cover`} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} autoPlay muted loop playsInline />;
  }
  if (fondo) return <div className={`${className} bg-cover bg-center bg-no-repeat`} role={alt ? "img" : undefined} aria-label={alt || undefined} style={{ backgroundImage: `url(${medio(clave)})` }} />;
  return <img src={medio(clave)} alt={alt} className={`${className} object-cover`} />;
}
