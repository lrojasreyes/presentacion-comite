// Estructura del Formato de Levantamiento (mismas casillas que el Excel "Nuevo Formato")
// cell = casilla en el Excel; label = texto que está junto a la casilla (sirve para buscarla si se movió)
window.LEV_GROUPS = [
  { key: 'inmueble', title: 'Inmueble', col: 'B', opts: [
    { k: 'Terreno', cell: 'W11' }, { k: 'Propio', cell: 'AB11' },
    { k: 'Local', cell: 'W13' }, { k: 'Rentado', cell: 'AB13' } ] },
  { key: 'restricciones', title: 'Restricciones', col: 'C', opts: [
    { k: 'INAH', cell: 'AG11' }, { k: 'Imagen Urbana', cell: 'AG13' }, { k: 'Otro', cell: 'AG15' } ] },
  { key: 'estacionamiento', title: 'Estacionamiento', col: 'D', opts: [
    { k: 'Si', cell: 'AQ11' }, { k: 'No (a pie de Banqueta)', cell: 'AQ13' } ] },
  { key: 'concepto', title: 'Concepto', col: 'A1', opts: [
    { k: 'Carnemart', cell: 'D19' }, { k: 'Casa Hernandez', cell: 'D21' }, { k: 'Pastora', cell: 'D23' },
    { k: 'Valley', cell: 'D25' }, { k: 'Meat Market', cell: 'D27' } ] },
  { key: 'zona', title: 'Zona', col: 'A2', opts: [
    { k: 'Residencial', cell: 'L19' }, { k: 'Avenida Rápida', cell: 'L21' }, { k: 'Mercado', cell: 'L23' },
    { k: 'Central de Abastos', cell: 'L25' }, { k: 'Centro', cell: 'L27' }, { k: 'Centro Histórico', cell: 'L29' },
    { k: 'Pueblo Mágico', cell: 'L31' }, { k: 'Otros', cell: 'L33' } ] },
  { key: 'ubicacion', title: 'Ubicación', col: 'B', opts: [
    { k: 'Esquina', cell: 'W19' }, { k: 'A Mediación Cuadra', cell: 'W21' }, { k: 'Plaza', cell: 'W23' },
    { k: 'Mercado / Central Abast', cell: 'W25' } ] },
  { key: 'flujo', title: 'Flujo', col: 'B', opts: [
    { k: 'Peatonal', cell: 'W29' }, { k: 'Vehicular', cell: 'W31' } ] },
  { key: 'anclas', title: 'Anclas', col: 'C', opts: [
    { k: 'Iglesia', cell: 'AG19' }, { k: 'Escuela', cell: 'AG21' }, { k: 'Oficina', cell: 'AG23' },
    { k: 'Parada Camión', cell: 'AG25' }, { k: 'Área Comercial', cell: 'AG27' }, { k: 'Otro', cell: 'AG29' } ] },
  { key: 'subestacion', title: 'Subestación & Nicho de Medición', col: 'D', opts: [
    { k: 'Exterior (la subestación está fuera del lote)', cell: 'AQ19' },
    { k: 'Interior (dentro del lote)', cell: 'AQ21' } ] },
  { key: 'paleta', title: 'Paleta', col: 'D', opts: [
    { k: 'Si', cell: 'AQ25' }, { k: 'No (Tipo Bandera)', cell: 'AQ27' } ] },
  { key: 'surtido', title: 'Surtido', col: 'D', opts: [
    { k: 'Por andén', cell: 'AQ41' }, { k: 'Por piso de ventas', cell: 'AQ43' } ] },
  { key: 'descarga', title: 'Descarga', col: 'D', opts: [
    { k: 'Tráiler', cell: 'AQ47' }, { k: 'Rabón', cell: 'AQ49' }, { k: 'Otro', cell: 'AQ51' },
    { k: 'Observaciones (Horario Esp)', cell: 'AQ53' } ] },
];
// Generales: Sí / No
window.LEV_GENERALES = [
  { k: 'Poste Telmex', row: 31 }, { k: 'Cerco Eléctrico', row: 33 },
  { k: 'Cisterna', row: 35 }, { k: 'Árboles en Fachada', row: 37 } ];

window.LEV_OPERACIONES = [
  { key: 'opCM', title: 'Consideraciones CM', opts: ['Show Case', 'Barra', 'Mueble de Verdura', 'Otro(s)'] },
  { key: 'opLP', title: 'Consideraciones Pastora', opts: ['Entrada Abierta/cortina/ABANICOS', 'Cerrada con Pared/ Minisplit',
    'Cerrada con vidrio/ MINISPLIT', 'Con módulo de cobro', 'Con módulo de check out', 'Lleva vitroleros'] },
  { key: 'opMer', title: 'Mercado', opts: ['Orientada a Mayoreo', 'Orientada a Menudeo', 'Mixta'] },
];

