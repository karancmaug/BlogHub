import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  Tooltip,
  Divider,
  Container,
} from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import EditIcon from '@mui/icons-material/Edit';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/store';
import { logout } from '../store/authSlice';
import { toast } from 'react-toastify';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [anchorElNav, setAnchorElNav] = useState<null | HTMLElement>(null);

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleLogout = () => {
    handleCloseUserMenu();
    dispatch(logout());
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: '#111317',
        color: '#FAF7F2',
        borderBottom: '1px solid #232630',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>

          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none',
              color: 'inherit',
              gap: 1.2,
            }}
          >
            <ArticleIcon sx={{ color: '#EA580C', fontSize: 32 }} />
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 900,
                letterSpacing: '-0.02rem',
                color: '#FAF7F2',
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              Blog<span style={{ color: '#EA580C' }}>Hub</span>
            </Typography>
          </Box>

          <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
            <IconButton
              size="large"
              aria-label="open navigation menu"
              onClick={handleOpenNavMenu}
              sx={{ color: '#FAF7F2' }}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{ display: { xs: 'block', md: 'none' } }}
              slotProps={{
                paper: {
                  sx: { bgcolor: '#FAF7F2', color: '#111317' },
                },
              }}
            >
              <MenuItem onClick={handleCloseNavMenu} component={RouterLink} to="/">
                Home
              </MenuItem>
              <MenuItem onClick={handleCloseNavMenu} component={RouterLink} to="/about">
                About Us
              </MenuItem>
              <MenuItem onClick={handleCloseNavMenu} component={RouterLink} to="/contact">
                Contact
              </MenuItem>
              {isAuthenticated && (
                <MenuItem onClick={handleCloseNavMenu} component={RouterLink} to="/editor">
                  Write Article
                </MenuItem>
              )}
              {isAuthenticated && (
                <MenuItem onClick={handleCloseNavMenu} component={RouterLink} to="/dashboard">
                  My Dashboard
                </MenuItem>
              )}
              {isAuthenticated && user?.role === 'admin' && (
                <MenuItem onClick={handleCloseNavMenu} component={RouterLink} to="/admin">
                  Admin Control
                </MenuItem>
              )}
            </Menu>
          </Box>

          <Typography
            variant="h6"
            noWrap
            component={RouterLink}
            to="/"
            sx={{
              display: { xs: 'flex', md: 'none' },
              fontWeight: 900,
              color: '#FAF7F2',
              textDecoration: 'none',
            }}
          >
            Blog<span style={{ color: '#EA580C' }}>Hub</span>
          </Typography>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            <Button
              component={RouterLink}
              to="/"
              sx={{
                color: '#FAF7F2',
                fontWeight: 500,
                '&:hover': { color: '#FB923C', bgcolor: 'rgba(255,255,255,0.05)' },
              }}
            >
              Home
            </Button>
            <Button
              component={RouterLink}
              to="/about"
              sx={{
                color: '#FAF7F2',
                fontWeight: 500,
                '&:hover': { color: '#FB923C', bgcolor: 'rgba(255,255,255,0.05)' },
              }}
            >
              About Us
            </Button>
            <Button
              component={RouterLink}
              to="/contact"
              sx={{
                color: '#FAF7F2',
                fontWeight: 500,
                '&:hover': { color: '#FB923C', bgcolor: 'rgba(255,255,255,0.05)' },
              }}
            >
              Contact
            </Button>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {isAuthenticated && user ? (
              <>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<EditIcon />}
                  component={RouterLink}
                  to="/editor"
                  sx={{
                    bgcolor: '#EA580C',
                    color: '#FFFFFF',
                    '&:hover': { bgcolor: '#C2410C' },
                    display: { xs: 'none', sm: 'inline-flex' },
                    fontWeight: 600,
                  }}
                >
                  Write
                </Button>

                {user.role === 'admin' && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AdminPanelSettingsIcon />}
                    component={RouterLink}
                    to="/admin"
                    sx={{
                      color: '#FB923C',
                      borderColor: '#EA580C',
                      '&:hover': { borderColor: '#FB923C', bgcolor: 'rgba(234, 88, 12, 0.1)' },
                      display: { xs: 'none', sm: 'inline-flex' },
                    }}
                  >
                    Admin
                  </Button>
                )}

                <Tooltip title="User Profile Menu">
                  <IconButton onClick={handleOpenUserMenu} sx={{ p: 0.5 }}>
                    <Avatar
                      src={user.avatar_url || undefined}
                      alt={user.name}
                      sx={{ bgcolor: '#EA580C', color: '#FFFFFF', width: 38, height: 38, fontWeight: 700 }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                </Tooltip>

                <Menu
                  sx={{ mt: '45px' }}
                  anchorEl={anchorElUser}
                  anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                  keepMounted
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                  slotProps={{
                    paper: {
                      sx: {
                        bgcolor: '#FFFFFF',
                        border: '1px solid #EBE4D8',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      },
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111317' }}>
                      {user.name}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#605B54', fontSize: '0.8rem' }}>
                      {user.email}
                    </Typography>
                    <Chip
                      label={user.role.toUpperCase()}
                      size="small"
                      sx={{
                        mt: 0.75,
                        fontSize: '0.65rem',
                        height: 20,
                        bgcolor: user.role === 'admin' ? '#111317' : '#EA580C',
                        color: '#FAF7F2',
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                  <Divider sx={{ borderColor: '#EBE4D8' }} />
                  <MenuItem
                    onClick={() => {
                      handleCloseUserMenu();
                      navigate('/dashboard');
                    }}
                    sx={{ color: '#111317', '&:hover': { bgcolor: '#FFF4ED' } }}
                  >
                    <DashboardIcon fontSize="small" sx={{ mr: 1, color: '#EA580C' }} />
                    Dashboard
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      handleCloseUserMenu();
                      navigate('/editor');
                    }}
                    sx={{ color: '#111317', '&:hover': { bgcolor: '#FFF4ED' } }}
                  >
                    <EditIcon fontSize="small" sx={{ mr: 1, color: '#EA580C' }} />
                    New Article
                  </MenuItem>
                  {user.role === 'admin' && (
                    <MenuItem
                      onClick={() => {
                        handleCloseUserMenu();
                        navigate('/admin');
                      }}
                      sx={{ color: '#111317', '&:hover': { bgcolor: '#FFF4ED' } }}
                    >
                      <AdminPanelSettingsIcon fontSize="small" sx={{ mr: 1, color: '#EA580C' }} />
                      Admin Control
                    </MenuItem>
                  )}
                  <Divider sx={{ borderColor: '#EBE4D8' }} />
                  <MenuItem
                    onClick={handleLogout}
                    sx={{ color: '#DC2626', '&:hover': { bgcolor: '#FEF2F2' } }}
                  >
                    <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  component={RouterLink}
                  to="/login"
                  sx={{
                    color: '#FAF7F2',
                    fontWeight: 600,
                    '&:hover': { color: '#FB923C' },
                  }}
                >
                  Log in
                </Button>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="contained"
                  sx={{
                    bgcolor: '#EA580C',
                    color: '#FFFFFF',
                    '&:hover': { bgcolor: '#C2410C' },
                    borderRadius: 2,
                    fontWeight: 700,
                    px: 2.5,
                  }}
                >
                  Get Started
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
