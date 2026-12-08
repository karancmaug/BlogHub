import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Avatar,
  Paper,
  Button,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  CircularProgress,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ArticleIcon from '@mui/icons-material/Article';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CheckIcon from '@mui/icons-material/Check';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import blogImage from '../assets/hero.png';

interface AuthorData {
  id: number;
  name: string;
  role: string;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  totalPosts: number;
  totalLikes: number;
  totalViews: number;
}

interface AuthorPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  cover_image: string | null;
  views_count: number;
  likes_count: number;
  created_at: string;
}

export default function AuthorProfilePage(): React.ReactNode {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [author, setAuthor] = useState<AuthorData | null>(null);
  const [posts, setPosts] = useState<AuthorPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);

  useEffect(() => {
    const fetchAuthorData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts/author/${id}`);
        setAuthor(res.data.author);
        setPosts(res.data.posts || []);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Author not found';
        toast.error(errorMsg);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAuthorData();
    }
  }, [id, navigate]);

  const handleFollowToggle = () => {
    setIsFollowing(!isFollowing);
    if (!isFollowing) {
      toast.success(`You are now following ${author?.name}`);
    } else {
      toast.info(`Unfollowed ${author?.name}`);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 16 }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  if (!author) return null;

  return (
    <Box className="min-h-screen py-12 bg-[#FAF7F2]">
      <Container maxWidth="lg">

        <Paper elevation={0} sx={{ p: { xs: 4, sm: 5 }, borderRadius: 3, mb: 8, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
          <Box className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <Avatar
              src={author.avatar_url || undefined}
              alt={author.name}
              sx={{ width: 110, height: 110, bgcolor: '#111317', color: '#FAF7F2', fontSize: '2.5rem', fontWeight: 800 }}
              className="shadow-sm"
            >
              {author.name.charAt(0).toUpperCase()}
            </Avatar>

            <Box className="flex-1 text-center sm:text-left">
              <Box className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#111317' }}>
                    {author.name}
                  </Typography>
                  <Box className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                    <Chip
                      label={author.role.toUpperCase()}
                      size="small"
                      sx={{
                        bgcolor: author.role === 'admin' ? '#111317' : '#EA580C',
                        color: '#FAF7F2',
                        fontWeight: 700,
                        fontSize: '0.7rem',
                      }}
                    />
                    <Box className="flex items-center gap-1 text-[#605B54] text-sm">
                      <CalendarMonthIcon sx={{ fontSize: 16 }} />
                      <span>
                        Member since{' '}
                        {new Date(author.created_at).toLocaleDateString(undefined, {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </Box>
                  </Box>
                </Box>

                <Button
                  variant={isFollowing ? 'outlined' : 'contained'}
                  startIcon={isFollowing ? <CheckIcon /> : <PersonAddIcon />}
                  onClick={handleFollowToggle}
                  sx={{
                    borderRadius: 3,
                    px: 3,
                    fontWeight: 700,
                    bgcolor: isFollowing ? 'transparent' : '#EA580C',
                    color: isFollowing ? '#111317' : '#FFFFFF',
                    borderColor: isFollowing ? '#111317' : '#EA580C',
                    '&:hover': {
                      bgcolor: isFollowing ? '#FAF7F2' : '#C2410C',
                    },
                  }}
                >
                  {isFollowing ? 'Following' : 'Follow Author'}
                </Button>
              </Box>

              <Typography variant="body1" sx={{ color: '#2E3038', mt: 2, maxWidth: '42rem', lineHeight: 1.6 }}>
                {author.bio || 'Author has not added a biography yet.'}
              </Typography>

              <Box className="flex items-center justify-center sm:justify-start gap-8 mt-6 pt-5 border-t border-[#F3EDE2] flex-wrap">
                <Box className="flex items-center gap-2">
                  <ArticleIcon sx={{ color: '#EA580C' }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#111317', lineHeight: 1 }}>
                      {author.totalPosts}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#888277' }}>
                      Articles
                    </Typography>
                  </Box>
                </Box>

                <Box className="flex items-center gap-2">
                  <ThumbUpIcon sx={{ color: '#FB923C' }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#111317', lineHeight: 1 }}>
                      {author.totalLikes}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#888277' }}>
                      Total Likes
                    </Typography>
                  </Box>
                </Box>

                <Box className="flex items-center gap-2">
                  <VisibilityIcon sx={{ color: '#111317' }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#111317', lineHeight: 1 }}>
                      {author.totalViews}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#888277' }}>
                      Total Views
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Paper>

        <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317', mb: 4 }}>
          Published Articles ({posts.length})
        </Typography>

        {posts.length === 0 ? (
          <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
            <Typography variant="body1" sx={{ color: '#605B54' }}>
              This author has not published any public articles yet.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={4}>
            {posts.map((post) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={post.id}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #EFE8DE',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(17, 19, 23, 0.08)',
                      borderColor: '#FB923C',
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="180"
                    image={post.cover_image || blogImage}
                    alt={post.title}
                    sx={{ height: 180, objectFit: 'cover', cursor: 'pointer' }}
                    onClick={() => navigate(`/posts/${post.slug || post.id}`)}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography
                      gutterBottom
                      variant="h6"
                      component="h2"
                      sx={{
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        cursor: 'pointer',
                        '&:hover': { color: 'primary.main' },
                      }}
                      onClick={() => navigate(`/posts/${post.slug || post.id}`)}
                    >
                      {post.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      {post.excerpt || 'Read the full article for more insights.'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(post.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ px: 2, pb: 2, justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', gap: 1.5, color: 'text.secondary', fontSize: '0.8rem' }}>
                      <span>{post.likes_count} likes</span>
                      <span>•</span>
                      <span>{post.views_count} views</span>
                    </Box>
                    <Button size="small" onClick={() => navigate(`/posts/${post.slug || post.id}`)}>
                      Read &rarr;
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
}
