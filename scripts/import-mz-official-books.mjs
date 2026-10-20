// Importa para a Biblioteca (categoria "Livros do Ensino Geral") os livros e
// materiais oficiais do Sistema Nacional de Educação de Moçambique publicados
// pelo MINEDH/MEC, INDE e IEDA em https://ieda.gov.mz (distribuição gratuita).
//
// Os ficheiros NÃO são copiados: file_url aponta para o servidor oficial.
// Idempotente — salta itens cujo file_url já exista em library_items.
//
// Uso: node scripts/import-mz-official-books.mjs [--dry-run]
// Lê SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY de .dev.vars.
import fs from 'node:fs'

const DRY = process.argv.includes('--dry-run')
const env = Object.fromEntries(
  fs.readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8')
    .split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l))
    .map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^"|"$/g, '')])
)
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: KEY } = env
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }
const BASE = 'https://ieda.gov.mz/site/wp-content/uploads/'
const ADMIN_ID = 'c4293db6-9ffb-4cac-80be-d885ba83650c'

// ── Catálogo curado (só a edição mais recente de cada livro) ─────────────
// [ficheiro, classe curricular, título, disciplina, tipo]
const AL = 'Livro do Aluno', MP = 'Manual do Professor', CA = 'Caderno de Actividades',
      CAA = 'Caderno de Apoio à Aprendizagem', FC = 'Ficha Completa', MOD = 'Módulo'
