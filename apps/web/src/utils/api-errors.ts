import axios from 'axios';

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 501) {
      return 'This feature is not available yet.';
    }

    const data = error.response?.data as
      | {
          message?: unknown;
          error?: unknown;
        }
      | undefined;

    if (data) {
      if (typeof data.message === 'string') {
        return data.message;
      }

      if (Array.isArray(data.message)) {
        return data.message.join(', ');
      }

      if (data.message && typeof data.message === 'object') {
        const nested = data.message as {
          message?: unknown;
          error?: unknown;
        };

        if (typeof nested.message === 'string') {
          return nested.message;
        }
        if (Array.isArray(nested.message)) {
          return nested.message.join(', ');
        }
        if (typeof nested.error === 'string') {
          return nested.error;
        }
      }

      if (typeof data.error === 'string') {
        return data.error;
      }
    }
  }

  return 'Something went wrong. Please try again.';
}
