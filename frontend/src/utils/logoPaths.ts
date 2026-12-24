// The torn-ticket mark on a 64 by 64 grid: together the two parts read as N.
// public/favicon.svg draws the same shapes.
export const logoPaths = {
  ticket: 'M12 4h27a5 5 0 0 0 5 5v46a5 5 0 0 0-5 5H12a9 9 0 0 1-9-9V13a9 9 0 0 1 9-9z',
  letter: 'M14 46V18l20 28',
  stub: 'M49 4h1a9 9 0 0 1 9 9v38a9 9 0 0 1-9 9h-1a5 5 0 0 0-5-5V9a5 5 0 0 0 5-5z',
  stem: 'M51.5 18v28',
  /** Leans the torn stub away from the ticket. */
  stubLean: 'rotate(6 49 60)',
}
