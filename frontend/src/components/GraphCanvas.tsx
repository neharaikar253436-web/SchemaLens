import React from 'react'
import ReactFlow, { Background, Controls, Edge, Node, Position } from 'reactflow'
import 'reactflow/dist/style.css'

interface GraphCanvasProps {
  tables: Array<{
    name: string
    columns: Array<{ name: string }>
    foreign_keys: Array<{ referred_table: string; constrained_columns: string[] }>
  }>
}

export default function GraphCanvas({ tables }: GraphCanvasProps) {
  const nodes: Node[] = tables.map((table, index) => {
    const x = (index % 3) * 260
    const y = Math.floor(index / 3) * 160
    return {
      id: table.name,
      data: {
        label: (
          <div>
            <strong>{table.name}</strong>
            <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
              {table.columns.length} columns
            </div>
          </div>
        ),
      },
      position: { x, y },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        width: 220,
        padding: 16,
        border: '1px solid #1976d2',
        borderRadius: 12,
        background: '#f3f6ff',
      },
    }
  })

  const edges: Edge[] = tables.flatMap((table) =>
    table.foreign_keys.map((fk, index) => ({
      id: `${table.name}-${fk.referred_table}-${index}`,
      source: table.name,
      target: fk.referred_table,
      animated: true,
      label: fk.constrained_columns.join(', '),
      style: { stroke: '#1976d2' },
      labelBgPadding: [6, 4],
      labelBgBorderRadius: 4,
      labelBgStyle: { fill: '#ffffff', color: '#1976d2', fillOpacity: 0.95 },
    })),
  )

  return (
    <div style={{ width: '100%', height: '600px', border: '1px solid #e0e0e0', borderRadius: 12 }}>
      <ReactFlow nodes={nodes} edges={edges} fitView attributionPosition="bottom-left">
        <Background gap={20} size={1} />
        <Controls />
      </ReactFlow>
    </div>
  )
}
