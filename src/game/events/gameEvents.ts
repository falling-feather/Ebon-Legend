export interface StateUpdatePayload {
  category: string
  statePath: string
}

export interface GameEvents {
  stateUpdate: StateUpdatePayload
}

