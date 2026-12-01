/**
 * Importa el rezago de captura de la sucursal de ACTOPAN.
 *
 *   node scripts/actopan-bitacora-to-sql.mjs --check
 *   node scripts/actopan-bitacora-to-sql.mjs
 *
 * Hoja: SUCURSAL · PREPARADOR · FECHA · CODIGO PT · TAMAÑO · PH ·
 *       SOLIDOS M1 · TEMP M1 · SOLIDOS M2 · TEMP M2 · APARIENCIA · COLOR · AROMA
 *
 * Particularidades de este archivo, distintas de las importaciones anteriores:
 *
 * - La fecha solo viene en el primer renglón de cada día; los siguientes la
 *   heredan. Se arrastra hacia abajo.
 * - Hay renglones separadores entre días, con guion en todas las columnas.
 * - Son DOS preparadores, no uno, así que cada lote se carga bajo su propia
 *   cuenta y no bajo una sola de captura.
 * - Sí trae apariencia, color y aroma, que las importaciones previas no tenían.
 *   El "√" del Excel significa conforme.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import XLSX from 'xlsx'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const ARCHIVO = join(raiz, 'PLANTILLA_BITACORA_PRODUCCION_CALIDAD (1).xlsx')
const SALIDA = join(raiz, 'insert_actopan_bitacora.sql')

const SUCURSAL = 'ACTOPAN'

const OBS = 'Registro capturado de forma manual a partir de la bitácora física de la sucursal.'

/**
 * Actopan tiene una sola cuenta en la plataforma, así que los 95 lotes se
 * cargan bajo ella: es la única forma de que `user_id` apunte a algo real.
 */
const CUENTA_CAPTURA = 'MANUEL ESCOBAR'

/**
 * Nombre en el Excel -> nombre que queda asentado en `nombre_preparador`.
 *
 * Alberto fabricó 23 de los lotes y no tiene cuenta propia; se conserva su
 * nombre para no atribuírselos a alguien más, igual que se hizo con Oscar en
 * la importación de Atitalaquia. Los demás quedan a nombre del titular de la
 * cuenta.
 */
const NOMBRE_PREPARADOR = {
    'ALBERTO': 'ALBERTO',
    'JUAN': CUENTA_CAPTURA,
}

/**
 * Códigos que la sucursal escribió distinto de como están en el catálogo.
 * Confirmados con Calidad antes de importar.
 */
const CORRECCIONES = {
    'LIMPRIMAVERA': 'LIMPRI',
    'LIMPER': 'LIMPERM',
    'REFARO': 'REFARO-DEL',
}

/**
 * Fechas escritas a mano que Excel no reconoció como fecha.
 * El renglón 78 trae "20/112026": falta la diagonal, y cae entre lotes del
 * 19 y del 21 de noviembre.
 */
const FECHAS_TEXTO = {
    '20/112026': '2026-11-20',
}

// ============================================================
// Catálogo
// ============================================================

