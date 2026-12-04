import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'kết quả'
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const startIdx = (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (currentPage > 3) pages.push('ellipsis-left');

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    if (currentPage < totalPages - 2) pages.push('ellipsis-right');
    pages.push(totalPages);
    return pages;
  };

  const handleSelect = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
  };

  return (
    <div className="portal-pagination-bar">
      <div className="portal-pagination-info">
        Trang <strong>{currentPage}</strong> / {totalPages} • Hiển thị{' '}
        <strong>
          {startIdx}–{endIdx}
        </strong>{' '}
        trên tổng <strong>{totalItems}</strong> {itemLabel}
      </div>

      {totalPages > 1 && (
        <nav className="portal-pagination-controls" aria-label="Phân trang">
          <button
            type="button"
            className="page-btn page-btn-nav"
            onClick={() => handleSelect(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Trang trước"
          >
            <ChevronLeft size={16} />
            <span>Trước</span>
          </button>

          <div className="page-numbers-group">
            {getPageNumbers().map((p, idx) =>
              typeof p === 'string' ? (
                <span key={`${p}-${idx}`} className="page-ellipsis">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  className={`page-btn ${currentPage === p ? 'active' : ''}`}
                  onClick={() => handleSelect(p)}
                  aria-current={currentPage === p ? 'page' : undefined}
                >
                  {p}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            className="page-btn page-btn-nav"
            onClick={() => handleSelect(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Trang sau"
          >
            <span>Sau</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
