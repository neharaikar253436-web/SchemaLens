import { useEffect, useState } from 'react'
import { Box, Button, Card, CardContent, Grid, TextField, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material'
import PageHeader from '../components/PageHeader'
import { fetchConnections } from '../api/connections'
import { searchSchema } from '../api/schema'

export default function SearchPage() {
  const [connections, setConnections] = useState([])
  const [selectedConnection, setSelectedConnection] = useState<string>('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchConnections().then((list) => {
      setConnections(list)
      if (list.length) setSelectedConnection(list[0].id)
    })
  }, [])

  const doSearch = async () => {
    if (!selectedConnection || !query) return
    setLoading(true)
    const result = await searchSchema(selectedConnection, query)
    setResults(result.results)
    setLoading(false)
  }

  return (
    <>
      <PageHeader title="Search" subtitle="Locate tables, columns, and foreign keys across a schema." />
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} sm={4}>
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
            <Grid item xs={12} sm={5}>
              <TextField
                fullWidth
                label="Search phrase"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Button fullWidth variant="contained" onClick={doSearch} disabled={!query || !selectedConnection}>
                Search
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      {loading ? (
        <CircularProgress />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Table</TableCell>
                <TableCell>Column</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Foreign Key</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {results.map((result, index) => (
                <TableRow key={index}>
                  <TableCell>{result.table}</TableCell>
                  <TableCell>{result.column || '-'}</TableCell>
                  <TableCell>{result.type || '-'}</TableCell>
                  <TableCell>{result.foreign_key || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {!loading && results.length === 0 && query ? (
        <Box mt={2}>
          <Typography color="text.secondary">No search results found.</Typography>
        </Box>
      ) : null}
    </>
  )
}
