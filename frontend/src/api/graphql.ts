import { GraphQLClient, gql } from 'graphql-request'

const endpoint = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/graphql` : 'http://localhost:8000/api/graphql'
const client = new GraphQLClient(endpoint)

export const fetchSchemaGraph = async (connectionId: string) => {
  const query = gql`
    query Schema($connectionId: String!) {
      schema(connectionId: $connectionId) {
        name
        columns {
          name
          type
          nullable
          default
          primaryKey
        }
        foreignKeys {
          name
          constrainedColumns
          referredTable
          referredColumns
        }
      }
    }
  `

  return client.request(query, { connectionId })
}

export const fetchConnectionsGraph = async (workspace?: string) => {
  const query = gql`
    query Connections($workspace: String) {
      connections(workspace: $workspace) {
        id
        name
        driver
        database
        workspace
      }
    }
  `
  return client.request(query, { workspace })
}

export const createConnectionGraph = async (connectionInput: any) => {
  const mutation = gql`
    mutation CreateConnection($connectionInput: ConnectionInput!) {
      createConnection(connectionInput: $connectionInput) {
        id
        name
        driver
        database
        workspace
      }
    }
  `

  return client.request(mutation, { connectionInput })
}

export const refreshSchemaGraph = async (connectionId: string) => {
  const mutation = gql`
    mutation RefreshSchema($connectionId: String!) {
      refreshSchema(connectionId: $connectionId)
    }
  `

  return client.request(mutation, { connectionId })
}

export const saveSnapshotGraph = async (connectionId: string, workspace?: string) => {
  const mutation = gql`
    mutation SaveSnapshot($connectionId: String!, $workspace: String) {
      saveSnapshot(connectionId: $connectionId, workspace: $workspace) {
        id
        connectionId
        workspace
        createdAt
        schema
      }
    }
  `

  return client.request(mutation, { connectionId, workspace })
}

export const fetchSnapshotsGraph = async (connectionId: string, workspace?: string) => {
  const query = gql`
    query Snapshots($connectionId: String!, $workspace: String) {
      snapshots(connectionId: $connectionId, workspace: $workspace) {
        id
        connectionId
        workspace
        createdAt
        schema
      }
    }
  `

  return client.request(query, { connectionId, workspace })
}
