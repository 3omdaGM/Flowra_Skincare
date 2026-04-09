function Pagination({ pagination, onPageChange }) {
  const { pageNumber, totalPages, hasNextPage, hasPreviousPage } = pagination

  if (totalPages <= 1) return null

  return (
    <nav className="d-flex justify-content-center mt-4">
      <ul className="pagination">
        <li className={`page-item ${!hasPreviousPage ? 'disabled' : ''}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(pageNumber - 1)}
            disabled={!hasPreviousPage}
          >
            &laquo;
          </button>
        </li>

        {[...Array(totalPages)].map((_, i) => (
          <li
            key={i + 1}
            className={`page-item ${pageNumber === i + 1 ? 'active' : ''}`}
          >
            <button
              className="page-link"
              onClick={() => onPageChange(i + 1)}
              style={
                pageNumber === i + 1
                  ? { backgroundColor: '#e91e8c', borderColor: '#e91e8c' }
                  : {}
              }
            >
              {i + 1}
            </button>
          </li>
        ))}

        <li className={`page-item ${!hasNextPage ? 'disabled' : ''}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(pageNumber + 1)}
            disabled={!hasNextPage}
          >
            &raquo;
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default Pagination