const C = [
  // 1ª–6ª Classe — Livros do aluno (edição revista 2025)
  ['2025/01/01-Lingua-Portuguesa-1a_assinado.pdf', 'mz-1c', 'Língua Portuguesa 1ª Classe', 'Português', AL],
  ['2025/12/01%20Lingua%20Portuguesa%205a_assinado.pdf', 'mz-5c', 'Língua Portuguesa 5ª Classe', 'Português', AL],
  ['2025/12/01%20Lingua%20Portuguesa%206a_assinado.pdf', 'mz-6c', 'Língua Portuguesa 6ª Classe', 'Português', AL],
  ['2025/12/02%20Matematica%201a_assinado.pdf', 'mz-1c', 'O Mundo da Matemática 1ª Classe', 'Matemática', AL],
  ['2025/12/03%20Ciencias%20Sociais%205a_assinado.pdf', 'mz-5c', 'Ciências Sociais 5ª Classe', 'Ciências Sociais', AL],
  ['2025/01/01-Lingua-Portuguesa-2a_assinado.pdf', 'mz-2c', 'Língua Portuguesa 2ª Classe', 'Português', AL],
  ['2025/01/02-Matematica-2a_assinado.pdf', 'mz-2c', 'Matemática 2ª Classe', 'Matemática', AL],
  ['2025/01/02-Matematica-4a_assinado.pdf', 'mz-4c', 'Matemática 4ª Classe', 'Matemática', AL],
  ['2025/01/03-Portugues-4a_assinado.pdf', 'mz-4c', 'Língua Portuguesa 4ª Classe', 'Português', AL],
  ['2025/01/04-Ciencias-Sociais-4a_assinado.pdf', 'mz-4c', 'Ciências Sociais 4ª Classe', 'Ciências Sociais', AL],
  ['2020/10/01-Lingua-Portuguesa-3a_assinado.pdf', 'mz-3c', 'Língua Portuguesa 3ª Classe', 'Português', AL],
  ['2020/10/02-Matematica-3a_assinado.pdf', 'mz-3c', 'Matemática 3ª Classe', 'Matemática', AL],
  ['2020/10/01-Ciencias-Naturais-4a_assinado.pdf', 'mz-4c', 'Ciências Naturais 4ª Classe', 'Ciências Naturais', AL],
  ['2020/10/02-Matematica-5a_assinado.pdf', 'mz-5c', 'Matemática 5ª Classe', 'Matemática', AL],
  ['2020/10/04-Educacao-Visual-e-Oficios-5a_assinado.pdf', 'mz-5c', 'Educação Visual e Ofícios 5ª Classe', 'Educação Visual', AL],
  ['2020/10/05-Ciencias-Naturais-5a_assinado.pdf', 'mz-5c', 'Ciências Naturais 5ª Classe', 'Ciências Naturais', AL],
  ['2020/10/02-Matematica-6a_assinado.pdf', 'mz-6c', 'Matemática 6ª Classe', 'Matemática', AL],
  ['2020/10/03-Visual-e-Officio-6a_assinado.pdf', 'mz-6c', 'Educação Visual e Ofícios 6ª Classe', 'Educação Visual', AL],
  ['2020/10/04-Ciencias-Sociais-6a_assinado.pdf', 'mz-6c', 'Ciências Sociais 6ª Classe', 'Ciências Sociais', AL],
  ['2020/10/05-Ciencias-Naturais-6a_assinado.pdf', 'mz-6c', 'Ciências Naturais 6ª Classe', 'Ciências Naturais', AL],
  // Manuais do professor
  ['2020/10/1aClasseManual.pdf', 'mz-1c', 'Manual do Professor 1ª Classe (Português, Matemática, Ed. Física)', null, MP],
  ['2020/10/2a-classe-Lingua-Portuguesa-Manual-Texto-1.pdf', 'mz-2c', 'Manual do Professor 2ª Classe (Português, Matemática, Ed. Física)', null, MP],
  ['2020/10/3aClasseManual.pdf', 'mz-3c', 'Manual do Professor 3ª Classe', null, MP],
  ['2020/10/4aClasseMatManual.pdf', 'mz-4c', 'Manual do Professor de Matemática 4ª Classe', 'Matemática', MP],
  ['2020/10/4aClasseCNManual.pdf', 'mz-4c', 'Manual do Professor de Ciências Naturais 4ª Classe', 'Ciências Naturais', MP],
  ['2020/10/5aClasseManual.pdf', 'mz-5c', 'Manual do Professor 5ª Classe', null, MP],
  ['2020/10/6aClasseManual.pdf', 'mz-6c', 'Manual do Professor 6ª Classe', null, MP],
  // Cadernos de actividades
  ['2020/10/Caderno-de-Port-1a-Classe.pdf', 'mz-1c', 'Caderno de Actividades de Português 1ª Classe', 'Português', CA],
  ['2020/10/Caderno-de-Mat-1a-Classe.pdf', 'mz-1c', 'Caderno de Actividades de Matemática 1ª Classe', 'Matemática', CA],
  ['2020/10/Caderno-de-Port-e-Mat-2a-Classe.pdf', 'mz-2c', 'Caderno de Actividades de Português e Matemática 2ª Classe', null, CA],
  ['2023/01/Caderno-de-Portugues-3-Classe.pdf', 'mz-3c', 'Caderno de Actividades de Português 3ª Classe', 'Português', CA],
  // 7ª Classe — Fichas completas
  ['2020/10/FICHA-COMPLETA-DE-PORTUGUES-7a-Classe.pdf', 'mz-7c', 'Ficha Completa de Português 7ª Classe', 'Português', FC],
  ['2020/10/FICHA-COMPLETA-MATEMATICA-7a-Classe.pdf', 'mz-7c', 'Ficha Completa de Matemática 7ª Classe', 'Matemática', FC],
  ['2020/10/FICHA-Completa-de-HISTORIA-7a-Classe.pdf', 'mz-7c', 'Ficha Completa de História 7ª Classe', 'História', FC],
  ['2020/10/Ficha-Completa-Geografia-7a-classe.pdf', 'mz-7c', 'Ficha Completa de Geografia 7ª Classe', 'Geografia', FC],
  ['2020/10/Ficha-Completa-de-BIOLOGIA-7aClasse.pdf', 'mz-7c', 'Ficha Completa de Biologia 7ª Classe', 'Biologia', FC],
  ['2020/10/Ficha-Completa-de-Educacao-Visual-7a-Classe.pdf', 'mz-7c', 'Ficha Completa de Educação Visual 7ª Classe', 'Educação Visual', FC],
  ['2020/10/Ficha-Completa-de-Ingles-7a-Classe.pdf', 'mz-7c', 'Ficha Completa de Inglês 7ª Classe', 'Inglês', FC],
  // 8ª Classe — Cadernos de Apoio à Aprendizagem (INDE)
  ['2020/10/Caderno-de-L.-Portuguesa-8a-CLASSE-18.08.2025_VF_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Português 8ª Classe', 'Português', CAA],
  ['2020/10/Caderno-de-Matematica-8a-CLASSE-18.08.2025_VF_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Matemática 8ª Classe', 'Matemática', CAA],
  ['2020/10/Caderno-de-Biologia-8a-CLASSE-18.08.2025_VF1_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Biologia 8ª Classe', 'Biologia', CAA],
  ['2020/10/Caderno-de-Fisica-8a-CLASSE-25.08.2025_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Física 8ª Classe', 'Física', CAA],
  ['2020/10/Caderno-de-Quimica-8a-CLASSE-18.08._2025_VF_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Química 8ª Classe', 'Química', CAA],
  ['2020/10/Caderno-de-Geografia-8a-CLASSE-18.08.2025_VF1_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Geografia 8ª Classe', 'Geografia', CAA],
  ['2020/10/CADERNO_HISTORIA_8CLASSE_ENVIADO_DAQUI_18_02_2026_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — História 8ª Classe', 'História', CAA],
  ['2020/10/Caderno_L.-Inglesa_8a-classe.30.12.2025_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Inglês 8ª Classe', 'Inglês', CAA],
  ['2020/10/Caderno-de-L.-Francesa-8a-CLASSE-18.08.2025_VF_assinado.pdf', 'mz-8c', 'Caderno de Apoio à Aprendizagem — Francês 8ª Classe', 'Francês', CAA],
  ['2022/06/Modulo-1-M.pdf', 'mz-8c', 'Matemática 8ª Classe — Módulo 1: Números Racionais (Ensino à Distância)', 'Matemática', MOD],
  // 9ª, 10ª e 12ª Classe
  ['2022/06/Mod-1-Mat.pdf', 'mz-9c', 'Matemática 9ª Classe — Módulo 1 (Ensino à Distância)', 'Matemática', MOD],
  ['2022/06/MODULO_FRANCES.pdf', 'mz-9c', 'Francês 9ª Classe — Módulo (Ensino à Distância)', 'Francês', MOD],
  ['2022/06/10Matematica.pdf', 'mz-10c', 'Material de Estudo de Matemática 10ª Classe', 'Matemática', 'Material de Estudo'],
  ['2022/06/Manual-De-Frances-12-Classe.pdf', 'mz-12c', 'Manual de Francês 12ª Classe', 'Francês', 'Manual'],
]

