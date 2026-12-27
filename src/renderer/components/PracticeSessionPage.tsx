import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import type { ProjectRecord, ProjectSummary, StoredSegment } from '../../shared/project'
import { desktopApi } from '../lib/desktop'
import { readAudioFile } from '../lib/audio-file'
import { useAudioTransport } from '../hooks/useAudioTransport'
import { useAudioOutput } from '../hooks/useAudioOutput'
import { useLoopPresets } from '../hooks/useLoopPresets'
import { usePracticeSettings } from '../hooks/usePracticeSettings'
import { useProjects } from '../hooks/useProjects'
import { useSegmentEditor } from '../hooks/useSegmentEditor'
import { usePracticeShortcuts } from '../hooks/usePracticeShortcuts'
import { useWaveform } from '../hooks/useWaveform'
import styles from '../App.module.css'
import { AppHeader } from './AppHeader'
import { Button } from './Button'
import { Dialog, DialogActions, DialogActionsButton } from './Dialog'
import { AudioReloadPrompt } from './AudioReloadPrompt'
import { ProjectDrawer } from './ProjectDrawer'
import { ProjectInfoDialog } from './ProjectInfoDialog'
import { TimelineWorkspace } from './TimelineWorkspace'

const segmentRestartThresholdSeconds = 3

