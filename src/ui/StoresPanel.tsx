import { useEffect, useState } from 'react'
import type { Engine } from '../game/engine/Engine'
import { t } from '../i18n/i18n'
import './storesPanel.css'

const STORE_DISPLAY_ORDER = [
  'wood', 'fur', 'meat', 'iron', 'coal', 'sulphur', 'steel',
  'cured meat', 'scales', 'teeth', 'leather', 'bait',
  'torch', 'cloth', 'bone spear', 'iron sword', 'steel sword',
  'bayonet', 'rifle', 'laser rifle', 'bullets', 'energy cell',
  'grenade', 'alien alloy', 'compass', 'medicine',
  'water',
]

const WEAPON_ITEMS = [
  'bone spear', 'iron sword', 'steel sword', 'bayonet',
  'rifle', 'laser rifle', 'bullets', 'energy cell', 'grenade',
]

export function StoresPanel(props: { engine: Engine }) {
  const { engine } = props
  const [, setTick] = useState(0)

  useEffect(() => {
    return engine.bus.subscribe('stateUpdate', () => setTick((n) => n + 1))
  }, [engine])

  const stores = engine.getState().stores
  const storeKeys = Object.keys(stores).filter(
    (k) => typeof stores[k] === 'number' && stores[k] > 0 && !WEAPON_ITEMS.includes(k)
  )
  const weaponKeys = Object.keys(stores).filter(
    (k) => typeof stores[k] === 'number' && stores[k] > 0 && WEAPON_ITEMS.includes(k)
  )

  const sortByOrder = (keys: string[]) =>
    keys.sort((a, b) => {
      const ia = STORE_DISPLAY_ORDER.indexOf(a)
      const ib = STORE_DISPLAY_ORDER.indexOf(b)
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
    })

  sortByOrder(storeKeys)
  sortByOrder(weaponKeys)

  if (storeKeys.length === 0 && weaponKeys.length === 0) return null

  return (
    <div className="storesContainer">
      {storeKeys.length > 0 && (
        <div className="storesBox" data-legend={t('stores.title')}>
          {storeKeys.map((k) => (
            <div key={k} className="storeRow">
              <div className="row_key">{t(`item.${k}`) || k}</div>
              <div className="row_val">{Math.floor(stores[k])}</div>
              <div className="clear" />
            </div>
          ))}
        </div>
      )}
      {weaponKeys.length > 0 && (
        <div className="storesBox" data-legend={t('stores.weapons')}>
          {weaponKeys.map((k) => (
            <div key={k} className="storeRow">
              <div className="row_key">{t(`item.${k}`) || k}</div>
              <div className="row_val">{Math.floor(stores[k])}</div>
              <div className="clear" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
