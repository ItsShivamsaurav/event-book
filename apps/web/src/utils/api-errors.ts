import axios from 'axios';

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 501) {
      return 'This feature is not available yet.';
    }
    if (error.response?.data && typeof error.response.data === 'object') {
      const data = error.response.data as { message?: string | { message?: string[] } };
      if (typeof data.message === 'string') return data.message;
      if (Array.isArray(data.message?.message)) return data.message.message.join(', ');
    }
  }
  return 'Something went wrong. Please try again.';
}
