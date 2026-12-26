# Módulo de compras y abastecimiento — DC Racing Store

Especificación acordada para el módulo de compras de DC Racing Store. Usarla como base para diseñar la base de datos, las pantallas y la lógica del módulo. Cubre compras locales e importaciones. La facturación electrónica con el SRI queda para después.

## Reglas generales

- **Método de costo:** promedio ponderado. El último costo de compra se guarda solo como dato de referencia.
- **Visibilidad:** solo el dueño ve costos, precios de compra y liquidaciones.
- **Usuarios:** por ahora solo el dueño registra compras. Dejar preparado un rol de bodega que pueda recibir mercadería (cantidades) sin ver precios ni costos.
- **Errores:** una compra registrada no se edita. Se anula y se vuelve a registrar. Al anular, el sistema devuelve el stock, recalcula el costo promedio y deja la compra marcada como anulada, con fecha, usuario y motivo.
- **IVA:** no forma parte del costo, porque se usa como crédito tributario. Se registra aparte.
- **Crédito con proveedores:** por ahora no se llevan cuentas por pagar. La forma de pago (contado o crédito) se guarda solo como dato. Las cuentas por pagar, abonos y vencimientos vendrán después.

## Compra local

1. **Cabecera:** proveedor, número de factura, fecha y forma de pago.
2. **Detalle:** producto, cantidad, precio unitario y descuento. El IVA se calcula aparte.
3. **Gastos adicionales (opcional):** flete local u otro gasto, que se reparte entre los productos de la compra según su valor y se suma a su costo.

Al guardar: sube el stock y se actualiza el costo promedio ponderado de cada producto.

## Importaciones

### Tipos de importación

- **Courier categoría C:** el tipo que se usa hoy. Envíos pequeños que el courier consolida.
- **Importación a consumo:** carga formal con agente de aduana, DAI y BL o guía aérea. Queda disponible para cuando crezca el volumen.
- La categoría B (4x4) **no** se incluye, porque es para uso personal y no comercial.

### Estructura

- El expediente de importación se asocia al **envío**, no a un proveedor. Un envío puede contener varias compras de uno o varios proveedores o marcas.
- **Moneda:** campo de moneda con tipo de cambio. Por defecto USD con tipo de cambio 1. Hoy solo se compra en Estados Unidos en dólares; a futuro podría haber compras en China (yuanes).

### Flujo

1. **Compras al exterior:** cada compra a un proveedor se registra apenas se hace, con su factura y el valor FOB de cada producto. Queda en estado **en tránsito** y no cuenta como stock disponible.
2. **Se arma la importación:** se crea el expediente, se elige el tipo (courier C o consumo), se registran el número de guía (o BL) y las fechas, y se le asignan las compras que vienen juntas.
3. **Recepción:** se registra la cantidad recibida de cada producto. A bodega entra solo lo que llegó en buen estado.
   - Si algo falta o llega dañado, se abre un **reclamo de garantía** con el proveedor, con estados: pendiente, repuesto, nota de crédito o rechazado.
   - Si el reclamo se rechaza, la pérdida se carga al costo de la importación.
4. **Gastos de la importación**, cada uno con su documento y cada impuesto por separado:
   - **Courier C:** una sola factura del courier (flete, trámites, manejo), que va al costo. El pago de impuestos a la aduana se hace aparte: aranceles y FODINFA van al costo; el IVA va como crédito tributario.
   - **Importación a consumo:** flete y seguro internacional, agente de aduana, bodegaje y transporte interno, que van al costo. De la DAI, los aranceles y el FODINFA van al costo y el IVA va como crédito tributario. El ISD del pago al proveedor está pendiente de definir con el contador. El número de la DAI se guarda porque es el que se reporta en el ATS del SRI.
5. **Liquidación:** los gastos que van al costo se reparten entre los productos **según su valor FOB**. Resultado: costo unitario final de cada producto.
6. **Ingreso a bodega:** sube el stock disponible y se actualiza el costo promedio ponderado. La importación queda en estado liquidada.

Estados de la importación: abierta → en tránsito → recibida → liquidada.

### Funciones adicionales

- **Factor de importación:** costo total ÷ FOB (por ejemplo, 1.35). Se guarda en cada liquidación para tener historial, estimar el costo de futuras compras y comparar el courier contra la importación a consumo para saber desde qué volumen conviene cambiar.
- **Precio sugerido:** al liquidar, el sistema propone un precio de venta con un margen general configurable, calculado **sobre el precio de venta**: precio = costo ÷ (1 − margen). Ejemplo: costo $100 con margen del 30% → $142.86. Es solo una referencia; el dueño pone el precio final.
- **Documentos adjuntos:** PDF de las facturas del exterior, la factura del courier, la guía o BL y el pago de aduana o la DAI, todo dentro del expediente.
- **Seguimiento:** número de guía y fechas de compra, envío y llegada, para medir cuánto tarda cada envío.

### Importar facturas desde Excel

En Compras, **Importar facturas (Excel)** lee un Excel o CSV con una fila por línea de factura (puede traer varias facturas). **Plantilla de facturas** descarga el formato: Proveedor, RUC, Factura, Fecha, Tipo, Forma de pago, Código interno, Descripción, Cantidad, Costo unitario (sin IVA), Descuento %, IVA %. Las columnas se reconocen por nombre (también REF INTERNA, Código, Precio unitario, Subtotal, etc.) y las celdas vacías de la cabecera repiten la fila anterior. El producto se busca por código interno, código de barras, de fábrica, SKU o REF de BRG. Antes de registrar se ve cada factura con sus errores; las válidas se registran con la misma lógica que a mano, los proveedores que no existen se crean, y una factura con errores se puede abrir en el editor para completarla (por ejemplo, para agregar flete).

## Pendiente para después

- Cuentas por pagar a proveedores (crédito, abonos, vencimientos).
- Tratamiento del ISD, a confirmar con el contador.
- Rol de bodega con recepción sin ver precios.
- Integración con el ATS cuando se trabaje la facturación con el SRI.
