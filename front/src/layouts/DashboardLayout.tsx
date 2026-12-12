import { Logout, Menu as MenuIcon, PersonOutline, SecurityOutlined } from '@mui/icons-material'
import { AppBar, Avatar, Box, Button, Container, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Toolbar, Tooltip, Typography } from '@mui/material'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'

const drawerWidth = 256
const navigation = [
  { label: 'Общие данные', path: '/dashboard', icon: <PersonOutline /> },
  { label: 'Безопасность', path: '/dashboard/security', icon: <SecurityOutlined /> },
]

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  if (!user) return null
  const initials = `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const drawer = (
    <Box height="100%" display="flex" flexDirection="column" bgcolor="#FBFCFB">
      <Toolbar sx={{ px: '24px !important', minHeight: '76px !important' }}><BrandLogo /></Toolbar>
      <Divider />
      <Box px={2} py={3}>
        <Typography variant="overline" color="text.secondary" fontWeight={700} px={1.5} letterSpacing=".12em">Настройки</Typography>
        <List sx={{ mt: 1 }}>
          {navigation.map((item) => {
            const selected = item.path === '/dashboard' ? location.pathname === item.path : location.pathname.startsWith(item.path)
            return (
              <ListItemButton
                key={item.path}
                component={NavLink}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                selected={selected}
                sx={{ borderRadius: 2, mb: .75, py: 1.25, '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.dark', '&:hover': { bgcolor: 'primary.light' } } }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 42 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: selected ? 700 : 500, fontSize: 14 }} />
              </ListItemButton>
            )
          })}
        </List>
      </Box>
      <Box mt="auto" p={2}>
        <Divider sx={{ mb: 2 }} />
        <Button color="inherit" fullWidth startIcon={<Logout />} onClick={handleLogout} sx={{ justifyContent: 'flex-start', color: 'text.secondary' }}>Выйти</Button>
      </Box>
    </Box>
  )

  return (
    <Box minHeight="100vh" bgcolor="background.default">
      <AppBar position="fixed" color="inherit" elevation={0} sx={{ ml: { md: `${drawerWidth}px` }, width: { md: `calc(100% - ${drawerWidth}px)` }, bgcolor: 'rgba(255,255,255,.92)', backdropFilter: 'blur(10px)', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Toolbar sx={{ minHeight: '76px !important', px: { xs: 2, sm: 4 } }}>
          <IconButton onClick={() => setMobileOpen(true)} sx={{ mr: 1.5, display: { md: 'none' } }} aria-label="Открыть меню"><MenuIcon /></IconButton>
          <Typography variant="h6" flex={1}>Настройки профиля</Typography>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box textAlign="right" display={{ xs: 'none', sm: 'block' }}>
              <Typography variant="body2" fontWeight={700}>{user.firstName} {user.lastName}</Typography>
              <Typography variant="caption" color="text.secondary">{user.email}</Typography>
            </Box>
            <Tooltip title="Ваш профиль"><Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontSize: 15, fontWeight: 700 }}>{initials}</Avatar></Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth } }}>{drawer}</Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, borderRightColor: 'divider' } }}>{drawer}</Drawer>
      </Box>
      <Box component="main" ml={{ md: `${drawerWidth}px` }} pt="76px">
        <Container maxWidth="lg" sx={{ py: { xs: 4, sm: 5 }, px: { xs: 2, sm: 4 } }}><Outlet /></Container>
      </Box>
    </Box>
  )
}
