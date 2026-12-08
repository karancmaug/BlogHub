import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Chip,
  Avatar,
  Stack,
  IconButton,
  Button,
  Paper,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import ShareIcon from '@mui/icons-material/Share';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAppSelector } from '../store/store';
import blogImage from '../assets/blog.png';

interface TagItem {
  id: number;
  name: string;
  slug: string;
}

interface CommentItem {
  id: number;
  post_id: number;
  user_id: number;
  content: string;
  created_at: string;
  author_name: string;
  author_avatar: string | null;
}

interface PostDetail {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  cover_image: string | null;
  status: string;
  views_count: number;
  likes_count: number;
  created_at: string;
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  author_bio?: string;
  tags: TagItem[];
  comments: CommentItem[];
  is_liked: boolean;
  is_bookmarked: boolean;
}

export default function ArticleDetailPage(): React.ReactNode {
  const { slugOrId } = useParams<{ slugOrId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [likesCount, setLikesCount] = useState<number>(0);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState<string>('');
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts/${slugOrId}`);
        const raw = res.data.post || res.data;

        const formattedComments: CommentItem[] = (raw.comments || []).map((c: Record<string, unknown>) => ({
          id: Number(c.id),
          post_id: Number(c.post_id || raw.id),
          user_id: Number(c.user_id),
          content: String(c.content || ''),
          created_at: String(c.created_at || new Date().toISOString()),
          author_name: String(c.author_name || c.name || 'Community Member'),
          author_avatar: (c.author_avatar || c.avatar_url || null) as string | null,
        }));

        const formattedTags: TagItem[] = (raw.tags || []).map((t: string | TagItem, idx: number) =>
          typeof t === 'string' ? { id: idx + 1, name: t, slug: t.toLowerCase() } : t
        );

        const data: PostDetail = {
          ...raw,
          tags: formattedTags,
          comments: formattedComments,
          views_count: raw.views_count ?? 0,
          likes_count: raw.like_count ?? raw.likes_count ?? 0,
          is_liked: Boolean(raw.liked_by_me || raw.is_liked),
          is_bookmarked: Boolean(raw.bookmarked_by_me || raw.is_bookmarked),
        };

        setPost(data);
        setLikesCount(data.likes_count);
        setIsLiked(data.is_liked);
        setIsBookmarked(data.is_bookmarked);
        setComments(formattedComments);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Article not found';
        toast.error(errorMsg);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    if (slugOrId) {
      fetchArticle();
    }
  }, [slugOrId, navigate]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to like this article');
      navigate('/login');
      return;
    }
    if (!post) return;

    try {
      const res = await api.post(`/posts/${post.id}/like`);
      setIsLiked(res.data.liked);
      setLikesCount(res.data.totalLikes ?? res.data.likes_count ?? likesCount);
      if (res.data.liked) {
        toast.success('Added to your liked posts!');
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update like';
      toast.error(errorMsg);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to bookmark articles');
      navigate('/login');
      return;
    }
    if (!post) return;

    try {
      const res = await api.post(`/posts/${post.id}/bookmark`);
      setIsBookmarked(res.data.bookmarked);
      toast.success(res.data.bookmarked ? 'Article saved to bookmarks!' : 'Removed from bookmarks');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update bookmark';
      toast.error(errorMsg);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Article link copied to clipboard!');
    } catch {
      toast.info('Copy this URL to share: ' + window.location.href);
    }
  };

  const handleAddComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please log in to comment');
      navigate('/login');
      return;
    }
    if (!commentText.trim() || !post) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/posts/${post.id}/comments`, {
        content: commentText.trim(),
      });
      const c = res.data.comment;
      const formattedNew: CommentItem = {
        id: c.id,
        post_id: post.id,
        user_id: c.user_id || user?.id || 0,
        content: c.content,
        created_at: new Date().toISOString(),
        author_name: c.name || c.author_name || user?.name || 'You',
        author_avatar: c.avatar_url || c.author_avatar || user?.avatar_url || null,
      };
      setComments([formattedNew, ...comments]);
      setCommentText('');
      toast.success('Comment posted successfully!');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to post comment';
      toast.error(errorMsg);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await api.delete(`/posts/comments/${commentId}`);
      setComments(comments.filter((c) => c.id !== commentId));
      toast.info('Comment removed');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete comment';
      toast.error(errorMsg);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    if (window.confirm('Are you sure you want to permanently delete this article?')) {
      try {
        await api.delete(`/posts/${post.id}`);
        toast.success('Article deleted successfully');
        navigate('/dashboard');
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete post';
        toast.error(errorMsg);
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 16 }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  if (!post) return null;

  const isOwnerOrAdmin = user && (user.id === post.author_id || user.role === 'admin');

  return (
    <Box className="min-h-screen py-12 bg-[#FAF7F2]">
      <Container maxWidth="md">
        <Box className="mb-6">
          <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}>
            {post.tags?.map((t) => (
              <Chip
                key={t.id}
                label={t.name}
                size="small"
                sx={{
                  bgcolor: '#FFF4ED',
                  color: '#EA580C',
                  border: '1px solid #FED7AA',
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#EA580C', color: '#FFFFFF' },
                }}
                onClick={() => navigate(`/?tag=${encodeURIComponent(t.name)}`)}
              />
            ))}
          </Stack>

          <Typography
            variant="h3"
            component="h1"
            sx={{ fontWeight: 900, color: '#111317', mb: 3, lineHeight: 1.25 }}
          >
            {post.title}
          </Typography>

          <Box className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#EBE4D8]">
            <Box
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => navigate(`/author/${post.author_id}`)}
            >
              <Avatar
                src={post.author_avatar || undefined}
                sx={{ width: 48, height: 48, bgcolor: '#111317', color: '#FAF7F2', fontWeight: 700 }}
              >
                {post.author_name.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#111317', lineHeight: 1.2 }}>
                  {post.author_name}
                </Typography>
                <Box className="flex items-center gap-3 text-[#605B54] text-sm mt-0.5">
                  <Box className="flex items-center gap-1">
                    <CalendarTodayIcon sx={{ fontSize: 14 }} />
                    <span>
                      {new Date(post.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </Box>
                  <Box className="flex items-center gap-1">
                    <VisibilityIcon sx={{ fontSize: 14 }} />
                    <span>{post.views_count} views</span>
                  </Box>
                </Box>
              </Box>
            </Box>

            <Box className="flex items-center gap-1">
              <Tooltip title={isLiked ? 'Unlike' : 'Like'}>
                <IconButton onClick={handleLikeToggle} sx={{ color: isLiked ? '#EA580C' : '#605B54' }}>
                  {isLiked ? <FavoriteIcon sx={{ color: '#EA580C' }} /> : <FavoriteBorderIcon />}
                </IconButton>
              </Tooltip>
              <Typography variant="body2" sx={{ mr: 1, fontWeight: 700, color: '#111317' }}>
                {likesCount}
              </Typography>

              <Tooltip title={isBookmarked ? 'Saved to bookmarks' : 'Save bookmark'}>
                <IconButton onClick={handleBookmarkToggle} sx={{ color: isBookmarked ? '#EA580C' : '#605B54' }}>
                  {isBookmarked ? <BookmarkIcon sx={{ color: '#EA580C' }} /> : <BookmarkBorderIcon />}
                </IconButton>
              </Tooltip>

              <Tooltip title="Share Link">
                <IconButton onClick={handleShare} sx={{ color: '#605B54' }}>
                  <ShareIcon />
                </IconButton>
              </Tooltip>

              {isOwnerOrAdmin && (
                <>
                  <Tooltip title="Edit Article">
                    <IconButton
                      component={RouterLink}
                      to={`/editor?id=${post.id}`}
                      sx={{ color: '#111317' }}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Article">
                    <IconButton color="error" onClick={handleDeletePost}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </>
              )}
            </Box>
          </Box>
        </Box>

        <Box className="mb-8 rounded-2xl overflow-hidden shadow-md border border-[#EFE8DE] bg-white flex items-center justify-center">
          <img
            src={post.cover_image || blogImage}
            alt={post.title}
            className={post.cover_image ? 'w-full h-80 sm:h-96 object-cover' : 'w-full h-80 sm:h-96 object-contain p-6'}
          />
        </Box>

        <Paper elevation={0} sx={{ p: { xs: 4, sm: 6 }, borderRadius: 3, mb: 8, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
          <Typography
            variant="body1"
            sx={{ color: '#111317', lineHeight: 1.85, fontSize: '1.1rem', whiteSpace: 'pre-line' }}
          >
            {post.content}
          </Typography>
        </Paper>

        <Paper elevation={0} sx={{ p: 4, borderRadius: 3, mb: 8, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE', display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar
            src={post.author_avatar || undefined}
            sx={{ width: 68, height: 68, bgcolor: '#111317', color: '#FAF7F2', fontSize: '1.75rem', fontWeight: 700 }}
          >
            {post.author_name.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#111317' }}>
              Written by {post.author_name}
            </Typography>
            <Typography variant="body2" sx={{ color: '#605B54', mt: 0.5, lineHeight: 1.5 }}>
              {post.author_bio || 'Passionate writer and contributor to the BlogHub developer community.'}
            </Typography>
            <Button
              size="small"
              sx={{ mt: 1, p: 0, color: '#EA580C', fontWeight: 700, '&:hover': { color: '#C2410C' } }}
              onClick={() => navigate(`/author/${post.author_id}`)}
            >
              View all posts by {post.author_name} &rarr;
            </Button>
          </Box>
        </Paper>

        {/* Comments Section */}
        <Box className="mt-10">
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317', mb: 3 }}>
            Discussion ({comments.length})
          </Typography>

          <Paper elevation={0} sx={{ p: 4, borderRadius: 3, mb: 6, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
            <Box component="form" onSubmit={handleAddComment}>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder={
                  isAuthenticated
                    ? 'Write a thoughtful comment...'
                    : 'Log in to join the conversation and leave a comment.'
                }
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={!isAuthenticated || submittingComment}
                sx={{ mb: 2, bgcolor: '#FAF7F2', borderRadius: 2 }}
              />
              <Box className="flex justify-end mt-2">
                {isAuthenticated ? (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={!commentText.trim() || submittingComment}
                    sx={{ bgcolor: '#EA580C', color: '#FFFFFF', '&:hover': { bgcolor: '#C2410C' } }}
                  >
                    {submittingComment ? 'Posting...' : 'Post Comment'}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    component={RouterLink}
                    to="/login"
                    sx={{ bgcolor: '#111317', color: '#FAF7F2', '&:hover': { bgcolor: '#2B2E38' } }}
                  >
                    Log In to Comment
                  </Button>
                )}
              </Box>
            </Box>
          </Paper>

          <List sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {comments.map((comment) => (
              <Paper key={comment.id} elevation={0} sx={{ p: 3, borderRadius: 2, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
                <ListItem
                  alignItems="flex-start"
                  disableGutters
                  secondaryAction={
                    user && (user.id === comment.user_id || user.role === 'admin') ? (
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        size="small"
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    ) : null
                  }
                >
                  <ListItemAvatar>
                    <Avatar
                      src={comment.author_avatar || undefined}
                      sx={{ bgcolor: '#111317', color: '#FAF7F2', fontWeight: 700 }}
                    >
                      {comment.author_name ? comment.author_name.charAt(0).toUpperCase() : 'U'}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box className="flex items-center gap-2 mb-1">
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111317' }}>
                          {comment.author_name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#888277' }}>
                          •{' '}
                          {new Date(comment.created_at).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Typography variant="body2" sx={{ color: '#2E3038', whiteSpace: 'pre-line', mt: 1 }}>
                        {comment.content}
                      </Typography>
                    }
                  />
                </ListItem>
              </Paper>
            ))}

            {comments.length === 0 && (
              <Typography variant="body2" sx={{ color: '#888277', textAlign: 'center', py: 4 }}>
                No comments yet. Be the first to start the discussion!
              </Typography>
            )}
          </List>
        </Box>
      </Container>
    </Box>
  );
}
