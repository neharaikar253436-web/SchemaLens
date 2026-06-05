import { useEffect, useState } from 'react'
import { Button, Card, CardContent, Grid, TextField, CircularProgress } from '@mui/material'
import PageHeader from '../components/PageHeader'
import GraphCanvas from '../components/GraphCanvas'
import { fetchConnectionsGraph } from '../api/graphql'
import { fetchSchemaGraph, refreshSchemaGraph } from '../api/graphql'

type GraphTable = {
  name: string
  columns: { name: string }[]
  foreignKeys: { referred_table: string; constrained_columns: string[] }[]
}

export default function RelationshipGraphPage() {
  const [connections, setConnections] = useState<any[]>([])
  const [selectedConnection, setSelectedConnection] = useState<string>('')
  const [tables, setTables] = useState<GraphTable[]>([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchConnectionsGraph().then((data) => {
      const list = data.connections || []
      setConnections(list)
      if (list.length) setSelectedConnection(list[0].id)
    })
  }, [])

  const loadGraph = async () => {
    if (!selectedConnection) return
    setLoading(true)
    const response = await fetchSchemaGraph(selectedConnection)
    setTables(response.schema)
    setLoading(false)
  }

  const refreshGraph = async () => {
    if (!selectedConnection) return
    setRefreshing(true)
    await refreshSchemaGraph(selectedConnection)
    await loadGraph()
    setRefreshing(false)
  }

  return (
    <>
      <PageHeader title="Relationship Graph" subtitle="Visualize table connections and referential lineage." />
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} sm={5}>
              <TextField
                select
                fullWidth
                label="Connection"
                value={selectedConnection}
                onChange={(event) => setSelectedConnection(event.target.value)}
                SelectProps={{ native: true }}
              >
                {connections.map((conn) => (
                  <option key={conn.id} value={conn.id}>
                    {conn.name}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button fullWidth variant="contained" onClick={loadGraph} disabled={!selectedConnection}>
                {loading ? 'Loading graph...' : 'Render graph'}
              </Button>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Button fullWidth variant="outlined" onClick={refreshGraph} disabled={!selectedConnection || refreshing}>
                {refreshing ? 'Refreshing...' : 'Refresh schema'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      {loading ? (
        <CircularProgress />
      ) : (
        <GraphCanvas
          tables={tables.map((table) => ({
            name: table.name,
            columns: table.columns,
            foreign_keys: table.foreignKeys.map((fk) => ({
              referred_table: fk.referred_table,
              constrained_columns: fk.constrained_columns,
            })),
          }))}
        />
      )}
    </>
  )
}