export function PracticeSessionPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState(96)
  const [projectId, setProjectId] = useState<string | null>(null)
  const [fileHash, setFileHash] = useState<string | null>(null)
  const [sourcePath, setSourcePath] = useState<string | null>(null)
  const [isSample, setIsSample] = useState(false)
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false)
  const [projectInfo, setProjectInfo] = useState<ProjectRecord | null>(null)
  const [reloadPromptOpen, setReloadPromptOpen] = useState(false)
  const [reloadError, setReloadError] = useState('')
  const [fileLoadMode, setFileLoadMode] = useState<'new' | 'existing' | 'replacement' | null>(null)
  const sourceLoadIdRef = useRef(0)
  const projectsLoadingRef = useRef(true)
  const waveform = useWaveform(projectId)
  const segments = useSegmentEditor({ duration })
  const settings = usePracticeSettings({ duration, segments: segments.segments })
  const loopPresets = useLoopPresets(projectId)
  const openReloadPrompt = () => {
    setReloadError('')
    setReloadPromptOpen(true)
  }
  const transport = useAudioTransport({
    segments: segments.segments,
    defaultDelayBeforeMs: settings.defaultDelayBeforeMs,
    defaultPostrollMs: settings.defaultPostrollMs,
    defaultPrerollMs: settings.defaultPrerollMs,
    duration,
    loopMode: settings.loopMode,
    loopRange: settings.loopRange,
    masterGainDb: settings.masterGainDb,
    masterSpeed: settings.masterSpeed,
    onMissingSource: openReloadPrompt,
    isProjectsLoading: () => projectsLoadingRef.current,
  })
  const audioOutput = useAudioOutput(transport.audioRef)
  const applyProject = (project: ProjectRecord, suppliedAudio?: File) => {
    const loadId = sourceLoadIdRef.current + 1
    sourceLoadIdRef.current = loadId
    transport.playAfterLoadRef.current = false
    transport.stop()
    setProjectId(project.projectId)
    setFileHash(project.fileHash)
    setTitle(project.title)
    setDescription(project.description)
    setDuration(project.duration)
    setSourcePath(project.sourcePath)
    setIsSample(project.isSample)
    segments.replaceSegments(project.segments)
    settings.applyProjectSettings(project)
    transport.clearSource()
    transport.setCurrentTime(0)
    setFileLoadMode(null)
    transport.setAudioLoading(true)
    void waveform.load(project.fileHash).catch(() => undefined)
    void (async () => {
      try {
        const file = suppliedAudio ?? (await readAudioFile(project.sourcePath))
        if (loadId !== sourceLoadIdRef.current) return
        transport.setSourceFile(file)
        void waveform.analyze(file, project.fileHash).catch(() => undefined)
      } catch {
        if (loadId !== sourceLoadIdRef.current) return
        transport.setAudioLoading(false)
        if (!project.isSample) openReloadPrompt()
      }
    })()
  }
  const loadProject = async (targetProjectId: string): Promise<ProjectRecord | null> => {
    try {
      const project = await desktopApi().getProject(targetProjectId)
      if (!project) return null
      applyProject(project)
      return project
    } catch {
      return null
    }
  }
  const showProjectInfo = async (targetProjectId: string) => {
    try {
      const project = await desktopApi().getProject(targetProjectId)
      setProjectInfo(
        project && targetProjectId === projectId ? { ...project, title, description } : project,
      )
    } catch {
      return
    }
  }
  const projectState = useProjects({
    onInitialProject: async (id) => {
      await loadProject(id)
    },
  })
  projectsLoadingRef.current = projectState.loading

  useEffect(() => {
    if (!projectId || !fileHash || !sourcePath) return
    projectState.persist({
      projectId,
      title,
      description,
      duration,
      fileHash,
      sourcePath,
      isSample,
      segments: segments.segments,
      loopSettings: settings.loopSettings,
      masterGainDb: settings.masterGainDb,
      masterSpeed: settings.masterSpeed,
      defaultDelayBeforeMs: settings.defaultDelayBeforeMs,
      defaultPrerollMs: settings.defaultPrerollMs,
      defaultPostrollMs: settings.defaultPostrollMs,
      updatedAt: Date.now(),
    })
  }, [
    projectId,
    fileHash,
    sourcePath,
    isSample,
    title,
    description,
    duration,
    segments.segments,
    settings.loopSettings,
    settings.masterGainDb,
    settings.masterSpeed,
    settings.defaultDelayBeforeMs,
    settings.defaultPrerollMs,
    settings.defaultPostrollMs,
  ])
  useEffect(() => {
    if (!projectId || !sourcePath || !fileHash || isSample) return
    let cancelled = false
    void desktopApi()
      .inspectAudioFile(sourcePath)
      .then((details) => {
        if (cancelled || details.hash === fileHash) return
        transport.stop()
        transport.clearSource()
        openReloadPrompt()
      })
      .catch(() => {
        if (cancelled) return
        transport.stop()
        transport.clearSource()
        openReloadPrompt()
      })
    return () => {
      cancelled = true
    }
  }, [projectId, sourcePath, fileHash, isSample])

  const selectAudioFile = async (isNewProject: boolean) => {
    try {
      const path = await desktopApi().chooseAudioFile()
      if (!path) return
      const details = await desktopApi().inspectAudioFile(path)
      if (!isNewProject && (!projectId || !fileHash || details.hash !== fileHash)) {
        setReloadError(
          'This audio file does not match the original. Select the original audio file.',
        )
        return
      }
      const file = await readAudioFile(path)
      if (!isNewProject) {
        setSourcePath(path)
        setReloadError('')
        setReloadPromptOpen(false)
        transport.playAfterLoadRef.current = true
        sourceLoadIdRef.current += 1
        transport.stop()
        transport.setSourceFile(file)
        transport.setAudioLoading(true)
        setFileLoadMode('replacement')
        void waveform.analyze(file, details.hash).catch(() => undefined)
        return
      }
      const matching = await desktopApi().findProjectByHash(details.hash)
      if (matching) {
        applyProject({ ...matching, sourcePath: path, isSample: false }, file)
        transport.playAfterLoadRef.current = true
        setFileLoadMode('existing')
        return
      }
      setFileHash(details.hash)
      setSourcePath(path)
      setIsSample(false)
      setTitle(details.name.replace(/\.[^/.]+$/, ''))
      setProjectId(null)
      setDescription('')
      transport.playAfterLoadRef.current = true
      sourceLoadIdRef.current += 1
      transport.stop()
      transport.setSourceFile(file)
      transport.setAudioLoading(true)
      setFileLoadMode('new')
      void waveform.analyze(file, details.hash).catch(() => undefined)
    } catch {
      if (!isNewProject) setReloadError('Could not open this audio file. Please try again.')
      return
    }
  }
  const onLoadedMetadata = (event: SyntheticEvent<HTMLAudioElement>) => {
    const trackDuration = Math.min(event.currentTarget.duration, 1800)
    if (fileLoadMode !== 'new') {
      setDuration(trackDuration)
      setFileLoadMode(null)
      return
    }
    const first: StoredSegment = {
      id: 'segment-' + Date.now(),
      label: 'Segment 1',
      start: 0,
      end: trackDuration,
      speed: 1,
      gainDb: 0,
    }
    setDuration(trackDuration)
    segments.replaceSegments([first])
    settings.setLoopRange([0, trackDuration])
    settings.setMasterSpeed(1)
    transport.setCurrentTime(0)
    setProjectId(crypto.randomUUID())
    setFileLoadMode(null)
  }
  const clearCurrentProject = () => {
    sourceLoadIdRef.current += 1
    transport.stop()
    transport.clearSource()
    setProjectId(null)
    setFileHash(null)
    setSourcePath(null)
    setIsSample(false)
    setDescription('')
    transport.setAudioLoading(false)
    waveform.clear()
    setFileLoadMode(null)
  }
  const removeProject = async (project: ProjectSummary) => {
    const sourceNotice = project.isSample
      ? 'The sample audio file will also be deleted.'
      : 'The original audio file will not be deleted.'
    if (!window.confirm(`Delete “${project.title}”? ${sourceNotice}`)) return
    try {
      const next = await projectState.remove(project.projectId)
      if (project.projectId === projectId) {
        if (next[0]) await loadProject(next[0].projectId)
        else clearCurrentProject()
      }
    } catch {
      return
    }
  }
  const addSamples = async () => {
    try {
      const { added } = await projectState.addSamples()
      if (!projectId && added[0]) applyProject(added[0])
    } catch {
      return
    }
  }
  const moveSegment = (offset: -1 | 1) => {
    if (!transport.activeSegment) return
    const activeIndex = segments.segments.findIndex(
      (segment) => segment.id === transport.activeSegment?.id,
    )
    // Account for playback speed so the configured real-time duration restarts the current segment.
    if (offset === -1) {
      const elapsedInSegment = transport.currentTime - transport.activeSegment.start
      const restartThreshold =
        transport.activeSegment.speed * settings.masterSpeed * segmentRestartThresholdSeconds
      if (activeIndex === 0 || restartThreshold <= elapsedInSegment) {
        transport.seek(transport.activeSegment.start)
        return
      }
    }
    const target = segments.segments[activeIndex + offset]
    if (!target) return
    segments.selectSegment(target)
    transport.seek(target.start)
  }
  const setSingleSegmentLoop = (segment: StoredSegment) => {
    segments.selectSegment(segment)
    settings.setLoopMode('segment')
    settings.setLoopRange([segment.start, segment.end])
    transport.startPractice(segment.start)
  }
  usePracticeShortcuts({
    currentTime: transport.currentTime,
    loopMode: settings.loopMode,
    loopStart: settings.loopRange[0],
    moveSegment,
    seek: transport.seek,
    startPractice: transport.startPractice,
    togglePlayback: transport.togglePlayback,
  })
  const loopVisualRange: [number, number] = [
    Math.max(0, settings.loopRange[0]),
    Math.min(duration, settings.loopRange[1]),
  ]
  const prerollStart = Math.max(0, loopVisualRange[0] - settings.defaultPrerollMs / 1000)
  const postrollEnd = Math.min(duration, loopVisualRange[1] + settings.defaultPostrollMs / 1000)
  const currentProject =
    projectState.projects.find((project) => project.projectId === projectId) ?? null

  return (
    <main className={styles.app}>
      {projectId ? (
        <AppHeader
          onOpenProjectDrawer={() => setProjectDrawerOpen(true)}
          onShowProjectInfo={() => {
            if (currentProject) void showProjectInfo(currentProject.projectId)
          }}
          projectInfoAvailable={currentProject !== null}
          title={title}
        />
      ) : (
        <div className={styles.emptyState}>
          <Button onClick={() => setProjectDrawerOpen(true)}>Open projects</Button>
        </div>
      )}
      {projectId && segments.selectedSegment && transport.activeSegment && (
        <TimelineWorkspace
          activeSegment={transport.activeSegment}
          audioLoading={transport.audioLoading}
          audioOutput={audioOutput}
          canvasRef={waveform.canvasRef}
          currentTime={transport.currentTime}
          defaultDelayBeforeMs={settings.defaultDelayBeforeMs}
          defaultPostrollMs={settings.defaultPostrollMs}
          defaultPrerollMs={settings.defaultPrerollMs}
          duration={duration}
          loopMode={settings.loopMode}
          loopRange={settings.loopRange}
          masterGainDb={settings.masterGainDb}
          masterSpeed={settings.masterSpeed}
          onAddSegment={() => segments.addSegment(transport.currentTime)}
          onDefaultDelayBeforeChange={settings.setDefaultDelayBeforeMs}
          onDefaultPostrollChange={settings.setDefaultPostrollMs}
          onDefaultPrerollChange={settings.setDefaultPrerollMs}
          onDeleteSegment={() => {
            const deletedId = segments.deleteSelected()
            if (deletedId) settings.clearLoopForSegment(deletedId)
          }}
          onRenameLoopPreset={loopPresets.rename}
          onReorderLoopPresets={loopPresets.reorder}
          onDeleteLoopPreset={loopPresets.remove}
          onLoopModeChange={settings.setLoopMode}
          onLoopRangeChange={settings.setLoopRange}
          onLoadLoopPreset={(preset) => {
            settings.applyLoopSettings(preset.loopSettings)
          }}
          onMasterGainChange={settings.setMasterGainDb}
          onMasterSpeedChange={settings.setMasterSpeed}
          onMoveSegment={moveSegment}
          onOpenSegmentSettings={segments.selectSegment}
          onSeek={(time) => transport.seek(time)}
          onSegmentGainChange={(value) => segments.updateSelected('gainDb', value)}
          onSegmentNameChange={(value) => segments.updateSelected('label', value)}
          onSegmentSpeedChange={(value) => segments.updateSelected('speed', value)}
          onSeekToTimelineSegment={(segment) => {
            settings.setLoopMode('none')
            transport.seek(segment.start)
          }}
          onSetSingleSegmentLoop={setSingleSegmentLoop}
          onSaveLoopPreset={async (name, overwrite) => {
            await loopPresets.save(name, settings.loopSettings, overwrite)
          }}
          onStartPractice={() => transport.startPractice(settings.loopRange[0])}
          onTogglePlayback={transport.togglePlayback}
          playing={transport.playing}
          postrollEnd={postrollEnd}
          prerollStart={prerollStart}
          projectsLoading={projectState.loading}
          segmentCount={segments.segments.length}
          segments={segments.segments}
          selectedIndex={segments.segments.findIndex(
            (segment) => segment.id === transport.activeSegment?.id,
          )}
          selectedSegment={segments.selectedSegment}
          loopPresets={loopPresets.presets}
          visualLoopRange={loopVisualRange}
        />
      )}
      <ProjectDrawer
        currentProjectId={projectId}
        isOpen={projectDrawerOpen}
        onAddAudio={() => void selectAudioFile(true)}
        onAddSamples={() => void addSamples()}
        onClose={() => setProjectDrawerOpen(false)}
        onRemoveProject={(project) => void removeProject(project)}
        onSelectProject={(project) => {
          void loadProject(project.projectId).then((opened) => {
            if (!opened) return
            setProjectDrawerOpen(false)
          })
        }}
        onShowProjectInfo={(project) => void showProjectInfo(project.projectId)}
        projects={projectState.projects}
      />
      <ProjectInfoDialog
        project={projectInfo}
        onClose={() => setProjectInfo(null)}
        onSave={async (nextTitle, nextDescription) => {
          if (!projectInfo) return
          if (projectInfo.projectId === projectId) {
            setTitle(nextTitle)
            setDescription(nextDescription)
            return
          }
          const latest = await desktopApi().getProject(projectInfo.projectId)
          if (!latest) throw new Error('Project not found.')
          await desktopApi().saveProject({
            ...latest,
            title: nextTitle,
            description: nextDescription,
            updatedAt: Date.now(),
          })
          await projectState.refresh()
        }}
      />
      <AudioReloadPrompt
        isOpen={reloadPromptOpen}
        error={reloadError}
        onClose={() => setReloadPromptOpen(false)}
        onSelectAudio={() => {
          void selectAudioFile(false)
        }}
      />
      {audioOutput.error && (
        <Dialog
          closeLabel="Close audio output notification"
          onClose={audioOutput.clearError}
          title="Audio output"
        >
          <p role="alert">{audioOutput.error}</p>
          <DialogActions>
            <DialogActionsButton onClick={audioOutput.clearError}>OK</DialogActionsButton>
          </DialogActions>
        </Dialog>
      )}
      <audio
        {...transport.audioProps}
        onError={() => {
          transport.playAfterLoadRef.current = false
          transport.setAudioLoading(false)
          if (sourcePath) {
            transport.clearSource()
            openReloadPrompt()
          }
        }}
        onLoadedMetadata={onLoadedMetadata}
      />
    </main>
  )
}
