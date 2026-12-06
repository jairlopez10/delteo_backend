/*
Cupones de descuento.

ESTA LISTA ES LA QUE MANDA: el backend recalcula el total del pedido y firma con ese
valor la transaccion de Wompi, asi que un codigo que no este aqui no descuenta nada
aunque el navegador lo muestre.

El frontend tiene una copia solo para mostrar (frontend/src/helpers/cupones.js). Si
cambias un cupon aqui, cambialo tambien alla y despliega los dos lados seguidos.

Cada cupon se usa una sola vez por pedido y no tiene limite de usos entre pedidos.
Para desactivar un cupon, quitalo de esta lista (y de la del frontend).

  tipo 'monto'  -> descuenta `valor` pesos del total
  tipo 'regalo' -> no cambia el precio: suma `regalo` al pedido como producto gratis
*/

export const CUPONES = [
    { codigo: 'BASTA26', tipo: 'regalo', regalo: 'Juego Basta' },
    { codigo: 'PISTAGUA26', tipo: 'regalo', regalo: 'Pistola de Agua Recargable' },
    { codigo: 'COMUNI26', tipo: 'monto', valor: 15000 }
];

export const normalizarcupon = (codigo) => String(codigo ?? '').trim().toUpperCase();

export const buscarcupon = (codigo) => {
    const limpio = normalizarcupon(codigo);
    if (!limpio) return null;
    return CUPONES.find(cupon => cupon.codigo === limpio) || null;
};

// Lo que el cupon descuenta del total, en pesos. Un cupon de regalo no baja el precio.
export const descuentocupon = (cupon) => (cupon?.tipo === 'monto' ? cupon.valor : 0);

// Nombre del producto gratis que acompaña al pedido, si el cupon regala algo
export const regalocupon = (cupon) => (cupon?.tipo === 'regalo' ? cupon.regalo : null);

// Linea del regalo para el texto del pedido que se escribe en el Sheet
export const textoregalo = (regalo, codigo) => `+ ${regalo} (gratis, cupón ${codigo})`;
