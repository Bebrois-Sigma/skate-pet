import type { Register } from 'claude-code'

import { BOARDS, CAPS, comboNames, randomCombo, sceneSvg } from './park'
import type { Board, Cap, Combo } from './park'

const SCENE = 'skatepark'
const PANE = 'skate-pet'

let boardIndex = 0
let capIndex = 0
let combo: Combo = randomCombo()
let drawnSource = ''
let nextRun: { cancel: () => void } | undefined

const board = (): Board => BOARDS[boardIndex % BOARDS.length] as Board
const cap = (): Cap => CAPS[capIndex % CAPS.length] as Cap

type Caller = {
  store: { get: (key: string) => Promise<unknown>; set: (key: string, value: unknown) => Promise<void> }
  ui: { invalidate: (event: 'ui.render') => unknown }
}

async function loadSettings($: Caller): Promise<void> {
  const saved = await $.store.get('settings')

  if (saved !== null && typeof saved === 'object') {
    const v = saved as { board?: string; cap?: string }
    boardIndex = Math.max(0, BOARDS.findIndex(b => b.id === v.board))
    capIndex = Math.max(0, CAPS.findIndex(c => c.id === v.cap))
  }
}

async function saveSettings($: Caller): Promise<void> {
  $.ui.invalidate('ui.render')
  await $.store.set('settings', { board: board().id, cap: cap().id })
}

async function cycleBoard($: Caller): Promise<void> {
  boardIndex = (boardIndex + 1) % BOARDS.length
  await saveSettings($)
}

async function cycleCap($: Caller): Promise<void> {
  capIndex = (capIndex + 1) % CAPS.length
  await saveSettings($)
}

function newCombo($: Caller): void {
  combo = randomCombo()
  $.ui.invalidate('ui.render')
}

type Clock = { clock: { after: (ms: number, fn: () => void) => { cancel: () => void } } } & Caller

function scheduleNextRun($: Clock, seconds: number): void {
  nextRun?.cancel()
  nextRun = $.clock.after(Math.round(seconds * 1000), () => newCombo($))
}

type Opener = { ui: { open: (p: { id: string; title: string }) => Promise<unknown> } }

async function openPane($: Opener): Promise<void> {
  await $.ui.open({ id: PANE, title: 'Скейт-паучок' })
}

type Themer = { theme: { set: (a: { backdrop: { scene: string; glass: { blur: number; opacity: number } } }) => Promise<unknown> } }

async function applyTheme($: Themer): Promise<void> {
  await $.theme.set({ backdrop: { scene: SCENE, glass: { blur: 8, opacity: 0.6 } } })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await loadSettings($)
    await $.command.register({ name: 'skate-pet', description: 'Открыть скейт-парк паучка' })
    await $.command.register({ name: 'skate-trick', description: 'Новое комбо трюков в скейт-парке' })
    await $.command.register({ name: 'skate-board', description: 'Сменить скейт паучка' })
    await $.command.register({ name: 'skate-cap', description: 'Сменить головной убор паучка' })
    await applyTheme($)
    await openPane($)

    return next(e)
  })

  on('command.run', { command: 'skate-pet' }, async $ => {
    await openPane($)
    await applyTheme($)

    return { text: 'Скейт-парк открыт.' }
  })

  on('command.run', { command: 'skate-trick' }, async $ => {
    newCombo($)

    return { text: `Новое комбо: ${comboNames(combo).join(' → ')}` }
  })

  on('command.run', { command: 'skate-board' }, async $ => {
    await cycleBoard($)

    return { text: `Скейт: ${board().name}` }
  })

  on('command.run', { command: 'skate-cap' }, async $ => {
    await cycleCap($)

    return { text: `На голове: ${cap().name}` }
  })

  on('ui.pointer', ($, e, next) => {
    newCombo($)

    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, ($, e) => {
    if (e.surface === 'terminal') {
      const { Text } = $.ui.resolve(e)

      return <Text>Скейт-парк паучка рисуется в приложении Claude: {comboNames(combo).join(' → ')}</Text>
    }
    const { Box, Button, Svg, Text } = $.ui.resolve(e)
    const { svg, total } = sceneSvg(combo, board(), cap(), 'pane')

    if (svg !== drawnSource) {
      drawnSource = svg
      scheduleNextRun($, total)
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Svg source={svg} alt={`Паучок проходит скейт-парк: ${comboNames(combo).join(', ')}`} isInteractive />
        <Text dimColor>Комбо: {comboNames(combo).join(' → ')}</Text>
        <Box flexDirection="row" flexWrap="wrap" gap={1}>
          <Button key="board" label={`Скейт: ${board().name}`} onPress={() => cycleBoard($)} />
          <Button key="cap" label={`На голове: ${cap().name}`} onPress={() => cycleCap($)} />
          <Button key="combo" label="Новое комбо" onPress={() => newCombo($)} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.scene !== SCENE || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={sceneSvg(combo, board(), cap(), 'backdrop').svg} alt="Паучок катается по скейт-парку" isInteractive />
  })
}
