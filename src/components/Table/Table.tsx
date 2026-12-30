import { type ReactNode } from "react";
import styles from "./Table.module.css";

export interface Column<T> {
  header: string;
  render: (item: T) => ReactNode;
}

export type TableStatus = "loading" | "success" | "empty" | "error";

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  renderActions?: (item: T) => ReactNode;
  page: number;
  totalPages: number;
  nextPage: () => void;
  prevPage: () => void;
  /**
   * Explicit async state. Defaults derived for backwards compatibility:
   * when omitted, a non-empty list is "success" and an empty list is "empty".
   * Pages must pass this explicitly so `loading` never shows the empty state.
   */
  status?: TableStatus;
  /** Rows rendered as skeleton placeholders while in the `loading` state. */
  skeletonRows?: number;
  /** Shown when status is "error" (and no rows are available). */
  errorMessage?: string;
  /** Shown when status is "empty" (success with zero records). */
  emptyMessage?: string;
  /** Kept for callers that previously dimmed the table during refreshes. */
  refreshing?: boolean;
}

export function Table<T>({
  data,
  columns,
  renderActions,
  page,
  totalPages,
  nextPage,
  prevPage,
  status,
  skeletonRows = 5,
  errorMessage = "Erro ao carregar os registros.",
  emptyMessage = "Nenhum registro encontrado.",
  refreshing = false,
}: TableProps<T>) {
  const resolvedStatus: TableStatus =
    status ?? (data.length > 0 ? "success" : "empty");
  const colSpan = columns.length + (renderActions ? 1 : 0);
  // During background refreshes keep showing the previous rows (dimmed)
  // instead of flashing skeletons — the "loading" status is only for the
  // initial load where there is nothing to show yet.
  const showSkeleton = resolvedStatus === "loading" && data.length === 0;
  const showError = resolvedStatus === "error" && data.length === 0;
  const showEmpty = resolvedStatus === "empty" && data.length === 0;

  return (
    <div className={styles.container}>
      <div className={styles.tableContainer}>
        <table className={styles.table} aria-busy={resolvedStatus === "loading"}>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index} className={styles.th}>
                  {column.header}
                </th>
              ))}
              {renderActions && <th className={`${styles.th} ${styles.actionsHeader}`}>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {showSkeleton ? (
              Array.from({ length: skeletonRows }, (_, rowIndex) => (
                <tr key={rowIndex} className={styles.tr} aria-hidden="true">
                  {columns.map((_, colIndex) => (
                    <td key={colIndex} className={styles.td}>
                      <span
                        className={`${styles.skeleton} ${colIndex === 0 ? styles.skeletonWide : ""}`}
                      />
                    </td>
                  ))}
                  {renderActions && (
                    <td className={styles.td}>
                      <div className={styles.actionsContainer}>
                        <span className={styles.skeleton} style={{ width: 72 }} />
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : showError ? (
              <tr>
                <td colSpan={colSpan} className={styles.emptyRow} role="alert">
                  {errorMessage}
                </td>
              </tr>
            ) : showEmpty ? (
              <tr>
                <td colSpan={colSpan} className={styles.emptyRow}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`${styles.tr} ${refreshing ? styles.refreshing : ""}`}
                >
                  {columns.map((column, colIndex) => (
                    <td key={colIndex} className={styles.td}>
                      {column.render(item)}
                    </td>
                  ))}
                  {renderActions && (
                    <td className={styles.td}>
                      <div className={styles.actionsContainer}>
                        {renderActions(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>


      <div className={styles.buttons}>
        <button
        className={styles.actionButton}
        disabled={page === 0 || resolvedStatus === "loading"}
        onClick={prevPage}
        >
            Anterior
        </button>

        <span className={styles.pageNumber}>
          {page + 1}
        </span>

        <button
        className={styles.actionButton}
        disabled={page + 1 === totalPages || totalPages === 0 || resolvedStatus === "loading"}
        onClick={nextPage}
        >
            Próxima
        </button>
      </div>
    </div>
  );
}
