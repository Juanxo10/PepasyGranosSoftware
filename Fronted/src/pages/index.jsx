import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import T from "../components/Texto";
import EditorTextos from "../components/EditorTextos";
import Medio from "../components/Medio";
import { BotonMedio, BarraEdicion } from "../components/EditorPagina";
import { useMedios } from "../data/medios";
import { almacenLocal } from "../data/almacen";

// El servidor lo exige de todos modos; esto solo evita mostrar botones que no funcionarían
const esAdmin = () => {
  try { return JSON.parse(almacenLocal.get("adminUser") || "{}").rol === "admin"; } catch { return false; }
};

export default function Index() {
  const irA = useNavigate();
  const [params] = useSearchParams();
  const editando = params.has("editar") && esAdmin(); // el panel abre la portada con ?editar=1
  const navigate = (ruta) => { if (!editando) irA(ruta); }; // editando, los botones no sacan de la página
  const medio = useMedios();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("opacity-100", "translate-y-0");
            entry.target.classList.remove("opacity-0", "translate-y-10");
          }
        });
      },
      { threshold: 0.1 }
    );

    const targets = document.querySelectorAll("section > div");
    targets.forEach((el) => {
      el.classList.add("transition-all", "duration-1000", "opacity-0", "translate-y-10");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <EditorTextos activo={editando}>
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden">
      <Navbar active="inicio" position="fixed" />

      {/* Hero Section */}
      <header className="relative min-h-[100svh] md:h-screen w-full flex items-center justify-center overflow-hidden pt-28 pb-24 md:pt-0 md:pb-0">
        <div className="absolute inset-0 z-0">
          <Medio clave="foto-portada" fondo className="w-full h-full scale-105 animate-[subtle-zoom_20s_infinite_alternate]" />
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-black/34" />
        </div>
        {editando && <div className="absolute inset-x-0 top-24 h-16 z-20"><BotonMedio clave="foto-portada" /></div>}
        <div className="relative z-10 text-center px-gutter max-w-4xl mx-auto flex flex-col items-center">
          <img
            alt="Pepas Coffee"
            src={medio("logo")}
            className="h-24 sm:h-32 md:h-44 w-auto scale-x-[1.45] scale-y-[1.35] object-contain mb-4 md:mb-5 drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)]"
          />
          <p className="font-label-md text-xs sm:text-base md:text-lg font-bold text-white uppercase tracking-[0.2em] md:tracking-[0.3em] mb-4 md:mb-6 hero-text-shadow">
            <T k="hero-etiqueta" />
          </p>
          <h1 className="font-display-lg text-[34px] leading-[1.15] sm:text-display-lg-mobile md:text-display-lg text-white mb-5 md:mb-8 hero-text-shadow">
            <T k="hero-titulo" />
          </h1>
          <p className="font-body-lg text-base sm:text-xl md:text-2xl font-semibold text-white mb-8 md:mb-12 max-w-2xl mx-auto hero-text-shadow">
            <T k="hero-texto" />
          </p>
          <button
            className="bg-primary-container text-white w-full max-w-xs md:w-auto md:max-w-none px-8 py-4 md:px-12 md:py-5 rounded-full font-label-md text-base md:text-lg hover:scale-105 hover:bg-primary transition-all duration-300 shadow-xl"
            onClick={() => navigate("/menu")}
          >
            <T k="hero-boton" />
          </button>
        </div>
        <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <span className="material-symbols-outlined text-white text-3xl md:text-4xl">expand_more</span>
        </div>
      </header>

      {/* Philosophy Section */}
      <section id="philosophy" className="py-16 md:py-section-gap px-gutter bg-surface-container-lowest">
        <div className="max-w-container-max mx-auto grid md:grid-cols-2 items-center gap-10 md:gap-16">
          <div className="relative">
            <div className="relative aspect-[4/3] sm:aspect-[4/5] rounded-xl overflow-hidden shadow-2xl">
              <Medio
                  clave="foto-esencia"
                  className="w-full h-full"
                  alt="Bowl armado de Pepas Coffee con pollo, carne, papas criollas, brócoli y una bebida natural."
                />
              {editando && <BotonMedio clave="foto-esencia" />}
            </div>
            <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-primary-container rounded-full items-center justify-center text-white hidden md:flex">
              <span className="material-symbols-outlined text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                eco
              </span>
            </div>
          </div>
          <div className="space-y-5 md:space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container/10 text-primary-container rounded-full">
              <span className="material-symbols-outlined text-sm">potted_plant</span>
              <span className="font-label-md text-label-md"><T k="esencia-etiqueta" /></span>
            </div>
            <h2 className="font-headline-md text-[26px] md:text-headline-md text-primary leading-tight">
              <T k="esencia-titulo" />
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              <T k="esencia-texto" />
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant italic border-l-4 border-primary-container pl-4 md:pl-6">
              <T k="esencia-cita" />
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 md:gap-4 pt-2 md:pt-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container">check_circle</span>
                <span className="font-label-md text-label-md"><T k="esencia-dato1" /></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container">check_circle</span>
                <span className="font-label-md text-label-md"><T k="esencia-dato2" /></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container">check_circle</span>
                <span className="font-label-md text-label-md"><T k="esencia-dato3" /></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Menu Section (Bento Style) */}
      <section className="py-16 md:py-section-gap px-gutter bg-surface-container">
        <div className="max-w-container-max mx-auto">
          <div className="text-center mb-10 md:mb-20">
            <h2 className="font-headline-md text-[26px] md:text-headline-md text-primary mb-4">
              <T k="temporada-titulo" />
            </h2>
            <div className="w-24 h-1 bg-primary-container mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {/* Card 1 */}
            <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(45,74,47,0.05)] hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
              <div className="aspect-[4/3] sm:aspect-[16/10] md:aspect-[4/5] overflow-hidden relative">
                <Medio
                  clave="foto-card1"
                  className="w-full h-full group-hover:scale-110 transition-transform duration-700"
                  alt="Croissant relleno de paté de pollo, queso sabanero, lechuga y pepino."
                />
                {editando && <div className="absolute inset-x-0 bottom-14 z-20"><BotonMedio clave="foto-card1" /></div>}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-primary font-label-md text-label-md">
                  <T k="card1-etiqueta" />
                </div>
              </div>
              <div className="p-6 md:p-8 text-center">
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2"><T k="card1-titulo" /></h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  <T k="card1-texto" />
                </p>
                <span className="font-headline-sm text-headline-sm text-primary-container"><T k="card1-precio" /></span>
              </div>
            </div>

            {/* Card 2 (Highlight) */}
            <div className="group bg-primary-container text-white rounded-xl overflow-hidden shadow-2xl hover:-translate-y-2 transition-all duration-500">
              <div className="aspect-[4/3] sm:aspect-[16/10] md:aspect-[4/5] overflow-hidden relative">
                <Medio
                  clave="foto-card2"
                  className="w-full h-full group-hover:scale-110 transition-transform duration-700"
                  alt="Bowl Pepas con arroz integral, pollo a la plancha, aguacate, tomate cherry, repollo morado y mango."
                />
                {editando && <div className="absolute inset-x-0 bottom-14 z-20"><BotonMedio clave="foto-card2" /></div>}
                <div className="absolute top-4 left-4 bg-tertiary-fixed text-primary px-3 py-1 rounded-full font-label-md text-label-md">
                  <T k="card2-etiqueta" />
                </div>
              </div>
              <div className="p-6 md:p-8 text-center">
                <h3 className="font-headline-sm text-headline-sm mb-2"><T k="card2-titulo" /></h3>
                <p className="font-body-md text-body-md text-on-primary-container mb-6">
                  <T k="card2-texto" />
                </p>
                <span className="font-headline-sm text-headline-sm text-tertiary-fixed"><T k="card2-precio" /></span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(45,74,47,0.05)] hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
              <div className="aspect-[4/3] sm:aspect-[16/10] md:aspect-[4/5] overflow-hidden relative">
                <Medio
                  clave="foto-card3"
                  className="w-full h-full group-hover:scale-110 transition-transform duration-700"
                  alt="Latte con arte latte servido en taza de cerámica."
                />
                {editando && <div className="absolute inset-x-0 bottom-14 z-20"><BotonMedio clave="foto-card3" /></div>}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-primary font-label-md text-label-md">
                  <T k="card3-etiqueta" />
                </div>
              </div>
              <div className="p-6 md:p-8 text-center">
                <h3 className="font-headline-sm text-headline-sm text-primary mb-2"><T k="card3-titulo" /></h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                  <T k="card3-texto" />
                </p>
                <span className="font-headline-sm text-headline-sm text-primary-container"><T k="card3-precio" /></span>
              </div>
            </div>
          </div>
          <div className="mt-10 md:mt-16 text-center">
            <button
              className="inline-flex items-center gap-2 font-label-md text-label-md text-primary border-b-2 border-primary-container pb-1 hover:text-primary-container transition-all"
              onClick={() => navigate("/menu")}
            >
              <T k="temporada-boton" />
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* Experience Section (Atmospheric) */}
      <section id="experience" className="relative min-h-[520px] md:min-h-[600px] py-16 md:py-24 flex items-center justify-center overflow-hidden">
        <Medio clave="foto-cierre" fondo className="absolute inset-0 w-full h-full bg-scroll md:bg-fixed" alt="Mesa de madera oscura servida con un desayuno completo: omelette, jugo de naranja, capuchino, fruta fresca, sándwich y bowl de açaí." />
        <div className="absolute inset-0 bg-primary/50 backdrop-blur-sm" />
        <div className="relative z-10 text-center text-white px-gutter max-w-3xl mx-auto">
          {editando && <div className="relative h-14"><BotonMedio clave="foto-cierre" /></div>}
          <h2 className="font-headline-md text-[26px] md:text-headline-md mb-4 md:mb-6 italic">
            <T k="cierre-titulo" />
          </h2>
          <p className="font-body-lg text-base md:text-body-lg mb-8 md:mb-10 text-white/90">
            <T k="cierre-texto" />
          </p>
          <button
            className="bg-white text-primary w-full max-w-xs sm:w-auto sm:max-w-none px-10 py-4 rounded-full font-label-md text-label-md hover:bg-primary-fixed transition-colors"
            onClick={() => navigate("/menu")}
          >
            <T k="cierre-boton" />
          </button>
          <div className="mt-10 md:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-8 border-t border-white/20 pt-8 md:pt-10">
            <div className="flex flex-row sm:flex-col items-center justify-center gap-3 sm:gap-2">
              <span className="material-symbols-outlined text-2xl md:text-3xl text-tertiary-fixed">schedule</span>
              <span className="font-label-md text-label-md"><T k="cierre-dato1" /></span>
            </div>
            <div className="flex flex-row sm:flex-col items-center justify-center gap-3 sm:gap-2">
              <span className="material-symbols-outlined text-2xl md:text-3xl text-tertiary-fixed">moped</span>
              <span className="font-label-md text-label-md"><T k="cierre-dato2" /></span>
            </div>
            <div className="flex flex-row sm:flex-col items-center justify-center gap-3 sm:gap-2">
              <span className="material-symbols-outlined text-2xl md:text-3xl text-tertiary-fixed">payments</span>
              <span className="font-label-md text-label-md"><T k="cierre-dato3" /></span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
      {editando && <BarraEdicion onSalir={() => irA("/admin")} />}
    </div>
    </EditorTextos>
  );
}
