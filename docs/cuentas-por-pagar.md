# Cuentas por pagar a proveedores

Propuesta aprobada por Andrés el 2026-12-28.

## Reglas
- La deuda nace de cada compra registrada con forma de pago **Crédito** (vence en el plazo del proveedor; 30 días si no tiene) u **Orden pagada (anticipo)** (vence el mismo día). Se guarda en el campo `cxp {v, venc}` de la compra: total con IVA en compras locales, FOB en USD en compras al exterior.
- Las compras a crédito registradas antes de este módulo no tienen `cxp`: ya están pagadas y no generan deuda.
- Cada proveedor es una cuenta corriente. Los pagos (colección `pagosprov`, número P-000001) se aplican a la factura que vence primero. Lo que sobra queda como **anticipo a favor** y cubre la siguiente factura (compras al exterior: se paga la orden y la factura llega después).
- Formas de pago: efectivo de caja (sale como egreso de la caja abierta), transferencia, tarjeta de crédito, PayPal y nota de crédito del proveedor.
- **ISD 5 %** opcional en pagos al exterior: se guarda en el pago como gasto aparte y no baja la deuda ni toca el costo.
- Un pago se anula con motivo. Si salió de la caja, el efectivo vuelve como ingreso a la caja abierta.
- Anular una compra le quita su deuda; si ya tenía pagos, quedan como anticipo a favor.
- Las facturas del courier se pagan de contado y no entran aquí.

## Pantallas
- Compras → **Por pagar** (`#por-pagar`): lo que se debe, vencido, vence en 7 días, anticipos, ISD del año, saldos por proveedor, antigüedad de saldos, facturas pendientes y pagos recientes.
- Estado de cuenta por proveedor (`#por-pagar-{id}`): facturas pendientes, movimientos con saldo, pagos con comprobantes adjuntos, imprimir y CSV.
- Aviso en el menú (Compras) con las facturas vencidas o que vencen hoy. Informes muestra lo que se debe a cada proveedor.
