import { homeOf } from '../i18n/home';

const t = homeOf('es');
const detalles = [
  {
    id: 'diagnostico',
    descripcion: 'Me siento contigo a revisar cómo trabaja hoy tu negocio: tus correos, tu WhatsApp, tus clientes y tus pendientes. Encuentro dónde se te va el tiempo, por ejemplo tres bandejas de correo que revisas a mano, pedidos que se pierden en el chat o información que solo sabe una persona. Te entrego un plan por escrito que dice qué ordenar primero, qué puede hacer un asistente de IA por ti y qué conviene dejar como está.',
  },
  {
    id: 'implementacion',
    descripcion: 'Nos conectamos por videollamada y armamos juntos, en vivo, tus propios asistentes. Por ejemplo, uno que cada mañana te resume los correos importantes, o uno que prepara las respuestas para tus clientes. Tú ves cada paso, lo pruebas en el momento y te quedas sabiendo usarlo y ajustarlo. Al terminar, tu equipo puede crear sus propios asistentes sin depender de mí.',
  },
  {
    id: 'equipo',
    descripcion: 'Yo armo y conecto los asistentes que tu negocio necesita: el que ordena tus correos, el que da seguimiento a tus clientes, el que te avisa antes de que venza un contrato o un trámite. Te los entrego funcionando y con reglas claras: preparan todo, pero nada sale a un cliente ni toca tu dinero sin tu aprobación.',
  },
  {
    id: 'web',
    descripcion: "Te armo una web con tus productos o servicios, tus horarios y tu ubicación, y un botón que lleva directo a tu WhatsApp. Por ejemplo, una tienda donde el cliente arma su pedido en la web y te lo envía listo por WhatsApp, o un negocio con varios locales que no aparecía en internet y ahora tiene dónde encontrarlo. Queda en tu propio dominio y a tu nombre, y puedes ver ejemplos reales en sitios.bellarulox.com.",
  },
];

export const serviciosDetallados = t.services.map((s, i) => ({
  id: detalles[i].id,
  title: s.title,
  pregunta: s.pregunta,
  descripcion: detalles[i].descripcion,
}));
