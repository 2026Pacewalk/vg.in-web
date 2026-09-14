'use client';

import { Icon } from '@/components/Icons';
import type { RsvpRow } from '@/lib/types';

/** Wraps a value so commas, quotes and newlines survive Excel. */
function cell(value: unknown): string {
  const s = value == null ? '' : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

const HEADERS = ['Name', 'Phone', 'Email', 'Attending', 'Guests', 'Ceremonies', 'Message', 'Received'];

export function ExportCsvButton({ rows, filename }: { rows: RsvpRow[]; filename: string }) {
  function download() {
    const lines = [
      HEADERS.join(','),
      ...rows.map((r) =>
        [
          cell(r.name),
          cell(r.phone),
          cell(r.email),
          cell(r.attending === 'yes' ? 'Yes' : 'No'),
          cell(r.guests),
          cell(r.events.join('; ')),
          cell(r.message),
          cell(new Date(r.created_at).toLocaleString('en-IN')),
        ].join(','),
      ),
    ];

    // BOM so Excel opens Indian names and rupee signs as UTF-8.
    const blob = new Blob(['﻿' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <button className="btn btn--sm" type="button" onClick={download} disabled={rows.length === 0}>
      <Icon name="i-download" width={14} height={14} />
      Export CSV
    </button>
  );
}
