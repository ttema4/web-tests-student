import { readFile } from 'node:fs/promises';
import { advertisementData, photoPath } from './advertisementData.js';

export function isAdvertisementCreation(request, baseURL) {
  const url = new URL(request.url());
  return request.method() === 'POST'
    && url.origin === new URL(baseURL).origin
    && url.pathname === '/api/v1/advertisement';
}

export class TestAdvertisements {
  constructor(request, auth, baseURL) {
    this.request = request;
    this.ownerId = auth.user.id;
    this.headers = { Authorization: `Bearer ${auth.token}` };
    this.baseURL = baseURL;
    this.ids = new Set();
  }

  register(advertisement) {
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(advertisement.id)) {
      throw new Error('Ответ создания не содержит UUID объявления');
    }
    this.ids.add(advertisement.id);
    return advertisement;
  }

  async create(overrides = {}) {
    const data = advertisementData(overrides);
    const response = await this.request.post('/api/v1/advertisement', {
      headers: this.headers,
      multipart: {
        ...data,
        photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: await readFile(photoPath) },
      },
    });
    if (response.status() !== 201) {
      throw new Error(`Подготовка объявления: ожидался HTTP 201, получен ${response.status()}`);
    }
    const created = this.register(await response.json());
    if (created.user_id !== this.ownerId || !created.photos?.length) {
      throw new Error(`Некорректный владелец или отсутствует фото у подготовленного объявления ${created.id}`);
    }
    return { ...data, id: created.id };
  }

  watch(page) {
    const pending = new Set();
    const errors = [];
    const listener = response => {
      if (!isAdvertisementCreation(response.request(), this.baseURL) || response.status() !== 201) return;
      const task = response.json()
        .then(ad => this.register(ad))
        .catch(error => errors.push(error))
        .finally(() => pending.delete(task));
      pending.add(task);
    };
    page.on('response', listener);
    return async () => {
      page.off('response', listener);
      await Promise.all(pending);
      if (errors.length) throw new AggregateError(errors, 'Не удалось сохранить UUID созданного через UI объявления');
    };
  }

  async cleanup() {
    const errors = [];
    for (const id of this.ids) {
      try {
        const response = await this.request.get('/api/v1/advertisement', { params: { id }, headers: this.headers });
        if (response.status() === 404) continue;
        if (response.status() !== 200) throw new Error(`Проверка владельца ${id}: HTTP ${response.status()}`);
        const advertisement = await response.json();
        if (advertisement.id !== id || advertisement.user_id !== this.ownerId) {
          throw new Error(`Удаление ${id} запрещено: UUID или владелец не совпадает`);
        }
        const deleted = await this.request.delete('/api/v1/advertisement', { params: { id }, headers: this.headers });
        if (deleted.status() !== 204) throw new Error(`Удаление ${id}: HTTP ${deleted.status()}`);
      } catch (error) {
        errors.push(error);
      }
    }
    if (errors.length) throw new AggregateError(errors, 'Не удалось очистить объявления текущего теста');
  }
}
