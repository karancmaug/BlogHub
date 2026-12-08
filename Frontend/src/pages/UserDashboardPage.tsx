import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  Avatar,
  Stack,
  Divider,
  CircularProgress,
  IconButton,
} from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import DraftsIcon from '@mui/icons-material/Drafts';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAppDispatch, useAppSelector } from '../store/store';
import { updateUser } from '../store/authSlice';

interface PostSummary {
  id: number;
  title: string;
  slug: string;
  cover_image?: string;
  views_count: number;
  likes_count: number;
  created_at: string;
  author_name?: string;
}

interface DashboardStats {
  totalPosts: number;
  totalViews: number;
  totalLikes: number;
  totalDrafts: number;
  totalBookmarks: number;
}

export default function UserDashboardPage(): React.JSX.Element {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [tabIndex, setTabIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalDrafts: 0,
    totalBookmarks: 0,
  });
  const [published, setPublished] = useState<PostSummary[]>([]);
  const [drafts, setDrafts] = useState<PostSummary[]>([]);
  const [bookmarks, setBookmarks] = useState<PostSummary[]>([]);

  const [name, setName] = useState<string>(user?.name || '');
  const [bio, setBio] = useState<string>(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.avatar_url || '');
  const [updatingProfile, setUpdatingProfile] = useState<boolean>(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/posts/user/dashboard');
      const pub = res.data.published || [];
      const drf = res.data.drafts || [];
      const bkm = res.data.bookmarked || res.data.bookmarks || [];

      const computedStats: DashboardStats = res.data.stats || {
        totalPosts: pub.length,
        totalViews: pub.reduce(
          (acc: number, curr: Record<string, unknown>) =>
            acc + (Number(curr.views) || Number(curr.views_count) || 0),
          0
        ),
        totalLikes: pub.reduce(
          (acc: number, curr: Record<string, unknown>) =>
            acc + (Number(curr.likes) || Number(curr.likes_count) || 0),
          0
        ),
        totalDrafts: drf.length,
        totalBookmarks: bkm.length,
      };

      setStats(computedStats);
      setPublished(
        pub.map((p: Record<string, unknown>) => ({
          id: Number(p.id),
          title: String(p.title),
          slug: String(p.slug),
          cover_image: p.cover_image as string | undefined,
          views_count: Number(p.views ?? p.views_count ?? 0),
          likes_count: Number(p.likes ?? p.likes_count ?? 0),
          created_at: String(p.created_at || new Date().toISOString()),
        }))
      );
      setDrafts(
        drf.map((d: Record<string, unknown>) => ({
          id: Number(d.id),
          title: String(d.title),
          slug: String(d.slug || ''),
          views_count: 0,
          likes_count: 0,
          created_at: String(d.created_at || d.lastModified || new Date().toISOString()),
        }))
      );
      setBookmarks(
        bkm.map((b: Record<string, unknown>) => ({
          id: Number(b.id),
          title: String(b.title),
          slug: String(b.slug || ''),
          author_name: String(b.author || b.author_name || 'Author'),
          views_count: Number(b.views ?? 0),
          likes_count: Number(b.likes ?? 0),
          created_at: String(b.created_at || new Date().toISOString()),
        }))
      );
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatar_url || '');
    }
  }, [user]);

  const handleDeletePost = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this article?')) {
      try {
        await api.delete(`/posts/${id}`);
        toast.success('Article deleted successfully');
        fetchDashboardData();
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete post';
        toast.error(errorMsg);
      }
    }
  };

  const handleRemoveBookmark = async (id: number) => {
    try {
      await api.post(`/posts/${id}/bookmark`);
      toast.info('Bookmark removed');
      setBookmarks(bookmarks.filter((b) => b.id !== id));
      setStats((prev) => ({ ...prev, totalBookmarks: Math.max(0, prev.totalBookmarks - 1) }));
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update bookmark';
      toast.error(errorMsg);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    setUpdatingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        name: name.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim() || null,
      });
      dispatch(updateUser(res.data.user));
      toast.success('Profile updated successfully!');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update profile';
      toast.error(errorMsg);
    } finally {
      setUpdatingProfile(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 16 }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  return (
    <Box className="min-h-screen py-10 bg-[#FAF7F2]">
      <Container maxWidth="lg">
        <Paper elevation={0} sx={{ p: { xs: 4, sm: 5 }, borderRadius: 3, mb: 6, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
          <Box className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
            <Box className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
              <Avatar
                src={user?.avatar_url || undefined}
                sx={{ width: 80, height: 80, bgcolor: '#111317', color: '#FAF7F2', fontSize: '2rem', fontWeight: 800 }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Avatar>
              <Box>
                <Box className="flex items-center gap-2 justify-center sm:justify-start">
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317' }}>
                    {user?.name}
                  </Typography>
                  <Chip
                    label={user?.role.toUpperCase()}
                    sx={{
                      bgcolor: user?.role === 'admin' ? '#111317' : '#EA580C',
                      color: '#FAF7F2',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                    }}
                    size="small"
                  />
                </Box>
                <Typography variant="body2" sx={{ color: '#605B54', mt: 0.5 }}>
                  {user?.email}
                </Typography>
                <Typography variant="body2" sx={{ color: '#2E3038', mt: 1.5, maxWidth: '36rem' }}>
                  {user?.bio || 'No bio added yet. Tell the community about your technical expertise!'}
                </Typography>
              </Box>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddCircleIcon />}
              component={RouterLink}
              to="/editor"
              sx={{
                bgcolor: '#EA580C',
                color: '#FFFFFF',
                fontWeight: 700,
                '&:hover': { bgcolor: '#C2410C' },
                whiteSpace: 'nowrap',
                px: 3,
                py: 1,
              }}
            >
              Write New Post
            </Button>
          </Box>
        </Paper>

        {/* Stats Row */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, textAlign: 'center', bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#EA580C' }}>
                {stats.totalPosts}
              </Typography>
              <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                Articles Published
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, textAlign: 'center', bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#111317' }}>
                {stats.totalViews}
              </Typography>
              <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                Total Views
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, textAlign: 'center', bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#FB923C' }}>
                {stats.totalLikes}
              </Typography>
              <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                Total Likes
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, textAlign: 'center', bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#C2410C' }}>
                {stats.totalBookmarks}
              </Typography>
              <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                Bookmarks Saved
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Navigation Tabs */}
        <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: '#FFFFFF', border: '1px solid #EFE8DE', mb: 6 }}>
          <Tabs
            value={tabIndex}
            onChange={(_, val) => setTabIndex(val)}
            variant="scrollable"
            scrollButtons="auto"
            indicatorColor="primary"
            textColor="primary"
            sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
          >
            <Tab icon={<ArticleIcon />} iconPosition="start" label={`Published (${published.length})`} />
            <Tab icon={<DraftsIcon />} iconPosition="start" label={`Drafts (${drafts.length})`} />
            <Tab icon={<BookmarkIcon />} iconPosition="start" label={`Bookmarks (${bookmarks.length})`} />
            <Tab icon={<ManageAccountsIcon />} iconPosition="start" label="Profile Settings" />
          </Tabs>

          <Box className="p-6">
            {/* Tab 0: Published Posts */}
            {tabIndex === 0 && (
              <Box>
                {published.length === 0 ? (
                  <Box className="text-center py-12">
                    <Typography variant="h6" color="text.secondary">
                      No published articles yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" className="mb-4">
                      Share your first tutorial, insight, or architecture guide today!
                    </Typography>
                    <Button variant="outlined" component={RouterLink} to="/editor">
                      Create First Article
                    </Button>
                  </Box>
                ) : (
                  <Grid container spacing={3}>
                    {published.map((p) => (
                      <Grid size={{ xs: 12, md: 6 }} key={p.id}>
                        <Card variant="outlined" className="rounded-xl flex flex-col h-full justify-between">
                          <CardContent>
                            <Typography
                              variant="h6"
                              sx={{ fontWeight: 'bold', cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                              onClick={() => navigate(`/posts/${p.slug || p.id}`)}
                            >
                              {p.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Published on{' '}
                              {new Date(p.created_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </Typography>

                            <Box className="flex items-center gap-4 mt-3 text-slate-600 text-sm">
                              <Box className="flex items-center gap-1">
                                <VisibilityIcon fontSize="small" />
                                <span>{p.views_count} views</span>
                              </Box>
                              <Box className="flex items-center gap-1">
                                <ThumbUpOutlinedIcon fontSize="small" />
                                <span>{p.likes_count} likes</span>
                              </Box>
                            </Box>
                          </CardContent>

                          <Divider />
                          <CardActions className="justify-between px-4 py-2">
                            <Button size="small" onClick={() => navigate(`/posts/${p.slug || p.id}`)}>
                              View Live
                            </Button>
                            <Box>
                              <IconButton
                                size="small"
                                color="secondary"
                                onClick={() => navigate(`/editor?id=${p.id}`)}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeletePost(p.id)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </CardActions>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            )}

            {/* Tab 1: Drafts */}
            {tabIndex === 1 && (
              <Box>
                {drafts.length === 0 ? (
                  <Box className="text-center py-12">
                    <Typography variant="h6" color="text.secondary">
                      No drafts in progress
                    </Typography>
                    <Typography variant="body2" color="text.secondary" className="mb-4">
                      Any unsaved or private work in progress will appear here.
                    </Typography>
                    <Button variant="outlined" component={RouterLink} to="/editor">
                      Start a Draft
                    </Button>
                  </Box>
                ) : (
                  <Grid container spacing={3}>
                    {drafts.map((d) => (
                      <Grid size={{ xs: 12, md: 6 }} key={d.id}>
                        <Card variant="outlined" className="rounded-xl flex flex-col h-full justify-between">
                          <CardContent>
                            <Chip label="DRAFT" size="small" color="warning" sx={{ mb: 1 }} />
                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                              {d.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Last modified on {new Date(d.created_at).toLocaleDateString()}
                            </Typography>
                          </CardContent>
                          <Divider />
                          <CardActions className="justify-between px-4 py-2">
                            <Button
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => navigate(`/editor?id=${d.id}`)}
                            >
                              Continue Editing
                            </Button>
                            <IconButton size="small" color="error" onClick={() => handleDeletePost(d.id)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </CardActions>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            )}

            {/* Tab 2: Bookmarks */}
            {tabIndex === 2 && (
              <Box>
                {bookmarks.length === 0 ? (
                  <Box className="text-center py-12">
                    <Typography variant="h6" color="text.secondary">
                      You haven't bookmarked any articles yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" className="mb-4">
                      Click the bookmark icon on any article to save it for reading later.
                    </Typography>
                    <Button variant="outlined" component={RouterLink} to="/">
                      Explore Articles
                    </Button>
                  </Box>
                ) : (
                  <Grid container spacing={3}>
                    {bookmarks.map((b) => (
                      <Grid size={{ xs: 12, md: 6 }} key={b.id}>
                        <Card variant="outlined" className="rounded-xl flex flex-col h-full justify-between">
                          <CardContent>
                            <Typography
                              variant="h6"
                              sx={{ fontWeight: 'bold', cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                              onClick={() => navigate(`/posts/${b.slug || b.id}`)}
                            >
                              {b.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              By {b.author_name}
                            </Typography>
                          </CardContent>
                          <Divider />
                          <CardActions className="justify-between px-4 py-2">
                            <Button size="small" onClick={() => navigate(`/posts/${b.slug || b.id}`)}>
                              Read Article
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              onClick={() => handleRemoveBookmark(b.id)}
                            >
                              Remove
                            </Button>
                          </CardActions>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            )}

            {/* Tab 3: Profile Settings */}
            {tabIndex === 3 && (
              <Box component="form" onSubmit={handleUpdateProfile} sx={{ maxWidth: 'sm' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                  Edit Public Profile
                </Typography>
                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />

                  <TextField
                    fullWidth
                    label="Email Address"
                    value={user?.email || ''}
                    disabled
                    helperText="Email cannot be changed"
                  />

                  <TextField
                    fullWidth
                    label="Avatar Image URL"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    helperText="Provide a direct URL to an avatar image"
                  />

                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Bio / About You"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell your readers about your background, projects, or interests..."
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    disabled={updatingProfile}
                    sx={{ width: 'fit-content' }}
                  >
                    {updatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                  </Button>
                </Stack>
              </Box>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
