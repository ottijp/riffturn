import { randomUUID } from 'node:crypto'
import type Database from 'better-sqlite3'
import type { Migration } from './types.cjs'

export const migration: Migration = { version: 7, migrate: migrateToVersion7 }

export function migrateToVersion7(database: Database.Database): void {
  database.exec(`
    ALTER TABLE loop_presets RENAME TO loop_presets_before_ids;
    CREATE TABLE loop_presets (
      id TEXT PRIMARY KEY NOT NULL,
      project_id TEXT NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
      name TEXT NOT NULL CHECK (length(trim(name)) > 0),
      mode TEXT NOT NULL CHECK (mode IN ('none', 'time', 'segment')),
      time_start_seconds REAL,
      time_end_seconds REAL,
      start_segment_id TEXT,
      end_segment_id TEXT,
      position INTEGER NOT NULL DEFAULT 0,
      UNIQUE (project_id, name),
      CHECK (
        (mode = 'none' AND time_start_seconds IS NULL AND time_end_seconds IS NULL
          AND start_segment_id IS NULL AND end_segment_id IS NULL)
        OR (mode = 'time' AND time_start_seconds IS NOT NULL AND time_end_seconds IS NOT NULL
          AND time_start_seconds <= time_end_seconds
          AND start_segment_id IS NULL AND end_segment_id IS NULL)
        OR (mode = 'segment' AND time_start_seconds IS NULL AND time_end_seconds IS NULL
          AND start_segment_id IS NOT NULL AND end_segment_id IS NOT NULL)
      )
    );
  `)
  const rows = database
    .prepare(
      `
    SELECT *, ROW_NUMBER() OVER (
      PARTITION BY project_id ORDER BY name COLLATE NOCASE, name
    ) - 1 AS position FROM loop_presets_before_ids
  `,
    )
    .all() as Array<{
    project_id: string
    name: string
    mode: string
    time_start_seconds: number | null
    time_end_seconds: number | null
    start_segment_id: string | null
    end_segment_id: string | null
    position: number
  }>
  const insert = database.prepare(`
    INSERT INTO loop_presets (id, project_id, name, mode, time_start_seconds, time_end_seconds,
      start_segment_id, end_segment_id, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const row of rows) {
    insert.run(
      randomUUID(),
      row.project_id,
      row.name,
      row.mode,
      row.time_start_seconds,
      row.time_end_seconds,
      row.start_segment_id,
      row.end_segment_id,
      row.position,
    )
  }
  database.exec('DROP TABLE loop_presets_before_ids')
}