function leerObjeto(fuente, nombre) {
    const i = fuente.indexOf(`export const ${nombre}`)
    if (i === -1) throw new Error(`No encontré ${nombre}`)
    const m = /=\s*\{/.exec(fuente.slice(i))
    if (!m) throw new Error(`${nombre} no parece un objeto literal`)
    const a = i + m.index + m[0].length - 1
    let nivel = 0
    for (let j = a; j < fuente.length; j++) {
        if (fuente[j] === '{') nivel++
        else if (fuente[j] === '}') {
            nivel--
            // eslint-disable-next-line no-eval
            if (nivel === 0) return eval(`(${fuente.slice(a, j + 1)})`)
        }
    }
    throw new Error(`Bloque de ${nombre} sin cerrar`)
}

const constantes = readFileSync(join(raiz, 'lib', 'production-constants.ts'), 'utf8')
const CATEGORY_PRODUCTS = leerObjeto(constantes, 'CATEGORY_PRODUCTS')
const SUCURSAL_ACRONYMS = leerObjeto(constantes, 'SUCURSAL_ACRONYMS')
const PARAMETER_APPLICABILITY = leerObjeto(constantes, 'PARAMETER_APPLICABILITY')
const PRODUCT_STANDARDS = leerObjeto(constantes, 'PRODUCT_STANDARDS')
const PH_STANDARDS = leerObjeto(constantes, 'PH_STANDARDS')
const APPEARANCE_STANDARDS = leerObjeto(constantes, 'APPEARANCE_STANDARDS')

const CATEGORIA_DE = {}
for (const [categoria, codigos] of Object.entries(CATEGORY_PRODUCTS)) {
    for (const c of codigos) if (!CATEGORIA_DE[c]) CATEGORIA_DE[c] = categoria
}

// ============================================================
// Evaluación — misma lógica que evaluateRecord() en la Bitácora
// ============================================================

function evaluar(codigo, { m1, m2, ph }) {
    const aplica = PARAMETER_APPLICABILITY[codigo] || { solidos: false, ph: false }
    const tieneSolidos = m1 !== null && m2 !== null
    const tienePh = ph !== null
    const notas = []

    if (!aplica.solidos && !aplica.ph) {
        return { estado: 'CONFORME', notas: 'Producto sin parámetros fisicoquímicos aplicables.' }
    }
    if (!tieneSolidos && !tienePh) {
        return { estado: 'SIN MEDICION', notas: '' }
    }

    let estado = 'CONFORME'

    if (aplica.solidos && tieneSolidos) {
        const std = PRODUCT_STANDARDS[codigo]
        if (std && std.min !== undefined && std.max !== undefined) {
            const avg = (m1 + m2) / 2
            if (avg >= std.min && avg <= std.max) {
                // conforme
            } else if (avg >= std.min * 0.95 && avg <= std.max * 1.05) {
                estado = 'RETENER'
                notas.push(`Sólidos: En tolerancia (${avg.toFixed(2)}%) [Std: ${std.min}-${std.max}]`)
            } else {
                estado = 'NO CONFORME'
                notas.push(`Sólidos: Fuera de rango (${avg.toFixed(2)}%) [Std: ${std.min}-${std.max}]`)
            }
        }
    } else if (aplica.solidos) {
        notas.push('Sólidos: sin medición registrada en la bitácora de la sucursal')
    }

    if (aplica.ph && tienePh) {
        const std = PH_STANDARDS[codigo]
        if (std && (ph < std.min || ph > std.max)) {
            estado = 'NO CONFORME'
            notas.push(`pH: Fuera de rango (${ph}) [Std: ${std.min}-${std.max}]`)
        }
    } else if (aplica.ph) {
        notas.push('pH: sin medición registrada en la bitácora de la sucursal')
    }

    return { estado, notas: notas.join('. ') }
}

// ============================================================
// Lectura
// ============================================================

const num = v => {
    if (v === null || v === undefined) return null
    if (typeof v === 'number') return v
    const s = String(v).trim()
    if (s === '' || s === '-') return null
    const n = Number(s.replace(',', '.'))
    return Number.isFinite(n) ? n : null
}

const texto = v => {
    if (v === null || v === undefined) return null
    const s = String(v).trim()
    return s === '' || s === '-' ? null : s
}

const aFecha = valor => {
    if (typeof valor === 'number') {
        const d = XLSX.SSF.parse_date_code(valor)
        if (!d || d.y < 2000) return null
        return `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`
    }
    const s = texto(valor)
    if (!s) return null
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
    return FECHAS_TEXTO[s] ?? `??${s}`
}

const wb = XLSX.readFile(ARCHIVO)
const filas = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
    header: 1, defval: null, raw: true,
})

const lotes = []
const problemas = []   // detienen la generación
const avisos = []      // solo se informan
let fechaActual = null
let separadoras = 0

