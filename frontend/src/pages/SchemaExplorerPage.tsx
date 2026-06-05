import { useEffect, useState } from 'react'
import { TextField, Button, Card, CardContent, Typography, Grid, CircularProgress, List, ListItem, ListItemText, Divider, Box } from '@mui/material'
import PageHeader from '../components/PageHeader'
import SchemaTree from '../components/SchemaTree'
import { fetchConnections } from '../api/connections'
import { fetchSchema, TableSchema } from '../api/schema'
import { saveSnapshotGraph, fetchSnapshotsGraph } from '../api/graphql'

type SnapshotRecord = {
  id: string
  connectionId: string
  workspace: string
  createdAt: string
}

export default function SchemaExplorerPage() {
  const [connections, setConnections] = useState([])
  const [selectedConnection, setSelectedConnection] = useState<string>('')
  const [schema, setSchema] = useState<TableSchema[]>([])
  const [loading, setLoading] = useState(false)
  const [snapshotLoading, setSnapshotLoading] = useState(false)
  const [snapshots, setSnapshots] = useState<SnapshotRecord[]>([])
  const [snapshotWorkspace, setSnapshotWorkspace] = useState('default')

  useEffect(() => {
    fetchConnections().then((list) => {
      setConnections(list)
      if (list.length) setSelectedConnection(list[0].id)
    })
  }, [])

  const loadSchema = async () => {
    if (!selectedConnection) return
    setLoading(true)
    const result = await fetchSchema(selectedConnection)
    setSchema(result.tables)
    setLoading(false)
  }

  const loadSnapshots = async () => {
    if (!selectedConnection) return
    setSnapshotLoading(true)
    const response = await fetchSnapshotsGraph(selectedConnection, snapshotWorkspace)
    setSnapshots(response.snapshots || [])
    setSnapshotLoading(false)
  }

  const saveSnapshot = async () => {
    if (!selectedConnection) return
    setSnapshotLoading(true)
    await saveSnapshotGraph(selectedConnection, snapshotWorkspace)
    await loadSnapshots()
    setSnapshotLoading(false)
  }

  return (
    <>
      <PageHeader title="Schema Explorer" subtitle="Browse tables, columns and foreign key relationships." />
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Connection"
                value={selectedConnection}
                onChange={(event) => setSelectedConnection(event.target.value)}
                SelectProps={{ native: true }}
              >
                {connections.map((conn: any) => (
                  <option key={conn.id} value={conn.id}>
                    {conn.name}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Button fullWidth variant="contained" onClick={loadSchema} disabled={!selectedConnection}>
                {loading ? 'Loading...' : 'Load schema'}
              </Button>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Button fullWidth variant="outlined" onClick={saveSnapshot} disabled={!selectedConnection || snapshotLoading}>
                {snapshotLoading ? 'Saving...' : 'Save snapshot'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} sm={8}>
              <TextField
                label="Snapshot workspace"
                value={snapshotWorkspace}
                onChange={(event) => setSnapshotWorkspace(event.target.value)}
                fullWidth
                helperText="Snapshots are grouped by workspace."
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button fullWidth variant="contained" onClick={loadSnapshots} disabled={!selectedConnection}>
                {snapshotLoading ? 'Loading...' : 'Load snapshots'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Snapshot history
          </Typography>
          {snapshotLoading ? (
            <CircularProgress />
          ) : snapshots.length === 0 ? (
            <Typography color="text.secondary">No snapshots saved yet.</Typography>
          ) : (
            <List>
              {snapshots.map((snapshot) => (
                <Box key={snapshot.id}>
                  <ListItem>
                    <ListItemText
                      primary={snapshot.id}
                      secondary={`${snapshot.createdAt} — ${snapshot.workspace}`}
                    />
                  </ListItem>
                  <Divider />
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
      {loading ? (
        <CircularProgress />
      ) : (
        <SchemaTree tables={schema} />
      )}
    </>
  )
}
