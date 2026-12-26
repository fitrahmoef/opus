import type { InStatement, InValue } from '@libsql/client'

type Fields = Record<string, InValue>

// speechLang jadi speech_lang
const toColumns = (fields: Fields) =>
  Object.keys(fields).map((name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`))
const toMarks = (fields: Fields) => Object.keys(fields).map(() => '?').join(', ')

export const insert = (table: string, fields: Fields): InStatement => ({
  sql: `INSERT INTO ${table} (${toColumns(fields).join(', ')}) VALUES (${toMarks(fields)})`,
  args: Object.values(fields),
})

export const update = (table: string, id: string, fields: Fields): InStatement => ({
  sql: `UPDATE ${table} SET ${toColumns(fields).map((column) => `${column} = ?`).join(', ')} WHERE id = ?`,
  args: [...Object.values(fields), id],
})

// Data awal yang sudah dihapus kurator tidak ditanam lagi.
export const insertSeed = (table: string, id: string, fields: Fields): InStatement => ({
  sql: `INSERT OR IGNORE INTO ${table} (id, ${toColumns(fields).join(', ')})
    SELECT ?, ${toMarks(fields)} WHERE NOT EXISTS (SELECT 1 FROM removed_seeds WHERE id = ?)`,
  args: [id, ...Object.values(fields), id],
})
