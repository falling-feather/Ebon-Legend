import { useEffect, useMemo, useState } from 'react'
import { MenuBar } from './ui/MenuBar'
import { TerminalScreen } from './ui/TerminalScreen'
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

function App() {
  const [scene, setScene] = useState<GameSceneId>('room')
  const engine = useMemo(() => new Engine(), [])
  const [engineVersion, setEngineVersion] = useState<number>(engine.getState().version)
  const [saveOpen, setSaveOpen] = useState(false)

  const title =
    scene === 'room'
      ? 'Room'
      : scene === 'outside'
        ? 'Outside'
        : scene === 'fabricator'
          ? 'Fabricator'
          : scene === 'ship'
            ? 'Ship'
            : 'Space'

  useEffect(() => {
    initLocale()
    engine.init()
    void Promise.resolve().then(() => {
      setEngineVersion(engine.getState().version)
    })

    const unsubscribe = engine.bus.subscribe('stateUpdate', () => {
      setEngineVersion(engine.getState().version)
    })

    return () => unsubscribe()
  }, [engine])

  useEffect(() => {
    engine.travelTo(scene)
  }, [scene, engine])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const order: GameSceneId[] = ['room', 'outside', 'fabricator', 'ship', 'space']
      const current = order.indexOf(scene)
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        const next = order[(current - 1 + order.length) % order.length]
        setScene(next)
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        const next = order[(current + 1) % order.length]
        setScene(next)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scene])

  return (
    <div className="appRoot">
      <MenuBar
        scene={scene}
        title={title}
        onChangeScene={setScene}
        onOpenSave={() => setSaveOpen(true)}
      />
      <TerminalScreen
        promptHint={t('hint.switchScenes')}
        footerHint={`Engine v${engineVersion} - ${t('hint.footer')}`}
      >
        {scene === 'room' ? (
          <RoomPlaceholder engine={engine} />
        ) : scene === 'outside' ? (
          <OutsidePlaceholder engine={engine} />
        ) : scene === 'fabricator' ? (
          <FabricatorPlaceholder engine={engine} />
        ) : scene === 'ship' ? (
          <ShipPlaceholder engine={engine} />
        ) : (
          <SpacePlaceholder engine={engine} />
        )}
      </TerminalScreen>
      {saveOpen ? <SaveLoadModal engine={engine} onClose={() => setSaveOpen(false)} /> : null}
    </div>
  )
}

export default App
