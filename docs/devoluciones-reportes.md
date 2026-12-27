# Devoluciones e informes (fase 3)

## Devoluciones
- Desde el detalle de una venta (historial, ventas de hoy o ficha del cliente): botón **Devolución**. Sirve para ventas de cualquier día, total o parcial, con motivo obligatorio.
- Número correlativo **D-000001** (colección `devoluciones`, contador `contadores/devoluciones`). La venta guarda `dev` (unidades devueltas por código), `devT` y `devs`; no se puede devolver más de lo vendido y una venta con devoluciones ya no se anula.
- Por producto: *vuelve a la venta* (sube el stock y entra al costo promedio con el costo que tenía en la venta) o *dañado / garantía* (no vuelve al stock; su costo cuenta como pérdida en la utilidad).
- Si la venta tenía saldo pendiente, la devolución primero lo descuenta. El resto se entrega en efectivo (necesita la caja abierta y se resta del efectivo esperado del cierre), transferencia, reverso de tarjeta, PayPal o **saldo a favor** (`clientes.favor`).
- El saldo a favor es una forma de pago del punto de venta (exige el cliente y no pasa su saldo). "Hacer cambio con el saldo" abre el punto de venta con el cliente y su saldo listos.
- No es la nota de crédito del SRI (fase 4).

## Costo en cada venta
Cada línea vendida guarda `k`, el costo promedio del producto en ese momento. Las ventas anteriores no lo tienen: los informes usan el costo promedio actual y las marcan como estimadas.

## Informes (#informes, solo el dueño)
Periodo (hoy, 7 días, este mes, mes anterior, este año o fechas). Ventas netas sin IVA (vendido − devuelto), costo, utilidad bruta y margen, número de ventas y ticket promedio; barras por día o mes; formas de pago; más vendidos y utilidad por producto, categoría o marca (CSV); productos con stock sin ventas en el periodo; por cobrar y saldos a favor; devoluciones por motivo.
