const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body.message ?? 'Ошибка сервера.';
  } catch {
    return 'Ошибка сервера.';
  }
}

/** Текст ошибки для пользователя. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return 'Не удалось связаться с сервером. Проверьте соединение и попробуйте ещё раз.';
}

/** Данные на экране устарели: слот уже заняли (409) или бронь удалили (404). */
export function isStaleDataError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 409 || error.status === 404);
}
