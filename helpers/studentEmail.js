import { randomUUID } from 'node:crypto';

export function studentEmail() {
  return `student.${randomUUID()}@example.com`;
}
