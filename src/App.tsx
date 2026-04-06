import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Header, type HeaderLocation } from './ui/Header'
import { Notifications, NotificationManager } from './ui/Notifications'
import { EventPanel, type ActiveEvent } from './ui/EventPanel'
import { RoomPlaceholder } from './ui/scenes/RoomPlaceholder'
import { OutsidePlaceholder } from './ui/scenes/OutsidePlaceholder'
import { Engine } from './game/engine/Engine'
import { SaveLoadModal } from './ui/SaveLoadModal'
import type { GameSceneId } from './game/types'
import { FabricatorPlaceholder } from './ui/scenes/FabricatorPlaceholder'
import { ShipPlaceholder } from './ui/scenes/ShipPlaceholder'
import { SpacePlaceholder } from './ui/scenes/SpacePlaceholder'
import './App.css'
import { initLocale, t } from './i18n/i18n'

const SCENE_ORDER: GameSceneId[] = ['room', 'outside', 'fabricator', 'ship', 'space']

function App() {
  const [scene, setScene] = useState<GameSceneId>('room')
  const engine = useMemo(() => new Engine(), [])
  const notificationManager = useMemo(() => new NotificationManager(), [])
  const [, setVersion] = useState(0)
  const [saveOpen, setSaveOpen] = useState(false)
  const [activeEvent, setActiveEvent] = useState<ActiveEvent | null>(null)
  const sliderRef = useRef<HTMLDivElement>(null)

  const unlockedScenes = useMemo(() => {
    const state = engine.getState()
    const scenes: GameSceneId[] = ['room']
    if (state.features['location.outside'] || scene === 'outside') scenes.push('outside')
    if (state.features['location.fabricator'] || scene === 'fabricator') scenes.push('fabricator')
    if (state.features['location.spaceShip'] || scene === 'ship') scenes.push('ship')
    if (state.features['location.space'] || scene === 'space') scenes.push('space')
    return scenes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, scene, /* version triggers re-eval */])

  const locations: HeaderLocation[] = unlockedScenes.map((s) => ({
    id: s,
    label: t('scene.' + s),
  }))

  const travelTo = useCallback(
    (nextScene: GameSceneId) => {
      setScene(nextScene)
      notificationManager.setActiveModule(nextScene)
      notificationManager.printQueue(nextScene)
    },
    [notificationManager],
  )

  useEffect(() => {
    initLocale()
    engine.init()
    engine.notifications = notificationManager
    notificationManager.setActiveModule('room')

    // Unlock outside once builder appears (simplified: unlock after first tick)
    if (!engine.getState().features['location.outside']) {
      engine.stateManager.set('features["location.outside"]', true, true)
    }

    setVersion(engine.getState().version)

    const unsub = engine.bus.subscribe('stateUpdate', () => {
      setVersion(engine.getState().version)
    })

    return () => unsub()
  }, [engine, notificationManager])

  useEffect(() => {
    engine.travelTo(scene)
  }, [scene, engine])

  // Slider animation
  useEffect(() => {
    if (!sliderRef.current) return
    const idx = unlockedScenes.indexOf(scene)
    const offset = idx >= 0 ? idx : 0
    sliderRef.current.style.left = `-${offset * 700}px`
  }, [scene, unlockedScenes])

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeEvent) return
      const current = unlockedScenes.indexOf(scene)
      if (current === -1) return

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (current > 0) travelTo(unlockedScenes[current - 1])
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (current < unlockedScenes.length - 1) travelTo(unlockedScenes[current + 1])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scene, unlockedScenes, activeEvent, travelTo])

  // Listen for game events
  useEffect(() => {
    const unsub = engine.bus.subscribe('stateUpdate', (payload) => {
      if (payload.statePath === 'event.start') {
        const eventData = engine.getState().game['currentEvent'] as ActiveEvent | undefined
        if (eventData) setActiveEvent(eventData)
      }
      if (payload.statePath === 'event.end') {
        setActiveEvent(null)
      }
    })
    return unsub
  }, [engine])

  return (
    <div className="wrapper">
      <Notifications manager={notificationManager} />

      <div className="content">
        <Header
          locations={locations}
          activeScene={scene}
          onTravel={travelTo}
        />

        <div
          className="locationSlider"
          ref={sliderRef}
          style={{ left: 0 }}
        >
          {unlockedScenes.includes('room') && (
            <div className="locationPanel">
              <RoomPlaceholder engine={engine} />
            </div>
          )}
          {unlockedScenes.includes('outside') && (
            <div className="locationPanel">
              <OutsidePlaceholder engine={engine} />
            </div>
          )}
          {unlockedScenes.includes('fabricator') && (
            <div className="locationPanel">
              <FabricatorPlaceholder engine={engine} />
            </div>
          )}
          {unlockedScenes.includes('ship') && (
            <div className="locationPanel">
              <ShipPlaceholder engine={engine} />
            </div>
          )}
          {unlockedScenes.includes('space') && (
            <div className="locationPanel">
              <SpacePlaceholder engine={engine} />
            </div>
          )}
        </div>

        <EventPanel
          event={activeEvent}
          engine={engine}
        />
      </div>

      <div className="bottomMenu">
        <span onClick={() => setSaveOpen(true)}>{t('menu.saveLoad')}</span>
        <span onClick={() => engine.resetSave()}>{t('menu.restart')}</span>
      </div>

      {saveOpen && (
        <SaveLoadModal engine={engine} onClose={() => setSaveOpen(false)} />
      )}
    </div>
  )
}

export default App
