import { Box, Container, Paper } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'

export function AuthLayout() {
  return (
    <Box
      component="main"
      minHeight="100vh"
      display="flex"
      alignItems="center"
      py={{ xs: 3, sm: 6 }}
      bgcolor="background.default"
    >
      <Container maxWidth="sm">
        <Box display="flex" justifyContent="center" mb={3}>
          <BrandLogo />
        </Box>
        <Paper
          elevation={0}
          sx={{
            maxWidth: 480,
            mx: 'auto',
            p: { xs: 3, sm: 5 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Outlet />
        </Paper>
      </Container>
    </Box>
  )
}
