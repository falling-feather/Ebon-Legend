import type { Dispatch, SetStateAction } from 'react'
import './menuBar.css'

import type { GameSceneId } from '../game/types'
import { t } from '../i18n/i18n'

export function MenuBar(props: {
  scene: GameSceneId
  title: string
  onChangeScene: Dispatch<SetStateAction<GameSceneId>>
  onOpenSave: () => void
}) {
  const { scene, title, onChangeScene, onOpenSave } = props

  return (
    <div className="menuBar" role="navigation" aria-label={t('aria.gameMenu')}>
      <div className="menuTitle">
        <span className="menuTitleMark" aria-hidden="true">
          #
        </span>
        <span className="menuTitleText">{title}</span>
      </div>

      <div className="menuButtons">
        <button
          className={scene === 'room' ? 'menuBtn active' : 'menuBtn'}
          onClick={() => onChangeScene('room')}
        >
          {t('scene.room')}
        </button>
        <button
          className={scene === 'outside' ? 'menuBtn active' : 'menuBtn'}
          onClick={() => onChangeScene('outside')}
        >
          {t('scene.outside')}
        </button>
        <button
          className={scene === 'fabricator' ? 'menuBtn active' : 'menuBtn'}
          onClick={() => onChangeScene('fabricator')}
        >
          {t('scene.fabricator')}
        </button>
        <button
          className={scene === 'ship' ? 'menuBtn active' : 'menuBtn'}
          onClick={() => onChangeScene('ship')}
        >
          {t('scene.ship')}
        </button>
        <button
          className={scene === 'space' ? 'menuBtn active' : 'menuBtn'}
          onClick={() => onChangeScene('space')}
        >
          {t('scene.space')}
        </button>
        <button className="menuBtn" onClick={onOpenSave}>
          {t('menu.saveLoad')}
        </button>
      </div>
    </div>
  )
}

