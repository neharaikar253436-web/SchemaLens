import { apiClient } from './client'

export interface ConnectionPayload {
  name: string
  driver: 'postgresql' | 'mysql' | 'sqlite'
  host?: string
  port?: number
  database: string
  username?: string
  password?: string
}

export interface ConnectionRecord extends ConnectionPayload {
  id: string
}

export async function fetchConnections() {
  const response = await apiClient.get<ConnectionRecord[]>('/connections')
  return response.data
}

export async function createConnection(payload: ConnectionPayload) {
  const response = await apiClient.post<ConnectionRecord>('/connections', payload)
  return response.data
}
