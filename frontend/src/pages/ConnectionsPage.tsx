import { useEffect, useState } from 'react'
import { Box, Button, Card, CardContent, MenuItem, TextField, Typography, Grid, CircularProgress } from '@mui/material'
import PageHeader from '../components/PageHeader'
import { fetchConnectionsGraph, createConnectionGraph } from '../api/graphql'

type ConnectionRecord = {
  id: string
  name: string
  driver: string
  database: string
  workspace?: string
}

const drivers = [
  { value: 'sqlite', label: 'SQLite' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'mysql', label: 'MySQL' },
]

export default function ConnectionsPage() {
  const [workspace, setWorkspace] = useState('default')
  const [connections, setConnections] = useState<ConnectionRecord[]>([])
  const [form, setForm] = useState({ name: '', driver: 'sqlite', workspace: 'default', host: '', port: '', database: 'sample.db', username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadConnections('default')
  }, [])

  const loadConnections = async (workspaceFilter: string) => {
    setLoading(true)
    const response = await fetchConnectionsGraph(workspaceFilter)
    setConnections(response.connections || [])
    setLoading(false)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    await createConnectionGraph({
      name: form.name,
      driver: form.driver,
      host: form.host || undefined,
      port: form.port ? Number(form.port) : undefined,
      database: form.database,
      username: form.username || undefined,
      password: form.password || undefined,
      workspace: form.workspace || 'default',
    })
    setSaving(false)
    loadConnections(workspace)
  }

  return (
    <>
      <PageHeader title="Database Connections" subtitle="Register databases so SchemaLens can inspect metadata." />
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add connection
              </Typography>
              <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
                <TextField label="Friendly name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
                <TextField select label="Driver" value={form.driver} onChange={(event) => setForm({ ...form, driver: event.target.value })}>
                  {drivers.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField label="Workspace" value={form.workspace} onChange={(event) => setForm({ ...form, workspace: event.target.value })} helperText="Use workspace names to isolate connection groups." />
                {form.driver !== 'sqlite' ? (
                  <>
                    <TextField label="Host" value={form.host} onChange={(event) => setForm({ ...form, host: event.target.value })} />
                    <TextField label="Port" value={form.port} onChange={(event) => setForm({ ...form, port: event.target.value })} />
                  </>
                ) : null}
                <TextField label="Database" value={form.database} onChange={(event) => setForm({ ...form, database: event.target.value })} required />
                {form.driver !== 'sqlite' ? (
                  <>
                    <TextField label="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
                    <TextField label="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                  </>
                ) : null}
                <Button type="submit" variant="contained" disabled={saving}>
                  {saving ? 'Saving...' : 'Create connection'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Registered connections
              </Typography>
              <TextField
                label="Workspace filter"
                value={workspace}
                onChange={(event) => {
                  const next = event.target.value
                  setWorkspace(next)
                  loadConnections(next)
                }}
                fullWidth
                sx={{ mb: 2 }}
              />
              {loading ? (
                <CircularProgress size={24} />
              ) : connections.length === 0 ? (
                <Typography color="text.secondary">No database connections configured yet.</Typography>
              ) : (
                connections.map((conn) => (
                  <Box key={conn.id} sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1">{conn.name}</Typography>
                    <Typography color="text.secondary">
                      {conn.driver} — {conn.database} — {conn.workspace || 'default'}
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}
