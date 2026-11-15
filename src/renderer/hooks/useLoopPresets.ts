import { useEffect, useRef, useState } from 'react'
import type { LoopSettings, SavedLoopPreset } from '../../shared/project'
import {
  deleteLoopPreset,
  listLoopPresets,
  renameLoopPreset,
  reorderLoopPresets,
  saveLoopPreset,
} from '../lib/desktop'

export function useLoopPresets(projectId: string | null) {
  const [presets, setPresets] = useState<SavedLoopPreset[]>([])
  const currentProjectId = useRef(projectId)
  currentProjectId.current = projectId

  useEffect(() => {
    if (!projectId) {
      setPresets([])
      return
    }
    let cancelled = false
    void listLoopPresets(projectId)
      .then((next) => {
        if (!cancelled) setPresets(next)
      })
      .catch(() => {
        if (!cancelled) setPresets([])
      })
    return () => {
      cancelled = true
    }
  }, [projectId])

  const save = async (name: string, loopSettings: LoopSettings, overwrite: boolean) => {
    if (!projectId) throw new Error('No project is open.')
    const preset = await saveLoopPreset(
      { id: crypto.randomUUID(), projectId, name, loopSettings },
      overwrite,
    )
    if (currentProjectId.current !== projectId) return
    setPresets((current) => {
      const index = current.findIndex((item) => item.name === name)
      if (index < 0) return [...current, preset]
      return current.map((item, i) => (i === index ? preset : item))
    })
  }

  const remove = async (id: string) => {
    if (!projectId) throw new Error('No project is open.')
    await deleteLoopPreset({ projectId, id })
    if (currentProjectId.current !== projectId) return
    setPresets((current) => current.filter((item) => item.id !== id))
  }

  const rename = async (id: string, newName: string, overwrite: boolean) => {
    if (!projectId) throw new Error('No project is open.')
    await renameLoopPreset({ projectId, id, newName, overwrite })
    if (currentProjectId.current !== projectId) return
    setPresets((current) =>
      current
        .filter((item) => item.name !== newName || item.id === id)
        .map((item) => (item.id === id ? { ...item, name: newName } : item)),
    )
  }

  const reorder = async (ids: string[]) => {
    if (!projectId) throw new Error('No project is open.')
    await reorderLoopPresets({ projectId, ids })
    if (currentProjectId.current !== projectId) return
    setPresets((current) =>
      ids.map((id) => current.find((item) => item.id === id)!).filter(Boolean),
    )
  }

  return { presets, save, remove, rename, reorder }
}
