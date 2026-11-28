import type { Migration } from './types.cjs'

export const migration: Migration = {
  version: 8,
  migrate(database) {
    const columns = database.prepare('PRAGMA table_info(projects)').all() as { name: string }[]
    if (!columns.some((column) => column.name === 'master_speed'))
      database.exec('ALTER TABLE projects ADD COLUMN master_speed REAL NOT NULL DEFAULT 1')
  },
}
