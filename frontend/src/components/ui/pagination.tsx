import { cn } from '@/lib/utils'

interface PaginationProps {
  currentPage: number
  pageCount: number
  onPageChange: (page: number) => void
  className?: string
  showFirstLast?: boolean
}

function pageButtons(currentPage: number, pageCount: number) {
  const pages: number[] = []
  const start = Math.max(1, currentPage - 2)
  const end = Math.min(pageCount, currentPage + 2)

  for (let page = start; page <= end; page += 1) {
    pages.push(page)
  }

  if (start > 1) pages.unshift(1)
  if (start > 2) pages.splice(1, 0, -1)
  if (end < pageCount) pages.push(-1)
  if (end < pageCount - 1) pages.splice(pages.length - 1, 0, -1)

  return pages
}

export function Pagination({ currentPage, pageCount, onPageChange, className, showFirstLast = true }: PaginationProps) {
  if (pageCount <= 1) return null

  const pages = pageButtons(currentPage, pageCount)

  return (
    <div className={cn('pagination', className)}>
      <div className="flex items-center gap-2">
        {showFirstLast && (
          <button className="btn btn-sm btn-outline" type="button" onClick={() => onPageChange(1)} disabled={currentPage === 1}>
            First
          </button>
        )}
        <button className="btn btn-sm btn-outline" type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
          Prev
        </button>
        <div className="inline-flex items-center gap-1">
          {pages.map((page, index) => (
            <span key={`${page}-${index}`}>
              {page === -1 ? (
                <span className="text-slate-500 px-2">…</span>
              ) : (
                <button
                  type="button"
                  className={cn(
                    'btn btn-sm',
                    page === currentPage ? 'btn-primary' : 'btn-outline'
                  )}
                  onClick={() => onPageChange(page)}
                  disabled={page === currentPage}
                >
                  {page}
                </button>
              )}
            </span>
          ))}
        </div>
        <button className="btn btn-sm btn-outline" type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === pageCount}>
          Next
        </button>
        {showFirstLast && (
          <button className="btn btn-sm btn-outline" type="button" onClick={() => onPageChange(pageCount)} disabled={currentPage === pageCount}>
            Last
          </button>
        )}
      </div>
      <div className="text-sm text-slate-600">Page {currentPage} of {pageCount}</div>
    </div>
  )
}
