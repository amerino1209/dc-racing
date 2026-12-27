# Ventas y caja completas · propuesta (2026-12-26)

## Lo que ya hace el panel (Punto de venta y Clientes)
- Carrito con escáner o búsqueda, cantidad y precio editables por línea, aviso si se vende más que el stock.
- Una sola forma de pago por venta: Efectivo, Transferencia o Tarjeta.
- Cliente opcional (buscar o crear al vuelo) y nota libre.
- Cada venta baja el stock y deja movimiento en el kardex del producto.
- Lista "Ventas de hoy" con total del día y botón Anular (devuelve el stock, sin motivo).
- Clientes: ficha con cédula/RUC, teléfono, correo, dirección, notas e historial de compras.
- Falta: número correlativo (hoy se muestra un pedazo del id interno), ventas de días anteriores, pagos mixtos, vuelto, desglose de IVA, comprobante y cierre de caja.

## Lo que se agrega
1. **Numeración**: cada venta recibe un número correlativo V-000001, sin saltos aunque vendan dos equipos a la vez. Es un número interno; el de factura del SRI llega en la fase 4.
2. **Pagos**: una venta puede pagarse con varias formas (por ejemplo $50 en efectivo + $30 por transferencia). En efectivo se ingresa lo recibido y se muestra el vuelto. En transferencia y tarjeta, referencia opcional (banco, n.º de comprobante o lote).
3. **Desglose**: subtotal sin IVA, IVA y total en la venta, el comprobante y el cierre, con la tarifa de Ajustes.
4. **Consumidor final** por defecto cuando no se elige cliente.
5. **Comprobante**: botón Imprimir (formato ticket 80 mm o A4) y Compartir por WhatsApp. Dice "Comprobante de venta, no es factura".
6. **Historial de ventas**: ventas de cualquier fecha, buscar por número, cliente o producto, filtro por forma de pago, exportar a CSV.
7. **Anular con motivo** obligatorio, y solo mientras la caja del día esté abierta. Después del cierre, el camino será la devolución o nota de crédito (fase 3).
8. **Caja diaria**:
   - Abrir caja con el fondo inicial (sencillo).
   - Movimientos de caja: egresos (gasto pagado con efectivo de la caja, retiro del dueño) e ingresos extra, con motivo.
   - Cerrar caja: el sistema muestra lo vendido por forma de pago y el efectivo esperado (fondo + ventas en efectivo − vuelto ya descontado + ingresos − egresos). Se cuenta el efectivo, se registra la diferencia (sobrante o faltante) con nota, y queda el reporte del cierre para imprimir.
   - Historial de cierres.
   - Si la caja no está abierta, el punto de venta pide abrirla antes de vender.

## Fuera de esta etapa
Facturación SRI, usuarios y permisos (vendedores sin costos), devoluciones y notas de crédito, reportes de utilidad y más vendidos.

## Decisiones de Andrés (2026-12-26)
- Sí vende a crédito y con abonos: la venta a crédito exige cliente; el saldo queda por cobrar y los abonos se registran desde la venta (en la caja abierta).
- Formas de pago: efectivo, transferencia, tarjeta de débito, tarjeta de crédito, PayPal y crédito.
- Una sola caja para la tienda.
- Anular solo mientras la caja está abierta, con motivo. Una venta con abonos no se anula.
- Número V-000001 (interno; el del SRI llega en la fase 4).
