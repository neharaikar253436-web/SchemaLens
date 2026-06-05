import { useEffect, useState } from 'react'
import { Grid, Paper, Typography, CircularProgress, Stack } from '@mui/material'
import PageHeader from '../components/PageHeader'
import { fetchConnections } from '../api/connections'

export default function DashboardPage() {
  const [connections, setConnections] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetchConnections()
      .then((list) => setConnections(list.length))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Monitor connected databases and schema metrics." />
      <Stack spacing={3}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Connected databases
          </Typography>
          {loading ? <CircularProgress size={24} /> : <Typography variant="h3">{connections}</Typography>}
          <Typography color="text.secondary">Registered connection definitions for metadata discovery.</Typography>
        </Paper>
      </Stack>
    </>
  )
}
