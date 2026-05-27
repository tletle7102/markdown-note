import { apiClient } from './client'

export interface UserProfile {
  id: number
  username: string
  githubConnected: boolean
  githubRepo: string | null
}

export const userApi = {
  me: () => apiClient.get<UserProfile>('/users/me').then((r) => r.data),
  updateGithub: (githubToken: string, githubRepo: string) =>
    apiClient
      .put<UserProfile>('/users/me/github', { githubToken, githubRepo })
      .then((r) => r.data),
}
