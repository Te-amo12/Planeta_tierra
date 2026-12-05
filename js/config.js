// ✏️ Edita aquí tus datos. No necesitas tocar app.js
window.CONFIG = {
  title: 'Un vuelo hasta ti',
  subtitle: 'Cinco mil kilómetros no alcanzan para separarnos',

  // Ciudad de salida del avión (con una nota que aparece al tocar el corazón)
  from: { name: 'Lima', lat: -12.0464, lng: -77.0428, tz: 'America/Lima',
          note: 'Aquí estoy yo, pensando en ti todos los días' },
  // Ciudad de llegada
  to:   { name: 'Nuevo Laredo', lat: 27.4761, lng: -99.5164, tz: 'America/Matamoros',
          note: 'Aquí estás tú, mi lugar favorito del mundo' },

  // Frases que van saliendo durante el vuelo (t = avance de 0 a 1)
  captions: [
    { t: 0.00, text: 'Despegando con todo mi cariño' },
    { t: 0.20, text: 'Cada kilómetro lleva un pensamiento tuyo' },
    { t: 0.45, text: 'Ya pasamos la mitad del camino' },
    { t: 0.70, text: 'Falta poquito para llegar a ti' },
    { t: 0.92, text: 'Aterrizando en tus brazos' }
  ],

  // Lugares que sueñan visitar juntos (puntos dorados que se tocan). Cambia, agrega o borra.
  dreams: [
    { name: 'Cancún',          lat: 21.1619,  lng: -86.8515, note: 'Una playa solo para nosotros dos' },
    { name: 'Cusco',           lat: -13.5319, lng: -71.9675, note: 'Caminar juntos entre las montañas' },
    { name: 'Ciudad de México', lat: 19.4326, lng: -99.1332, note: 'Perdernos por sus calles tomados de la mano' }
  ],

  // Mensaje que aparece cuando el avión llega
  arrivalTitle: 'Llegué a ti, mi amor',
  arrivalMessage:
    'No importa cuántos kilómetros haya en medio: cada día pienso en ti y cuento los que faltan para abrazarte.\n\nGracias por esperar, por quedarte y por quererme así.',
  signature: 'Con todo mi amor'
};