for (let i = 1; i < filas.length; i++) {
    const f = filas[i]
    const renglon = i + 1
    if (!f || f.every(c => c === null || c === '')) { separadoras++; continue }

    const fecha = aFecha(f[2])
    if (fecha) fechaActual = fecha

    const codigoCrudo = texto(f[3])
    if (!codigoCrudo) { separadoras++; continue }   // renglón separador entre días

    const codigo = CORRECCIONES[codigoCrudo] ?? codigoCrudo
    const preparador = texto(f[1])
    const tamano = num(f[4])

    if (!fechaActual) problemas.push(`Renglón ${renglon}: sin fecha y ninguna anterior que heredar`)
    else if (fechaActual.startsWith('??')) problemas.push(`Renglón ${renglon}: fecha ilegible "${fechaActual.slice(2)}"`)
    if (!CATEGORIA_DE[codigo]) problemas.push(`Renglón ${renglon}: código "${codigoCrudo}" no está en el catálogo`)
    if (!(preparador in NOMBRE_PREPARADOR)) problemas.push(`Renglón ${renglon}: preparador "${preparador}" desconocido`)
    if (tamano === null || tamano <= 0) problemas.push(`Renglón ${renglon}: tamaño de lote inválido (${f[4]})`)

    const ph = num(f[5])
    const m1 = num(f[6])
    const m2 = num(f[8])
    const apariencia = texto(f[10])
    const esperada = APPEARANCE_STANDARDS[codigo]
    if (apariencia && esperada && apariencia !== esperada) {
        // No detiene la importación: la apariencia se guarda como dato y no
        // entra al veredicto, que se decide por sólidos y pH.
        avisos.push(`Renglón ${renglon}: apariencia "${apariencia}" para ${codigo}, el estándar dice "${esperada}"`)
    }

    const { estado, notas } = evaluar(codigo, { m1, m2, ph })

    lotes.push({
        renglon, fecha: fechaActual, codigo, codigoCrudo,
        preparador: NOMBRE_PREPARADOR[preparador] ?? preparador,
        preparadorExcel: preparador,
        familia: CATEGORIA_DE[codigo], tamano, ph, m1, m2,
        t1: num(f[7]), t2: num(f[9]),
        apariencia,
        color: texto(f[11]) ? 'CONFORME' : null,
        aroma: texto(f[12]) ? 'CONFORME' : null,
        estado, notas,
    })
}

// ============================================================
// Informe
// ============================================================

const conteo = {}
for (const l of lotes) conteo[l.estado] = (conteo[l.estado] || 0) + 1
const fechas = [...new Set(lotes.map(l => l.fecha))].sort()

console.log(`\nArchivo:    ${ARCHIVO}`)
console.log(`Sucursal:   ${SUCURSAL} (${SUCURSAL_ACRONYMS[SUCURSAL]})`)
console.log(`Lotes:      ${lotes.length}  (renglones separadores omitidos: ${separadoras})`)
console.log(`Período:    ${fechas[0]} … ${fechas[fechas.length - 1]}  (${fechas.length} días)`)
console.log(`Volumen:    ${lotes.reduce((s, l) => s + (l.tamano || 0), 0).toLocaleString()}`)
console.log(`Veredictos: ${Object.entries(conteo).map(([k, v]) => `${k} ${v}`).join(' · ')}`)

const porPreparador = {}
for (const l of lotes) porPreparador[l.preparador] = (porPreparador[l.preparador] || 0) + 1
console.log(`Preparador: ${Object.entries(porPreparador).map(([k, v]) => `${k} ${v}`).join(' · ')}`)

const corregidos = lotes.filter(l => l.codigo !== l.codigoCrudo)
if (corregidos.length) {
    console.log(`\nCódigos corregidos:`)
    const vistos = new Set()
    for (const l of corregidos) {
        const k = `${l.codigoCrudo} -> ${l.codigo}`
        if (!vistos.has(k)) { vistos.add(k); console.log(`  ${k}`) }
    }
}

if (avisos.length) {
    console.log(`\n${avisos.length} aviso(s) — no detienen la importación:`)
    for (const a of avisos) console.log(`  · ${a}`)
}

if (problemas.length) {
    console.log(`\n${problemas.length} punto(s) por resolver:`)
    for (const p of problemas) console.log(`  · ${p}`)
}

if (process.argv.includes('--check')) {
    console.log('\n(--check: no se escribió SQL)')
    process.exit(problemas.length ? 1 : 0)
}

if (problemas.length) {
    console.error('\nNo se genera el SQL con puntos sin resolver. Corrígelos y vuelve a correr.')
    process.exit(1)
}

// ============================================================
// SQL
// ============================================================

