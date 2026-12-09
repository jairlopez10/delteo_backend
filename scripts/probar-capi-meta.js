/*
Manda UN Purchase de prueba a Meta (CAPI) para revisarlo en Events Manager > Probar eventos.
No escribe en el Sheet ni crea pedidos.

Necesita en el .env local: META_PIXEL_ID, META_CAPI_TOKEN y META_TEST_EVENT_CODE
(el codigo que muestra la pestaña "Probar eventos"). Sin el codigo de prueba no envia
nada, para que nunca llegue una compra falsa a las estadisticas reales.

Ejecutar:  npm run probar:capi:meta
           npm run probar:capi:meta -- "Medellín, Antioquia"     (otra ciudad)
*/
import crypto from 'crypto';
import dotenv from 'dotenv';
import { construirpurchase, ubicaciondeetiqueta } from '../helpers/metacapi.js';

dotenv.config();

const { META_PIXEL_ID, META_CAPI_TOKEN, META_TEST_EVENT_CODE } = process.env;
const VERSION = process.env.META_API_VERSION || 'v23.0';

if (!META_PIXEL_ID || !META_CAPI_TOKEN || !META_TEST_EVENT_CODE) {
    console.error('Faltan META_PIXEL_ID, META_CAPI_TOKEN o META_TEST_EVENT_CODE en el .env. No se envio nada.');
    process.exit(1);
}

const etiqueta = process.argv[2] || 'Cali, Valle del Cauca';
const ahora = Date.now();

const evento = construirpurchase({
    eventid: `purchase_PRUEBA-${crypto.randomBytes(4).toString('hex')}`,
    total: 109900,
    items: [{ idproducto: 395, cantidad: 1, preciounitario: 109900 }],
    atribucion: {
        fbp: `fb.1.${ahora}.${crypto.randomInt(1e9, 2e9)}`,
        ip: '181.50.1.2',
        ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram',
        url: 'https://delteocol.com/checkout'
    },
    ubicacion: ubicaciondeetiqueta(etiqueta),
    momento: ahora
});

console.log(`Ciudad de prueba: ${etiqueta}`);
console.log('user_data que se envia:', JSON.stringify(evento.user_data, null, 2));

const respuesta = await fetch(
    `https://graph.facebook.com/${VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(META_CAPI_TOKEN)}`,
    {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: [evento], test_event_code: META_TEST_EVENT_CODE }),
        signal: AbortSignal.timeout(15000)
    }
);

const cuerpo = await respuesta.text();
console.log(`\nMeta respondio ${respuesta.status}: ${cuerpo}`);
console.log(respuesta.ok
    ? `\nListo. Busca el evento ${evento.event_id} en Probar eventos y revisa que no tenga advertencias.`
    : '\nMeta rechazo el evento: revisa el mensaje de arriba.');
process.exit(respuesta.ok ? 0 : 1);
