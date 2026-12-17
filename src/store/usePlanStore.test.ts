import { beforeAll, describe, expect, it, vi } from 'vitest'
import { api, loadApi } from '@/lib/api'
import { useAppStore } from './useAppStore'
import { usePlanStore } from './usePlanStore'

const P = 'Contoso Mobile'

beforeAll(async () => {
  await loadApi()
  useAppStore.setState({ activeOrg: 'demo' })
  usePlanStore.setState({ project: P, planId: 10 })
})

describe('adding test cases to a suite', () => {
  it('shows the suite as it now is when the add fails part way', async () => {
    const add = vi.spyOn(api(), 'tpAddCases').mockRejectedValueOnce(new Error('The second half failed.'))
    const points = vi.spyOn(api(), 'tpPoints')
    expect(await usePlanStore.getState().addCases(104, [1301])).toBe(false)
    expect(points).toHaveBeenCalledWith('demo', P, 10, 104)
    add.mockRestore()
    points.mockRestore()
  })

  it('gives them the suite\'s configurations when none is chosen', async () => {
    const before = (await api().tpPoints('demo', P, 10, 104)).filter((p) => p.testCaseId === 1308).length
    expect(before).toBe(0)
    expect(await usePlanStore.getState().addCases(104, [1308])).toBe(true)
    expect((usePlanStore.getState().points[104] ?? []).filter((p) => p.testCaseId === 1308).length).toBeGreaterThan(0)
  })
})