// PESD 1º Ciclo (8ª–10ª, ensino à distância, edição IEDA 2023) — agrupado no nível mz-es1
const PESD1 = { Biologia: 4, 'Educacao-Visual': 2, Fisica: 5, Geografia: 3, Historia: 3, Ingles: 3, Matematica: 5, Portugues: 3, Quimica: 4 }
const NICE = { Biologia: 'Biologia', 'Educacao-Visual': 'Educação Visual', Fisica: 'Física', Geografia: 'Geografia', Historia: 'História',
  Ingles: 'Inglês', Matematica: 'Matemática', Portugues: 'Português', Quimica: 'Química', Filosofia: 'Filosofia',
  DGD: 'Desenho e Geometria Descritiva', Emprend: 'Empreendedorismo' }
for (const [s, n] of Object.entries(PESD1)) for (let i = 1; i <= n; i++)
  C.push([`2020/10/Modulo-${i}-de-${s}.pdf`, 'mz-es1', `${NICE[s]} — Módulo ${i} (PESD 1º Ciclo)`, NICE[s], MOD])
C.push(
  ['2020/10/Modulo-de-Agro-pecuaria.pdf', 'mz-es1', 'Agro-Pecuária — Módulo (PESD 1º Ciclo)', 'Agro-Pecuária', MOD],
  ['2020/10/Modulo-de-Empreendedorismo.pdf', 'mz-es1', 'Empreendedorismo — Módulo (PESD 1º Ciclo)', 'Empreendedorismo', MOD],
  ['2020/10/Modulo-de-Frances.pdf', 'mz-es1', 'Francês — Módulo (PESD 1º Ciclo)', 'Francês', MOD],
  ['2020/10/Modulo-de-TIC.pdf', 'mz-es1', 'TIC — Módulo (PESD 1º Ciclo)', 'TIC', MOD],
)

