// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { renderSearchHistory } from '../../src/utils/enhanced-search'
import {
    addSearchHistory,
    clearSearchHistory,
    getSearchHistory,
} from '../../src/utils/search-history'

describe('enhanced-search renderSearchHistory (#332)', () => {
    beforeEach(() => {
        localStorage.clear()
        clearSearchHistory()
        document.body.innerHTML = ''
    })

    afterEach(() => {
        localStorage.clear()
        clearSearchHistory()
        document.body.innerHTML = ''
        vi.restoreAllMocks()
    })

    it('preserves quoted queries and blocks attribute injection for both query and id', () => {
        const quotedQuery = '"ROS 2" setup" onclick="window.__pwn=1'
        const maliciousId = 'id-1" data-injected="true" onclick="window.__pwn=2'

        localStorage.setItem(
            'huat-search-history',
            JSON.stringify([{ id: maliciousId, query: quotedQuery, timestamp: Date.now() }])
        )

        const container = document.createElement('div')
        document.body.appendChild(container)
        const onSelect = vi.fn()

        renderSearchHistory(container, onSelect)

        const queryBtn = container.querySelector<HTMLButtonElement>('.search-history-query')!
        const deleteBtn = container.querySelector<HTMLButtonElement>('.search-history-delete')!

        expect(queryBtn.getAttribute('onclick')).toBeNull()
        expect(queryBtn.dataset.query).toBe(quotedQuery)
        expect(queryBtn.querySelector('span')?.textContent).toBe(quotedQuery)

        expect(deleteBtn.getAttribute('onclick')).toBeNull()
        expect(deleteBtn.getAttribute('data-injected')).toBeNull()
        expect(deleteBtn.dataset.id).toBe(maliciousId)

        queryBtn.click()
        expect(onSelect).toHaveBeenCalledWith(quotedQuery)

        deleteBtn.click()
        expect(getSearchHistory()).toHaveLength(0)
    })

    it('renders empty message when search history is empty and handles standard queries', () => {
        const container = document.createElement('div')
        document.body.appendChild(container)

        renderSearchHistory(container)
        expect(container.querySelector('.search-history-empty')).not.toBeNull()

        addSearchHistory('LiDAR calibration')
        const onSelect = vi.fn()
        renderSearchHistory(container, onSelect)
        container.querySelector<HTMLButtonElement>('.search-history-query')!.click()
        expect(onSelect).toHaveBeenCalledWith('LiDAR calibration')
    })
})
