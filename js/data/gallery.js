/**
 * GALERÍA DE DECORACIÓN
 * Fotografías publicadas en "Decoración con palets" de paletsjimenez.com, donde
 * la empresa indica: "ejemplos de decoración con palets realizados por nuestros
 * clientes, los cuales pueden realizar ustedes mismos o encargarnos a nosotros".
 * Por eso se presentan como IDEAS / trabajos de clientes, no como productos.
 *
 * category: 'sofas' | 'mesas' | 'camas' | 'estanterias' | 'jardin' | 'interior'
 * placeholder: true → hueco reservado sin foto real (sustituir cuando la haya).
 */
/** Identificador estable de cada idea (nombre del archivo de la foto), usado en «Mi pedido». */
export const ideaId = (g) => (g.src ? g.src.split('/').pop().replace(/\.\w+$/, '') : null);

export const galleryCategories = {
  sofas: 'Sofás y sillones',
  mesas: 'Mesas',
  camas: 'Camas y cabeceros',
  estanterias: 'Estanterías y muebles',
  jardin: 'Jardín y exterior',
  interior: 'Decoración interior',
};

export const gallery = [
  { src: 'assets/img/decoracion/conjunto-jardin-sofa.jpg', category: 'jardin', title: 'Conjunto de jardín', text: 'Sofá y mesa de palets con cojines para exterior.', wide: true },
  { src: 'assets/img/decoracion/sofa-blanco-cojines.jpg', category: 'sofas', title: 'Sofá blanco', text: 'Palets pintados en blanco y cojines grises.' },
  { src: 'assets/img/decoracion/cama-cabecero.jpg', category: 'camas', title: 'Cama con cabecero', text: 'Base y cabecero hechos con palets.' },
  { src: 'assets/img/decoracion/mesa-blanca-cristal.jpg', category: 'mesas', title: 'Mesa con cristal', text: 'Mesa baja de palets lacados con tapa de cristal.' },
  { src: 'assets/img/decoracion/zona-piscina.jpg', category: 'jardin', title: 'Zona de piscina', text: 'Palets forrados con tela negra y tacos pintados de blanco.', tall: true },
  { src: 'assets/img/decoracion/revestimiento-barra.jpg', category: 'interior', title: 'Barra y revestimiento', text: 'Pared y barra revestidas con tablas de palet.' },
  { src: 'assets/img/decoracion/sofa-chill-out.jpg', category: 'sofas', title: 'Rincón chill-out', text: 'Sofá modular de palets en terraza.' },
  { src: 'assets/img/decoracion/mesa-exterior-oscura.jpg', category: 'mesas', title: 'Mesa de exterior', text: 'Mesa de palets en tono oscuro para jardín.' },
  { src: 'assets/img/decoracion/cama-palets-rojo.jpg', category: 'camas', title: 'Cama baja', text: 'Base de cama con palets pintados.' },
  { src: 'assets/img/decoracion/jardin-vertical.jpg', category: 'interior', title: 'Jardín vertical', text: 'Palet de pared convertido en jardinera.' },
  { src: 'assets/img/decoracion/sofa-jardin-blanco.jpg', category: 'jardin', title: 'Sofá de jardín', text: 'Palets blancos con cojines de colores.' },
  { src: 'assets/img/decoracion/perchero-arbol.jpg', category: 'interior', title: 'Perchero árbol', text: 'Tablas de colores sobre pared blanca.' },
  { src: 'assets/img/decoracion/mueble-madera-tintada.png', category: 'estanterias', title: 'Mueble auxiliar', text: 'Pieza alta de madera de palet tintada.' },
  { src: 'assets/img/decoracion/revestimiento-pared.jpg', category: 'interior', title: 'Pared de madera', text: 'Revestimiento interior con tablas de palet.' },
  { src: 'assets/img/decoracion/mesas-jardin.jpg', category: 'mesas', title: 'Mesas de jardín', text: 'Mesas bajas de palets para exterior.' },
  { src: null, category: 'estanterias', title: 'Estanterías', text: 'Espacio reservado para fotografías de estanterías.', placeholder: true },
];
