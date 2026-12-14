import { describe, expect, it, vi } from 'vitest'
import {
  applyCursorPagination,
  createCursor,
  processPaginatedResponse,
} from './pagination.js'

const sortColumns = [
  { column: 'created_at', ascending: false },
  { column: 'id', ascending: false },
]

function createQuery() {
  return {
    limit: vi.fn(function limit() { return this }),
    or: vi.fn(function or() { return this }),
  }
}

describe('cursor pagination', () => {
  it('uses a stable lexicographic filter and fetches one extra row', () => {
    const query = createQuery()
    const cursor = createCursor(
      { created_at: '2026-12-13T10:00:00+00:00', id: 'abc' },
      sortColumns,
    )

    applyCursorPagination(query, { cursor, limit: 10, sortColumns })

    expect(query.limit).toHaveBeenCalledWith(11)
    expect(query.or).toHaveBeenCalledWith(
      'created_at.lt."2026-12-13T10:00:00+00:00",and(created_at.eq."2026-12-13T10:00:00+00:00",id.lt."abc")',
    )
  })

  it('combines the search and cursor predicates into one logical filter', () => {
    const query = createQuery()
    const cursor = createCursor(
      { created_at: '2026-12-13T10:00:00+00:00', id: 'abc' },
      sortColumns,
    )

    applyCursorPagination(query, {
      cursor,
      limit: 25,
      sortColumns,
      orFilter: 'name.ilike.%ana%,whatsapp.ilike.%ana%',
    })

    expect(query.or).toHaveBeenCalledTimes(1)
    expect(query.or).toHaveBeenCalledWith(
      'and(or(name.ilike.%ana%,whatsapp.ilike.%ana%),or(created_at.lt."2026-12-13T10:00:00+00:00",and(created_at.eq."2026-12-13T10:00:00+00:00",id.lt."abc")))',
    )
  })

  it('builds the next cursor from the configured sort columns', () => {
    const response = {
      data: [
        { created_at: '2026-12-13T10:00:00+00:00', id: 'a' },
        { created_at: '2026-12-13T09:00:00+00:00', id: 'b' },
      ],
    }

    const page = processPaginatedResponse(response, 1, sortColumns)

    expect(page.data).toEqual([response.data[0]])
    expect(page.hasNextPage).toBe(true)
    expect(JSON.parse(page.nextCursor)).toEqual({
      columns: sortColumns,
      values: [response.data[0].created_at, response.data[0].id],
    })
  })

  it('ignores malformed cursors instead of applying an unsafe filter', () => {
    const query = createQuery()

    applyCursorPagination(query, { cursor: '{bad', limit: 10, sortColumns })

    expect(query.limit).toHaveBeenCalledWith(11)
    expect(query.or).not.toHaveBeenCalled()
  })
})