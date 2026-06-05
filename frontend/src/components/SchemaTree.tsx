import { Accordion, AccordionSummary, AccordionDetails, Typography, List, ListItem, ListItemText, Divider } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import type { TableSchema } from '../api/schema'

interface SchemaTreeProps {
  tables: TableSchema[]
}

export default function SchemaTree({ tables }: SchemaTreeProps) {
  return (
    <div>
      {tables.map((table) => (
        <Accordion key={table.name} disableGutters>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6">{table.name}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="subtitle2" gutterBottom>
              Columns
            </Typography>
            <List dense>
              {table.columns.map((column) => (
                <ListItem key={column.name}>
                  <ListItemText
                    primary={`${column.name} : ${column.type}`}
                    secondary={[column.nullable ? 'nullable' : 'required', column.primary_key ? 'primary key' : ''].filter(Boolean).join(' • ')}
                  />
                </ListItem>
              ))}
            </List>
            {table.foreign_keys.length > 0 ? (
              <>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Foreign keys</Typography>
                <List dense>
                  {table.foreign_keys.map((fk, index) => (
                    <ListItem key={`${table.name}-fk-${index}`}>
                      <ListItemText
                        primary={`${fk.constrained_columns.join(', ')} → ${fk.referred_table}(${fk.referred_columns.join(', ')})`}
                        secondary={fk.name || 'unnamed'}
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            ) : null}
          </AccordionDetails>
        </Accordion>
      ))}
    </div>
  )
}
