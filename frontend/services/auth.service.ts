import { apiRequest } from '@/lib/api-client';

import type { LoginResponse } from '@/types';

export const authService = {
  login(email: string, password: string): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/v1/auth/login', {
      method: 'POST',
      requireAuth: false,
      body: JSON.stringify({ email, password }),
    });
  },
};