const esc = s => String(s).replace(/'/g, "''")
const sqlVal = v => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${esc(v)}'`)

const valores = lotes.map(l => `    (DATE '${l.fecha}', ${sqlVal(l.codigo)}, ${sqlVal(l.familia)}, ${l.tamano}, ` +
    `${sqlVal(l.ph)}, ${sqlVal(l.m1)}, ${sqlVal(l.m2)}, ${sqlVal(l.t1)}, ${sqlVal(l.t2)}, ` +
    `${sqlVal(l.apariencia)}, ${sqlVal(l.color)}, ${sqlVal(l.aroma)}, ` +
    `${sqlVal(l.estado)}, ${sqlVal(l.notas)}, ${sqlVal(l.preparador)})`).join(',\n')

const porNombre = {}
for (const l of lotes) porNombre[l.preparador] = (porNombre[l.preparador] || 0) + 1

const sql = `-- Rezago de captura · ${SUCURSAL}
-- ${lotes.length} lotes · ${fechas[0]} a ${fechas[fechas.length - 1]}
--
-- Generado por scripts/actopan-bitacora-to-sql.mjs — no editar a mano.
--
-- Veredictos: ${Object.entries(conteo).map(([k, v]) => `${k} ${v}`).join(' · ')}
--
-- Los lotes con mediciones quedan con su estado real; los que no traen ninguna,
-- en SIN MEDICION, para que sumen volumen pero no entren al cálculo de FTQ.
--
-- Actopan tiene una sola cuenta, así que los ${lotes.length} lotes se cargan bajo
-- ${esc(CUENTA_CAPTURA)}. El nombre que queda asentado en cada registro:
${Object.entries(porNombre).map(([n, c]) => `--   ${n}: ${c} lotes`).join('\n')}

BEGIN;

-- Si la cuenta no existe con ese nombre exacto, el INSERT no insertaría nada y
-- la transacción cerraría en silencio. Mejor que truene aquí.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM profiles
        WHERE full_name = '${esc(CUENTA_CAPTURA)}' AND sucursal = '${esc(SUCURSAL)}'
    ) THEN
        RAISE EXCEPTION 'No existe la cuenta % en %', '${esc(CUENTA_CAPTURA)}', '${esc(SUCURSAL)}';
    END IF;
END $$;

WITH datos(fecha, codigo, familia, tamano, ph, m1, m2, t1, t2,
           apariencia, color, aroma, estado, notas, preparador) AS (
  VALUES
${valores}
),
cuenta AS (
  SELECT id
  FROM profiles
  WHERE full_name = '${esc(CUENTA_CAPTURA)}' AND sucursal = '${esc(SUCURSAL)}'
  LIMIT 1
),
numerados AS (
  SELECT
    d.*,
    ROW_NUMBER() OVER (PARTITION BY d.fecha, d.codigo ORDER BY d.tamano) AS seq,
    COALESCE((
      SELECT COUNT(*) FROM bitacora_produccion_calidad b
      WHERE b.sucursal = '${esc(SUCURSAL)}'
        AND b.codigo_producto = d.codigo
        AND b.fecha_fabricacion = d.fecha
    ), 0) AS previos
  FROM datos d
)
INSERT INTO bitacora_produccion_calidad
  (sucursal, nombre_preparador, fecha_fabricacion, codigo_producto,
   lote_producto, familia_producto, tamano_lote,
   ph, solidos_medicion_1, solidos_medicion_2, temp_med1, temp_med2,
   apariencia, color, aroma,
   user_id, estado_calidad, observaciones, observaciones_calidad)
SELECT
  '${esc(SUCURSAL)}',
  n.preparador,
  n.fecha,
  n.codigo,
  to_char(n.fecha, 'YYMMDD') || '-${SUCURSAL_ACRONYMS[SUCURSAL]}-' || n.codigo || n.tamano::int
    || '-' || lpad((n.previos + n.seq)::text, 2, '0'),
  n.familia,
  n.tamano,
  n.ph,
  n.m1,
  n.m2,
  n.t1,
  n.t2,
  n.apariencia,
  n.color,
  n.aroma,
  c.id,
  n.estado,
  '${esc(OBS)}',
  NULLIF(n.notas, '')
FROM numerados n
CROSS JOIN cuenta c;

COMMIT;

-- La transacción protege contra una falla a medias: o entran los ${lotes.length}
-- lotes o no entra ninguno. Las comprobaciones van DESPUÉS, en consultas aparte:
-- el editor de Supabase corre el script completo de un tirón.
`

writeFileSync(SALIDA, sql, 'utf8')
console.log(`\nSQL escrito en ${SALIDA}`)
