import { useEffect, useState } from 'react'
import type { Engine } from '../../game/engine/Engine'
import { GameButton } from '../GameButton'
import './scene.css'
import { fabricate, FabricatorRecipes } from '../../game/modules/FabricatorModule'
import { t } from '../../i18n/i18n'

function getNumber(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

export function FabricatorPlaceholder(props: { engine: Engine }) {
  const { engine } = props
  const [, setRenderTick] = useState(0)

  useEffect(() => {
    return engine.bus.subscribe('stateUpdate', () => setRenderTick((x) => x + 1))
  }, [engine])

  const state = engine.getState()
  const sm = engine.stateManager

  const availableRecipes = Object.entries(FabricatorRecipes).filter(([, recipe]) => {
    if (recipe.unlocked && !recipe.unlocked(sm)) return false
    return true
  })

  return (
    <div className="fabricatorPanel">
      <div>{t('fabricator.desc')}</div>
      <div style={{ marginTop: 20 }}>
        {availableRecipes.map(([key, recipe]) => {
          const canCraft = Object.entries(recipe.cost).every(
            ([r, amount]) => getNumber((state.stores as Record<string, unknown>)[r]) >= amount
          )
          const costStr = Object.entries(recipe.cost)
            .map(([r, a]) => `-${a} ${t(`item.${r}`) || r}`)
            .join(', ')
          const outputStr = Object.entries(recipe.output)
            .map(([r, a]) => `+${a} ${t(`item.${r}`) || r}`)
            .join(', ')

          return (
            <GameButton
              key={key}
              label={recipe.name}
              onClick={() => fabricate(sm, key)}
              disabled={!canCraft}
              tooltip={`${costStr} → ${outputStr}`}
              engine={engine}
            />
          )
        })}
      </div>
    </div>
  )
}
