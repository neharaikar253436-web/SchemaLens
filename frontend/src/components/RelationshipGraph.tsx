import { Card, CardContent, Typography, Box } from '@mui/material'
import type { TableSchema } from '../api/schema'

interface RelationshipGraphProps {
  tables: TableSchema[]
}

export default function RelationshipGraph({ tables }: RelationshipGraphProps) {
  const nodes = tables.map((table, index) => ({
    id: table.name,
    x: 120 + (index % 4) * 220,
    y: 60 + Math.floor(index / 4) * 160,
  }))

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Relationship graph overview
        </Typography>
        <Box sx={{ position: 'relative', minHeight: 400, border: '1px solid #e0e0e0', borderRadius: 2, overflow: 'hidden' }}>
          {tables.flatMap((table) =>
            table.foreign_keys.map((fk, index) => {
              const source = nodes.find((n) => n.id === table.name)
              const target = nodes.find((n) => n.id === fk.referred_table)
              if (!source || !target) return null
              const x1 = source.x + 110
              const y1 = source.y + 40
              const x2 = target.x + 10
              const y2 = target.y + 20
              return (
                <svg key={`${table.name}-${index}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1976d2" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                      <polygon points="0 0, 10 3.5, 0 7" fill="#1976d2" />
                    </marker>
                  </defs>
                </svg>
              )
            }),
          )}
          {nodes.map((node) => (
            <Box
              key={node.id}
              sx={{
                position: 'absolute',
                top: node.y,
                left: node.x,
                width: 180,
                p: 2,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                boxShadow: 1,
              }}
            >
              <Typography variant="subtitle1">{node.id}</Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  )
}
