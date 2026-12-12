'use client';

import { PrintIcon } from '@/components/icons';

export function PrintButton() {
  return (
    <button type="button" className="btn btn-primary" onClick={() => window.print()}>
      <PrintIcon size={18} />
      طباعة الورقة
    </button>
  );
}
