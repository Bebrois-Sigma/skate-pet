import { expect, mock, test } from 'claude-code/testing'

const PANE = {
  plugin: 'skate-pet',
  component: 'Pane',
  requestId: 'skate-pet',
  props: {
    title: 'Скейт-паучок',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

test('the park pane draws the scene and the buttons change the board and cap', async ($, on) => {
  mock.store(on)
  mock.clock(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })

  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: 'board' }))?.text).toBe('Скейт: Классика')
  await ui.press({ key: 'board' })
  expect((await ui.find({ type: 'Button', key: 'board' }))?.text).toBe('Скейт: Огонь')
  await ui.press({ key: 'cap' })
  expect((await ui.find({ type: 'Button', key: 'cap' }))?.text).toBe('На голове: Кепка задом наперёд')
  await ui.press({ key: 'combo' })
  expect((await ui.find({ type: 'Text', text: /Комбо:/ }))?.text).toMatch(/→/)
  await ui.unmount()
})