// PESD 2º Ciclo (11ª–12ª) — agrupado no nível mz-es2
const PESD2 = { Biologia: 7, DGD: 12, Emprend: 4, Filosofia: 8, Fisica: 6, Geografia: 9, Historia: 8, Ingles: 5, Matematica: 6, Portugues: 5, Quimica: 6 }
for (const [s, n] of Object.entries(PESD2)) for (let i = 1; i <= n; i++)
  C.push([`2022/06/${s}${i}-2o-Ciclo.pdf`, 'mz-es2', `${NICE[s]} — Módulo ${i} (PESD 2º Ciclo)`, NICE[s], MOD])
C.push(
  ['2022/06/Matematica-Modulo-7.pdf', 'mz-es2', 'Matemática — Módulo 7: Limites e Continuidade (PESD 2º Ciclo)', 'Matemática', MOD],
  ['2022/06/Matematica-Modulo-8.pdf', 'mz-es2', 'Matemática — Módulo 8 (PESD 2º Ciclo)', 'Matemática', MOD],
  ['2022/06/Modulo-9.pdf', 'mz-es2', 'Matemática — Módulo 9: Cálculo Diferencial e Probabilidades (PESD 2º Ciclo)', 'Matemática', MOD],
)
for (let i = 1; i <= 6; i++)
  C.push([`2022/06/Modulo-${i}-Frances-Final.pdf`, 'mz-es2', `Francês — Módulo ${i} (PESD 2º Ciclo)`, 'Francês', MOD])

// ── Helpers ───────────────────────────────────────────────────────────────
async function rest(path, opts = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
  return r.status === 204 || r.status === 201 ? null : r.json()
}
async function headSize(url) {
  const r = await fetch(url, { method: 'HEAD' })
  if (!r.ok) return null
  return Math.round(Number(r.headers.get('content-length') || 0) / 1024) || null
}

const subjects = await rest('subjects?select=id,name')
const grades   = await rest('grades?select=id,name')
const subjectId = n => subjects.find(s => s.name === n)?.id || null
const gradeId = cg => { const m = /^mz-(\d+)c$/.exec(cg); return m ? grades.find(g => g.name === `${m[1]}ª Classe`)?.id || null : null }

const existing = new Set((await rest('library_items?select=file_url')).map(r => r.file_url))

const rows = [], missing = []
for (const [file, cg, title, subj, kind] of C) {
  const url = BASE + file
  if (existing.has(url)) continue
  const size = await headSize(url)
  if (size === null) { missing.push(file); continue }
  const issuer = kind === MOD || kind === 'Material de Estudo' ? 'MINEDH / IEDA' : kind === CAA ? 'MINEDH / INDE' : 'MINEDH / MEC'
  rows.push({
    title,
    description: `${kind}${subj ? ' de ' + subj : ''} — material oficial do Sistema Nacional de Educação de Moçambique. Distribuição gratuita (fonte: ieda.gov.mz).`,
    author: issuer,
    category: 'ensino_geral',
    curriculum_grade_id: cg,
    subject_id: subjectId(subj),
    grade_id: gradeId(cg),
    file_url: url,
    file_size_kb: size,
    status: 'published',
    created_by: ADMIN_ID,
    approved_by: ADMIN_ID,
    approved_at: new Date().toISOString(),
  })
}

console.log(`Catálogo: ${C.length} | novos: ${rows.length} | já existentes: ${C.length - rows.length - missing.length} | indisponíveis: ${missing.length}`)
missing.forEach(f => console.log('  em falta:', f))
const byGrade = rows.reduce((a, r) => (a[r.curriculum_grade_id] = (a[r.curriculum_grade_id] || 0) + 1, a), {})
console.log(byGrade)

if (!DRY && rows.length) {
  for (let i = 0; i < rows.length; i += 50)
    await rest('library_items', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(rows.slice(i, i + 50)) })
  console.log(`Inseridos ${rows.length} itens.`)
}
