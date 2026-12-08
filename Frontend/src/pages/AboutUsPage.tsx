import React from 'react';
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Paper,
  Divider,
} from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';
import WebIcon from '@mui/icons-material/Web';
import CodeIcon from '@mui/icons-material/Code';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import GroupIcon from '@mui/icons-material/Group';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';

export interface ArchitectureTier {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export interface CoreCapability {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export interface Builder {
  name: string;
  role: string;
  bio: string;
  avatar: string;
}

const ARCHITECTURE_TIERS: ArchitectureTier[] = [
  {
    icon: <WebIcon fontSize="large" color="primary" />,
    title: 'Presentation Layer (React SPA)',
    description:
      'Engineered with React.js (Vite), Material UI (MUI), and Tailwind CSS for responsive layouts, clean typography, and fast component rendering.',
  },
  {
    icon: <CodeIcon fontSize="large" color="secondary" />,
    title: 'Application Business Logic (Node/Express)',
    description:
      'A RESTful Node.js + Express API managing stateless JWT authentication, RBAC middleware authorization, request validation, and multer uploads.',
  },
  {
    icon: <StorageIcon fontSize="large" color="success" />,
    title: 'Relational Persistence (MySQL 8.0 + Pool)',
    description:
      'Normalized across 3NF tables with strict foreign keys, cascading constraints, junction tables for tags/likes/bookmarks, and transactional queries.',
  },
];

const CORE_CAPABILITIES: CoreCapability[] = [
  {
    icon: <SecurityIcon sx={{ fontSize: 34, color: '#EA580C' }} />,
    title: 'Stateless JWT & RBAC',
    description: 'Role-based access control separating regular readers, editors, and platform administrators.',
  },
  {
    icon: <SpeedIcon sx={{ fontSize: 34, color: '#EA580C' }} />,
    title: 'High-Speed Discovery',
    description: 'Indexed MySQL full-text filtering, tag categorization, and paginated article feeds.',
  },
  {
    icon: <GroupIcon sx={{ fontSize: 34, color: '#EA580C' }} />,
    title: 'Community Engagement',
    description: 'Interactive likes, bookmarks, threaded comments, and author profile pages.',
  },
  {
    icon: <AutoStoriesIcon sx={{ fontSize: 34, color: '#EA580C' }} />,
    title: 'Distraction-Free Authoring',
    description: 'Dedicated article editor supporting drafts, markdown formatting shortcuts, and cover images.',
  },
];

const BUILDERS: Builder[] = [
  {
    name: 'Karan Shah',
    role: 'Full-Stack Architect',
    bio: 'Designed the 3NF MySQL schema, Express REST APIs, and JWT authentication pipeline.',
    avatar: 'https://i.pravatar.cc/150?img=11',
  },
  {
    name: 'Jivika Ravi Kamble',
    role: 'Frontend & UI Engineer',
    bio: 'Crafted the React SPA, Material UI + Tailwind theme, and Redux state management.',
    avatar: 'https://i.pravatar.cc/150?img=5',
  },
  {
    name: 'Shweta Uday Nimbalkar',
    role: 'Database & QA Engineer',
    bio: 'Implemented relational constraints, admin moderation workflows, and form validation.',
    avatar: 'https://i.pravatar.cc/150?img=9',
  },
];

export default function AboutUsPage(): React.JSX.Element {
  return (
    <Box className="min-h-screen pb-16 bg-[#FAF7F2]">
      <Paper
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #181A20 0%, #111317 100%)',
          color: '#FAF7F2',
          py: 10,
          px: 4,
          mb: 10,
          textAlign: 'center',
          borderRadius: 0,
          borderBottom: '3px solid #EA580C',
        }}
      >
        <Container maxWidth="md">
          <Chip
            label="About Our Platform"
            sx={{ bgcolor: '#EA580C', color: '#FFFFFF', fontWeight: 700, mb: 3 }}
          />
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900, color: '#FAF7F2', mb: 3 }} className="tracking-tight">
            Empowering Voices, Sharing Knowledge
          </Typography>
          <Typography variant="body1" sx={{ color: '#D8D3C8', fontSize: '1.1rem', lineHeight: 1.75 }}>
            Our Blog Publishing Platform is built to provide modern writers and curious readers with a seamless,
            high-performance environment for exchanging ideas, technical tutorials, and creative stories.
          </Typography>
        </Container>
      </Paper>

      <Container maxWidth="lg">
        {/* Our Philosophy */}
        <Box className="mb-14 text-center max-w-3xl mx-auto">
          <Typography variant="overline" sx={{ color: '#EA580C', fontWeight: 800, letterSpacing: 2 }}>
            OUR PHILOSOPHY
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#111317', mt: 1, mb: 2 }}>
            Open Knowledge, Clean Engineering
          </Typography>
          <Typography variant="body1" sx={{ color: '#605B54', lineHeight: 1.8 }}>
            We believe great writing deserves a clutter-free reading experience backed by reliable, transparent
            software architecture. Every feature—from relational tag indexing to role-based moderation—is crafted
            for clarity, speed, and security.
          </Typography>
        </Box>

        <Divider sx={{ mb: 12, borderColor: '#EBE4D8' }} />

        {/* 3-Tier Architecture */}
        <Box className="mb-14">
          <Box className="text-center mb-10">
            <Typography variant="overline" sx={{ color: '#EA580C', fontWeight: 800, letterSpacing: 2 }}>
              SYSTEM ARCHITECTURE
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 900, color: '#111317', mt: 1 }}>
              3-Tier Client-Server Architecture
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {ARCHITECTURE_TIERS.map((tier, idx) => (
              <Grid size={{ xs: 12, md: 4 }} key={idx}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    p: 4,
                    borderRadius: 3,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #EFE8DE',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 12px rgba(17, 19, 23, 0.03)',
                  }}
                >
                  <CardContent sx={{ p: 0 }}>
                    <Box className="mb-4">{tier.icon}</Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 800, color: '#111317' }}>
                      {tier.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#605B54', lineHeight: 1.6 }}>
                      {tier.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Divider sx={{ mb: 12, borderColor: '#EBE4D8' }} />

        {/* Core Capabilities */}
        <Box className="mb-14">
          <Box className="text-center mb-10">
            <Typography variant="overline" sx={{ color: '#EA580C', fontWeight: 800, letterSpacing: 2 }}>
              CORE CAPABILITIES
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 900, color: '#111317', mt: 1 }}>
              Built for Modern Publishing
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {CORE_CAPABILITIES.map((cap, idx) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    p: 3,
                    borderRadius: 3,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #EFE8DE',
                  }}
                >
                  <Box className="mb-3">{cap.icon}</Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#111317', mb: 1, fontSize: '1.05rem' }}>
                    {cap.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#605B54', lineHeight: 1.6 }}>
                    {cap.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Divider sx={{ mb: 12, borderColor: '#EBE4D8' }} />

        {/* The Builders */}
        <Box className="mb-8">
          <Box className="text-center mb-10">
            <Typography variant="overline" sx={{ color: '#EA580C', fontWeight: 800, letterSpacing: 2 }}>
              THE BUILDERS
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 900, color: '#111317', mt: 1 }}>
              Meet the Engineering Team
            </Typography>
          </Box>

          <Grid container spacing={4} sx={{ justifyContent: 'center' }}>
            {BUILDERS.map((builder, idx) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    textAlign: 'center',
                    py: 5,
                    px: 3,
                    borderRadius: 3,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #EFE8DE',
                    boxShadow: '0 4px 12px rgba(17, 19, 23, 0.03)',
                  }}
                >
                  <Avatar
                    src={builder.avatar}
                    alt={builder.name}
                    sx={{ width: 84, height: 84, mx: 'auto', mb: 2, border: '3px solid #EA580C' }}
                  />
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#111317' }}>
                    {builder.name}
                  </Typography>
                  <Chip
                    label={builder.role}
                    size="small"
                    sx={{ bgcolor: '#FFF4ED', color: '#EA580C', fontWeight: 700, mt: 1, mb: 2 }}
                  />
                  <Typography variant="body2" sx={{ color: '#605B54', lineHeight: 1.6 }}>
                    {builder.bio}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}
