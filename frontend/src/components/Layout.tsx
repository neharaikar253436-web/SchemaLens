import { Container, AppBar, Toolbar, Typography, Button, Box } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

const nav = [
  { label: 'Dashboard', path: '/' },
  { label: 'Connections', path: '/connections' },
  { label: 'Schema Explorer', path: '/explorer' },
  { label: 'Relationships', path: '/relationships' },
  { label: 'Search', path: '/search' },
]

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            SchemaLens
          </Typography>
          <Box>
            {nav.map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                color="inherit"
                size="small"
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4, mb: 4 }}>{children}</Container>
    </>
  )
}
