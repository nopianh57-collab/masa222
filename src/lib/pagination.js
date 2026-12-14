import { useState, useCallback } from 'react'

/**
 * Cursor-based pagination utilities for Supabase queries
 * Following Supabase Postgres best practices for efficient pagination
 */

const DEFAULT_PAGE_SIZE = 20

/**
 * Parse cursor value for cursor-based pagination
 * @param {string} cursor - JSON string containing cursor data
 * @returns {Object|null} Parsed cursor object or null
 */
export function parseCursor(cursor) {
  if (!cursor) return null
  try {
    return JSON.parse(cursor)
  } catch {
    return null
  }
}

/**
 * Create cursor from last row data
 * @param {Object} lastRow - The last row from current page
 * @param {Array<string>} sortColumns - Columns used for sorting
 * @returns {string} JSON string cursor
 */
export function createCursor(lastRow, sortColumns) {
  if (!lastRow || !sortColumns?.length) return null
  const columns = sortColumns.map((sort) =>
    typeof sort === 'string' ? { column: sort, ascending: true } : sort,
  )
  const values = columns.map(({ column }) => lastRow[column])
  if (values.some((value) => value === undefined || value === null)) return null
  return JSON.stringify({ columns, values })
}

/**
 * Build Supabase query with cursor-based pagination
 * @param {Object} supabaseQuery - Supabase query builder
 * @param {Object} options - Pagination options
 * @param {string} options.cursor - Cursor from previous page
 * @param {number} options.limit - Number of items per page
 * @param {Array<string>} options.sortColumns - Columns used for sorting
 * @returns {Object} Supabase query with pagination applied
 */
export function applyCursorPagination(supabaseQuery, {
  cursor,
  limit = DEFAULT_PAGE_SIZE,
  sortColumns,
  orFilter,
}) {
  let query = supabaseQuery.limit(limit + 1) // Fetch one extra to check if there's a next page
  let cursorFilter = null

  if (cursor) {
    const parsed = parseCursor(cursor)
    const columns = parsed?.columns?.map((sort) =>
      typeof sort === 'string' ? { column: sort, ascending: true } : sort,
    )
    const valid =
      columns?.length > 0 &&
      columns.length === parsed.values?.length &&
      columns.every((sort) =>
        sort &&
        typeof sort.column === 'string' &&
        /^[a-z_][a-z0-9_]*$/i.test(sort.column) &&
        typeof sort.ascending === 'boolean',
      ) &&
      (!sortColumns ||
        (columns.length === sortColumns.length && columns.every((sort, index) => {
          const expected = typeof sortColumns[index] === 'string'
            ? { column: sortColumns[index], ascending: true }
            : sortColumns[index]
          return sort.column === expected.column && sort.ascending === expected.ascending
        })))

    if (valid) {
      const literal = (value) => {
        if (typeof value === 'number' && Number.isFinite(value)) return String(value)
        if (typeof value === 'boolean') return String(value)
        if (typeof value !== 'string') return null
        return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
      }
      const branches = []
      let validValues = true
      for (let index = 0; index < columns.length; index += 1) {
        const terms = []
        for (let prefix = 0; prefix < index; prefix += 1) {
          const value = literal(parsed.values[prefix])
          if (value === null) validValues = false
          terms.push(`${columns[prefix].column}.eq.${value}`)
        }
        const value = literal(parsed.values[index])
        if (value === null) validValues = false
        const operator = columns[index].ascending ? 'gt' : 'lt'
        terms.push(`${columns[index].column}.${operator}.${value}`)
        branches.push(terms.length === 1 ? terms[0] : `and(${terms.join(',')})`)
      }
      if (validValues) cursorFilter = branches.join(',')
    }
  }

  if (orFilter && cursorFilter) query = query.or(`and(or(${orFilter}),or(${cursorFilter}))`)
  else if (orFilter || cursorFilter) query = query.or(orFilter ?? cursorFilter)

  return query
}

/**
 * Process paginated response to extract data and pagination metadata
 * @param {Object} response - Supabase query response
 * @param {number} limit - Page size used
 * @returns {Object} { data, hasNextPage, nextCursor }
 */
export function processPaginatedResponse(response, limit, sortColumns = ['created_at', 'id']) {
  const data = response.data || []
  const hasNextPage = data.length > limit
  const items = hasNextPage ? data.slice(0, limit) : data

  let nextCursor = null
  if (hasNextPage && items.length > 0) {
    const lastItem = items[items.length - 1]
    nextCursor = createCursor(lastItem, sortColumns)
  }

  return {
    data: items,
    hasNextPage,
    nextCursor,
  }
}

/**
 * Pagination hook for React components
 * @param {Object} options - Hook options
 * @param {Function} options.fetchFn - Async function to fetch data
 * @param {number} options.pageSize - Items per page
 * @param {Array<string>} options.sortColumns - Columns for cursor
 * @returns {Object} Pagination state and controls
 */
export function usePagination({ fetchFn, pageSize = DEFAULT_PAGE_SIZE, sortColumns = ['created_at', 'id'] }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [nextCursor, setNextCursor] = useState(null)

  const loadNextPage = useCallback(async () => {
    if (loading || !hasNextPage) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetchFn(nextCursor, pageSize)
      const processed = processPaginatedResponse(response, pageSize, sortColumns)

      setData((prev) => [...prev, ...processed.data])
      setHasNextPage(processed.hasNextPage)
      setNextCursor(processed.nextCursor)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [fetchFn, nextCursor, pageSize, hasNextPage, loading, sortColumns])

  const loadFirstPage = useCallback(async () => {
    setLoading(true)
    setError(null)
    setData([])

    try {
      const response = await fetchFn(null, pageSize)
      const processed = processPaginatedResponse(response, pageSize, sortColumns)

      setData(processed.data)
      setHasNextPage(processed.hasNextPage)
      setNextCursor(processed.nextCursor)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [fetchFn, pageSize, sortColumns])

  const reset = useCallback(() => {
    setData([])
    setHasNextPage(false)
    setNextCursor(null)
    setError(null)
  }, [])

  return {
    data,
    loading,
    error,
    hasNextPage,
    loadNextPage,
    loadFirstPage,
    reset,
    hasData: data.length > 0,
  }
}
