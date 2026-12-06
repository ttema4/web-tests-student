import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  return {
    title: `E2E ${randomUUID()}`,
    description: 'Тестовое объявление.',
    price: 1234,
    quantity: 2,
    ...overrides,
  };
}