window.ESTRATEGIAS = [
  { k: 'crecer', t: 'CRECER', d: 'Abrir tiendas donde no hay o son pocas', d2: 'Nuevos Mercados' },
  { k: 'desfogar', t: 'DESFOGAR', d: 'Abrir tienda donde una sucursal excede 100 ton de venta actual' },
  { k: 'atacar', t: 'ATACAR', d: 'Atacar al líder de la plaza' },
  { k: 'defender', t: 'DEFENDER', d: 'Defender donde ya somos líderes' },
];

window.MAPA_TIPOS = [
  'Macro localización', 'Condiciones y Características Entorno', 'Mapeo Niveles Socioeconómicos',
  'Mapeo carnicería, cremería, pescadería', 'Mapeo Cremerías y Carnicerías', 'Mapeo Tiendas de Conveniencia',
  'Mapeo Supermercados', 'Mapeo Restaurantes', 'Mapeo Negocios de Alimentos',
];

window.VIAB_TIPOS = [
  'Panorama Expansión', 'Expediente final de sitio', 'Curva de maduración', 'Estado de resultados',
  'Desglose de gastos', 'Validación física', 'Giros del entorno',
];

window.LOGOS = [
  { k: 'carnemart', t: 'Carnemart', f: 'assets/logo_carnemart.png' },
  { k: 'lapastora', t: 'La Pastora', f: 'assets/logo_lapastora.png' },
  { k: 'valley', t: 'Valley', f: 'assets/logo_valley.png' },
  { k: 'meatmarket', t: 'Meat Market', f: 'assets/logo_meatmarket.png' },
  { k: 'casahernandez', t: 'Casa Hernández', f: 'assets/logo_casahernandez.png' },
  { k: 'bif', t: 'BIF', f: 'assets/logo_bif.png' },
  { k: 'bafar', t: 'BAFAR', f: 'assets/logo_bafar.png' },
];

// Plantillas de la sección de construcción según el tipo de inmueble
window.CONS_TEMPLATES = {
  Terreno: [
    { key: 'ubic', sec: '1. TERRENO.', lab: 'UBICACIÓN.', n: 2 },
    { key: 'fach', sec: '1. TERRENO Y CONSTRUCCIÓN.', lab: 'VISTA FACHADA.', n: 1 },
    { key: 'ext', sec: '1. TERRENO Y CONSTRUCCIÓN.', lab: 'VISTA EXTERIOR.', n: 2 },
    { key: 'int', sec: '1. TERRENO Y CONSTRUCCIÓN.', lab: 'VISTA INTERIOR.', n: 2 },
    { key: 'lev', sec: '2. LEVANTAMIENTO - ESTADO ACTUAL.', lab: '', n: 1 },
    { key: 'lay', sec: '3. PROPUESTA LAYOUT.', lab: '', n: 2 },
    { key: 'desc', sec: '4. DESCARGA.', lab: 'RADIOS DE GIRO PARA DESCARGA.', n: 1 },
    { key: 'serv', sec: '5. SERVICIOS BÁSICOS.', lab: '', n: 4 },
  ],
  Local: [
    { key: 'ubic', sec: '1. LOCAL.', lab: 'UBICACIÓN.', n: 2 },
    { key: 'fach', sec: '1. LOCAL.', lab: 'VISTA FACHADA.', n: 1 },
    { key: 'ext', sec: '1. LOCAL.', lab: 'VISTA EXTERIOR.', n: 2 },
    { key: 'int', sec: '1. LOCAL.', lab: 'VISTA INTERIOR.', n: 2 },
    { key: 'lev', sec: '2. LEVANTAMIENTO - ESTADO ACTUAL.', lab: '', n: 1 },
    { key: 'lay', sec: '3. PROPUESTA LAYOUT.', lab: '', n: 2 },
    { key: 'desc', sec: '4. DESCARGA.', lab: 'MANIOBRAS DE DESCARGA.', n: 1 },
    { key: 'serv', sec: '5. SERVICIOS BÁSICOS.', lab: '', n: 4 },
  ],
};
window.CONS_TABLA_TITULO = { Terreno: '6. Proyección; Extras preliminares.', Local: '6. Proyección; Adecuaciones preliminares.' };
