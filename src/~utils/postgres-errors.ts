interface DatabaseError {
  code?: unknown;
  cause?: unknown;
  driverError?: unknown;
}

function isDatabaseError(value: unknown): value is DatabaseError {
  return typeof value === 'object' && value !== null;
}

export function isPostgresUniqueViolation(error: unknown): boolean {
  const visited = new Set<object>();
  const pending: unknown[] = [error];

  while (pending.length > 0) {
    const current = pending.pop();
    if (!isDatabaseError(current) || visited.has(current)) {
      continue;
    }

    visited.add(current);
    if (current.code === '23505') {
      return true;
    }

    pending.push(current.cause, current.driverError);
  }

  return false;
}
