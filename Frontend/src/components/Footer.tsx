import React from 'react';
import { Box, Container, Grid, Typography, Link, IconButton, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import GitHubIcon from '@mui/icons-material/GitHub';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import ArticleIcon from '@mui/icons-material/Article';

export const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: '#111317',
        color: '#D8D3C8',
        py: 6,
        mt: 'auto',
        borderTop: '1px solid #232630',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ mb: 4 }}>

          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <ArticleIcon sx={{ color: '#EA580C', fontSize: 28 }} />
              <Typography variant="h6" sx={{ color: '#FAF7F2', fontWeight: 900 }}>
                Blog<span style={{ color: '#EA580C' }}>Hub</span>
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2, lineHeight: 1.6, color: '#B6B0A3' }}>
              A modern blog publishing and reading platform built with React, Material UI, Tailwind
              CSS, Express, and MySQL. Styled with an editorial cream, ink black, and orange aesthetic.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton size="small" sx={{ color: '#D8D3C8', '&:hover': { color: '#EA580C' } }}>
                <GitHubIcon fontSize="small" />
              </IconButton>
              <IconButton size="small" sx={{ color: '#D8D3C8', '&:hover': { color: '#EA580C' } }}>
                <TwitterIcon fontSize="small" />
              </IconButton>
              <IconButton size="small" sx={{ color: '#D8D3C8', '&:hover': { color: '#EA580C' } }}>
                <LinkedInIcon fontSize="small" />
              </IconButton>
            </Box>
          </Grid>

          <Grid size={{ xs: 6, sm: 4, md: 3 }}>
            <Typography variant="subtitle1" sx={{ color: '#FAF7F2', fontWeight: 700, mb: 2 }}>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link
                component={RouterLink}
                to="/"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Home Articles
              </Link>
              <Link
                component={RouterLink}
                to="/about"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                About Platform
              </Link>
              <Link
                component={RouterLink}
                to="/contact"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Contact & Support
              </Link>
              <Link
                component={RouterLink}
                to="/dashboard"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                User Dashboard
              </Link>
            </Box>
          </Grid>

          <Grid size={{ xs: 6, sm: 4, md: 3 }}>
            <Typography variant="subtitle1" sx={{ color: '#FAF7F2', fontWeight: 700, mb: 2 }}>
              Categories
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link
                component={RouterLink}
                to="/?tag=Technology"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Technology
              </Link>
              <Link
                component={RouterLink}
                to="/?tag=Web%20Dev"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Web Development
              </Link>
              <Link
                component={RouterLink}
                to="/?tag=Design"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Design & UX
              </Link>
              <Link
                component={RouterLink}
                to="/?tag=Productivity"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Productivity
              </Link>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 4, md: 2 }}>
            <Typography variant="subtitle1" sx={{ color: '#FAF7F2', fontWeight: 700, mb: 2 }}>
              Legal
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link
                href="#"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Privacy Policy
              </Link>
              <Link
                href="#"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Terms of Service
              </Link>
              <Link
                href="#"
                sx={{ color: '#B6B0A3', '&:hover': { color: '#FB923C' } }}
                underline="none"
              >
                Code of Conduct
              </Link>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: '#232630', mb: 3 }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Typography variant="body2" sx={{ fontSize: '0.85rem', color: '#B6B0A3' }}>
            &copy; {new Date().getFullYear()} BlogHub Platform. All rights reserved.
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.85rem', color: '#EA580C', fontWeight: 600 }}>
            Cream • Ink Black • Orange Editorial Design
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
