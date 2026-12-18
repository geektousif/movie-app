export const env = {
  useMock: process.env.EXPO_PUBLIC_USE_MOCK !== 'false',
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000',
} as const;