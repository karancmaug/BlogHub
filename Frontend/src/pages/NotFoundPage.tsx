import React from 'react';
import { Container, Box, Typography, Button, Paper } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Link as RouterLink } from 'react-router-dom';

export default function NotFoundPage(): React.JSX.Element {
  return (
    <Box className="min-h-[70vh] flex items-center justify-center py-16 bg-[#FAF7F2]">
      <Container maxWidth="sm">
        <Paper elevation={0} sx={{ p: { xs: 5, sm: 8 }, textAlign: 'center', borderRadius: 4, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE', boxShadow: '0 8px 30px rgba(17, 19, 23, 0.05)' }}>
          <SearchOffIcon sx={{ fontSize: 72, color: '#EA580C', mb: 2 }} />
          <Typography variant="h3" sx={{ fontWeight: 900, color: '#111317', mb: 1 }}>
            404
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#605B54', mb: 2 }}>
            Page Not Found
          </Typography>
          <Typography variant="body1" sx={{ color: '#605B54', mb: 4 }}>
            The page you are looking for does not exist or has been moved to another location.
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<HomeIcon />}
            component={RouterLink}
            to="/"
            sx={{ bgcolor: '#EA580C', color: '#FFFFFF', fontWeight: 700, px: 4, py: 1.5, '&:hover': { bgcolor: '#C2410C' } }}
          >
            Back to Home
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}
