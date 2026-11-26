import axios from "axios";

// Достаём текст ошибки из ответа бэкенда (NestJS кладёт его в message).
// Вместо `catch (err: any)` в каждом компоненте — одна функция с проверкой типа.
export function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const message = err.response?.data?.message;
    // ValidationPipe может вернуть массив сообщений
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return fallback;
}
