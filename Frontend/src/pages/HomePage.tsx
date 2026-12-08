import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Chip,
  Stack,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Avatar,
  Pagination,
  Paper,
  CircularProgress,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ClearIcon from '@mui/icons-material/Clear';
import CreateIcon from '@mui/icons-material/Create';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAppSelector } from '../store/store';
import blogImage from '../assets/blog.png';

interface TagItem {
  id: number;
  name: string;
  slug: string;
}

interface PostItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  cover_image: string | null;
  views_count?: number;
  likes_count?: number;
  like_count?: number;
  comment_count?: number;
  created_at: string;
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  tags: (TagItem | string)[];
}

export default function HomePage(): React.JSX.Element {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const initialTag = searchParams.get('tag') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialPage = parseInt(searchParams.get('page') || '1', 10);

  const [posts, setPosts] = useState<PostItem[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>(initialTag);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [page, setPage] = useState<number>(initialPage);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await api.get('/posts/tags');
        const rawTags = Array.isArray(res.data) ? res.data : (res.data?.tags || []);
        const formatted = rawTags.map((t: string | TagItem, i: number) =>
          typeof t === 'string' ? { id: i + 1, name: t, slug: t.toLowerCase() } : t
        );
        setTags(formatted);
      } catch (err) {
        console.error('Failed to fetch tags', err);
      }
    };
    fetchTags();
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit: 6,
      };
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
        params.q = searchQuery.trim();
      }
      if (selectedTag && selectedTag !== 'All') {
        params.tag = selectedTag;
      }

      const res = await api.get('/posts', { params });
      setPosts(res.data.posts || []);
      const tp = res.data.totalPages || res.data.pagination?.totalPages || 1;
      setTotalPages(tp);
    } catch (err) {
      console.error('Failed to fetch posts', err);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, selectedTag]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (e.target.value) {
      newParams.set('search', e.target.value);
    } else {
      newParams.delete('search');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setPage(1);
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('search');
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleTagClick = (tag: string) => {
    setSelectedTag(tag);
    setPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (tag === 'All') {
      newParams.delete('tag');
    } else {
      newParams.set('tag', tag);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', value.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <Box className="min-h-screen bg-[#FAF7F2]">

      <Paper
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #181A20 0%, #111317 100%)',
          color: '#FAF7F2',
          py: { xs: 8, md: 10 },
          borderRadius: 0,
          borderBottom: '3px solid #EA580C',
        }}
      >
        <Container maxWidth="lg">
          <Box className="text-center max-w-3xl mx-auto">
            <Typography
              variant="overline"
              sx={{ color: '#EA580C', fontWeight: 800, letterSpacing: 2.5, display: 'block', mb: 1 }}
            >
              EDITORIAL &amp; ENGINEERING JOURNAL
            </Typography>
            <Typography variant="h2" component="h1" sx={{ fontWeight: 900, mt: 1, mb: 2, color: '#FAF7F2', fontSize: { xs: '2.2rem', md: '3.5rem' } }}>
              Explore Ideas, Tech Insights &amp; Stories
            </Typography>
            <Typography variant="body1" sx={{ color: '#B6B0A3', mb: 4, fontSize: '1.1rem', lineHeight: 1.7 }}>
              Discover articles on Web Development, Databases, UI Design, Architecture, and Software Engineering from a vibrant community of authors.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => {
                  const el = document.getElementById('articles-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                sx={{
                  bgcolor: '#EA580C',
                  '&:hover': { bgcolor: '#C2410C' },
                  color: '#FFFFFF',
                  px: 4,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(234, 88, 12, 0.4)',
                }}
              >
                Browse Articles
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<CreateIcon sx={{ color: '#EA580C' }} />}
                onClick={() => navigate(isAuthenticated ? '/editor' : '/login')}
                sx={{
                  borderColor: '#FB923C',
                  color: '#FAF7F2',
                  '&:hover': { borderColor: '#EA580C', bgcolor: 'rgba(234, 88, 12, 0.15)' },
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 700,
                }}
              >
                Write an Article
              </Button>
            </Box>
          </Box>
        </Container>
      </Paper>

      <Container maxWidth="lg" sx={{ py: 6 }} id="articles-section">

        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 6,
            borderRadius: 3,
            bgcolor: '#FFFFFF',
            border: '1px solid #EBE4D8',
            boxShadow: '0 4px 12px rgba(17, 19, 23, 0.03)',
          }}
        >
          <Grid container spacing={3} sx={{ alignItems: 'center' }}>

            <Grid size={{ xs: 12, md: 5 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search articles by title or keyword..."
                value={searchQuery}
                onChange={handleSearchChange}
                slotProps={{
                  input: {
                    sx: { bgcolor: '#FAF7F2', borderRadius: 2 },
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#EA580C' }} />
                      </InputAdornment>
                    ),
                    endAdornment: searchQuery ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={handleClearSearch}>
                          <ClearIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: { xs: 1, md: 0 } }}>
                <Chip
                  label="All Topics"
                  clickable
                  sx={{
                    bgcolor: selectedTag === 'All' ? '#EA580C' : '#FAF7F2',
                    color: selectedTag === 'All' ? '#FFFFFF' : '#111317',
                    fontWeight: 600,
                    border: '1px solid',
                    borderColor: selectedTag === 'All' ? '#EA580C' : '#EBE4D8',
                    '&:hover': {
                      bgcolor: selectedTag === 'All' ? '#C2410C' : '#FFF4ED',
                    },
                  }}
                  onClick={() => handleTagClick('All')}
                />
                {tags.map((t) => (
                  <Chip
                    key={t.id}
                    label={t.name}
                    clickable
                    sx={{
                      bgcolor: selectedTag === t.name ? '#EA580C' : '#FAF7F2',
                      color: selectedTag === t.name ? '#FFFFFF' : '#111317',
                      fontWeight: 600,
                      border: '1px solid',
                      borderColor: selectedTag === t.name ? '#EA580C' : '#EBE4D8',
                      '&:hover': {
                        bgcolor: selectedTag === t.name ? '#C2410C' : '#FFF4ED',
                      },
                    }}
                    onClick={() => handleTagClick(t.name)}
                  />
                ))}
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
            <CircularProgress size={48} />
          </Box>
        ) : posts.length === 0 ? (
          <Paper elevation={1} sx={{ p: 8, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h5" color="text.secondary" gutterBottom>
              No articles found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {searchQuery || selectedTag !== 'All'
                ? 'Try adjusting your search criteria or topic filter.'
                : 'No published articles exist in the database yet.'}
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchQuery('');
                setSelectedTag('All');
              }}
            >
              Reset Filters
            </Button>
          </Paper>
        ) : (
          <>
            <Grid container spacing={4}>
              {posts.map((post) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={post.id}>
                  <Card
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
                      height="200"
                      image={post.cover_image || blogImage}
                      alt={post.title}
                      sx={{ height: 200, objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => navigate(`/posts/${post.slug || post.id}`)}
                    />
                    <CardContent sx={{ flexGrow: 1, pb: 1 }}>

                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1.5 }}>
                        {post.tags && post.tags.length > 0 ? (
                          post.tags.slice(0, 3).map((t, idx) => {
                            const tagName = typeof t === 'string' ? t : t.name;
                            return (
                              <Chip
                                key={idx}
                                label={tagName}
                                size="small"
                                sx={{
                                  fontSize: '0.7rem',
                                  height: 22,
                                  bgcolor: '#FFF4ED',
                                  color: '#EA580C',
                                  border: '1px solid #FED7AA',
                                  fontWeight: 600,
                                  '&:hover': { bgcolor: '#EA580C', color: '#FFFFFF' },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTagClick(tagName);
                                }}
                              />
                            );
                          })
                        ) : (
                          <Chip
                            label="Article"
                            size="small"
                            sx={{ fontSize: '0.7rem', height: 22, bgcolor: '#FAF7F2', color: '#605B54' }}
                          />
                        )}
                      </Box>

                      <Typography
                        gutterBottom
                        variant="h6"
                        component="h2"
                        sx={{
                          fontWeight: 800,
                          fontSize: '1.15rem',
                          lineHeight: 1.35,
                          color: '#111317',
                          cursor: 'pointer',
                          '&:hover': { color: '#EA580C' },
                        }}
                        onClick={() => navigate(`/posts/${post.slug || post.id}`)}
                      >
                        {post.title}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          color: '#605B54',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mb: 2,
                          lineHeight: 1.6,
                        }}
                      >
                        {post.excerpt || 'Read the full story to discover more insights and details.'}
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          mt: 'auto',
                          pt: 1.5,
                          borderTop: '1px solid #F3EDE2',
                          cursor: 'pointer',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/author/${post.author_id}`);
                        }}
                      >
                        <Avatar
                          src={post.author_avatar || undefined}
                          sx={{ width: 32, height: 32, bgcolor: '#111317', color: '#FAF7F2', fontSize: '0.85rem', fontWeight: 700 }}
                        >
                          {post.author_name ? post.author_name.charAt(0).toUpperCase() : 'A'}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#111317' }}>
                            {post.author_name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#888277' }}>
                            {new Date(post.created_at).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>

                    <CardActions sx={{ px: 2, pb: 2, pt: 0, justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#888277', fontSize: '0.8rem' }}>
                          <ThumbUpOutlinedIcon sx={{ fontSize: 16, color: '#EA580C' }} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            {post.like_count ?? post.likes_count ?? 0}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#888277', fontSize: '0.8rem' }}>
                          <ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />
                          <Typography variant="caption">{post.comment_count ?? 0}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#888277', fontSize: '0.8rem' }}>
                          <VisibilityOutlinedIcon sx={{ fontSize: 16 }} />
                          <Typography variant="caption">{post.views_count ?? 0}</Typography>
                        </Box>
                      </Box>
                      <Button
                        size="small"
                        sx={{ color: '#EA580C', fontWeight: 700, '&:hover': { color: '#C2410C' } }}
                        onClick={() => navigate(`/posts/${post.slug || post.id}`)}
                      >
                        Read More &rarr;
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
