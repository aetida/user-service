import { Box, Typography } from '@mui/material'

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Box display="inline-flex" alignItems="center" gap={1.25}>
      <Box
        aria-hidden="true"
        sx={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          border: '2px solid',
          borderColor: light ? 'rgba(255,255,255,.9)' : 'primary.main',
          display: 'grid',
          placeItems: 'center',
          '&::after': {
            content: '""',
            width: 10,
            height: 10,
            borderRadius: '50%',
            bgcolor: light ? '#F4B860' : 'secondary.main',
            transform: 'translate(8px, -7px)',
          },
        }}
      />
      <Typography
        variant="h6"
        component="span"
        sx={{ color: light ? 'white' : 'text.primary', letterSpacing: '-0.04em' }}
      >
        keeper
      </Typography>
    </Box>
  )
}
