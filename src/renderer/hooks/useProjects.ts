import { useEffect, useRef, useState } from 'react'
import { desktopApi } from '../lib/desktop'
import type { ProjectRecord, ProjectSummary } from '../../shared/project'

type UseProjectsOptions = {
  onInitialProject: (projectId: string) => Promise<void>
}

function summaryOf(project: ProjectRecord): ProjectSummary {
  return {
    projectId: project.projectId,
    title: project.title,
    duration: project.duration,
    isSample: project.isSample,
    updatedAt: project.updatedAt,
  }
}

export function useProjects({ onInitialProject }: UseProjectsOptions) {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [loading, setLoading] = useState(true)
  const initialProjectRef = useRef(onInitialProject)
  initialProjectRef.current = onInitialProject

  const refresh = async () => {
    const next = await desktopApi().listProjects()
    setProjects(next)
    return next
  }
  useEffect(() => {
    let cancelled = false
    void refresh()
      .then(async (next) => {
        if (cancelled) return
        if (next[0]) await initialProjectRef.current(next[0].projectId)
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])
  const persist = (project: ProjectRecord) => {
    setProjects((items) => [
      summaryOf(project),
      ...items.filter((item) => item.projectId !== project.projectId),
    ])
    void desktopApi()
      .saveProject(project)
      .catch(() => undefined)
  }
  const addSamples = async () => {
    const added = await desktopApi().addSampleProjects()
    const next = await refresh()
    return { added, projects: next }
  }
  const remove = async (projectId: string) => {
    await desktopApi().deleteProject(projectId)
    return refresh()
  }
  return { addSamples, loading, persist, projects, refresh, remove }
}
