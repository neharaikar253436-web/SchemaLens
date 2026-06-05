import { apiClient } from './client'

export interface TableColumn {
  name: string
  type: string
  nullable: boolean
  default?: string | null
  primary_key: boolean
}

export interface ForeignKey {
  name?: string | null
  constrained_columns: string[]
  referred_table: string
  referred_columns: string[]
}

export interface TableSchema {
  name: string
  columns: TableColumn[]
  foreign_keys: ForeignKey[]
}

export async function fetchSchema(connectionId: string) {
  const response = await apiClient.get<{ tables: TableSchema[] }>(`/schema/${connectionId}`)
  return response.data
}

export async function exportSchema(connectionId: string) {
  const response = await apiClient.get<{ connection_id: string; tables: TableSchema[] }>(`/schema/${connectionId}/export`)
  return response.data
}

export async function searchSchema(connectionId: string, q: string) {
  const response = await apiClient.get(`/search`, { params: { connection_id: connectionId, q } })
  return response.data
}
