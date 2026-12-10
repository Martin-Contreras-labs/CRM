import React from 'react'

/** Shown above the submissions list: download everything as CSV (Excel-friendly). */
export const ExportButton: React.FC = () => (
  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
    <a className="btn btn--style-secondary btn--size-small" href="/api/form-submissions/export.csv" download>
      Exportar todos a CSV
    </a>
  </div>
)
