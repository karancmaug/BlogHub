import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Stack,
  Autocomplete,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import TitleIcon from '@mui/icons-material/Title';
import CodeIcon from '@mui/icons-material/Code';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import SaveIcon from '@mui/icons-material/Save';
import PublishIcon from '@mui/icons-material/Publish';
import ImageIcon from '@mui/icons-material/Image';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const DEFAULT_TAG_SUGGESTIONS: string[] = [
  'Technology',
  'Web Dev',
  'React',
  'Node.js',
  'Express',
  'MySQL',
  'Material-UI',
  'TailwindCSS',
  'Design',
  'Productivity',
  'Security',
];

export default function PostEditorPage(): React.JSX.Element {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editPostId = searchParams.get('id');

  const [title, setTitle] = useState<string>('');
  const [excerpt, setExcerpt] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Technology', 'Web Dev']);
  const [availableTags, setAvailableTags] = useState<string[]>(DEFAULT_TAG_SUGGESTIONS);
  const [coverImageUrl, setCoverImageUrl] = useState<string>(
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60'
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await api.get('/posts/tags');
        if (res.data?.tags) {
          const names = res.data.tags.map((t: { name: string }) => t.name);
          setAvailableTags(Array.from(new Set([...DEFAULT_TAG_SUGGESTIONS, ...names])));
        }
      } catch (err) {
        console.error('Failed to load tags', err);
      }
    };
    fetchTags();
  }, []);

  useEffect(() => {
    if (!editPostId) return;

    const fetchPostToEdit = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts/${editPostId}`);
        const p = res.data.post || res.data;
        setTitle(p.title || '');
        setExcerpt(p.excerpt || '');
        setContent(p.content || '');
        if (p.cover_image) setCoverImageUrl(p.cover_image);
        if (p.tags && Array.isArray(p.tags)) {
          setSelectedTags(
            p.tags.map((t: string | { name: string }) => (typeof t === 'string' ? t : t.name))
          );
        }
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load post for editing';
        toast.error(errorMsg);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchPostToEdit();
  }, [editPostId, navigate]);

  const insertFormatting = (prefix: string, suffix: string = '') => {
    setContent((prev) => `${prev}\n${prefix}Text${suffix}\n`);
  };

  const handleSave = async (status: 'draft' | 'published') => {
    if (!title.trim()) {
      toast.error('Please enter an article title');
      return;
    }
    if (!content.trim()) {
      toast.error('Please write some content before saving');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        excerpt: excerpt.trim() || content.trim().substring(0, 160) + '...',
        status,
        cover_image: coverImageUrl.trim() || null,
        tags: selectedTags,
      };

      if (editPostId) {
        const res = await api.put(`/posts/${editPostId}`, payload);
        toast.success(`Post ${status === 'published' ? 'updated' : 'saved as draft'} successfully!`);
        if (status === 'published' && (res.data?.slug || res.data?.post?.slug)) {
          navigate(`/posts/${res.data.slug || res.data.post.slug}`);
          return;
        }
      } else {
        const res = await api.post('/posts', payload);
        toast.success(`Post ${status === 'published' ? 'published' : 'saved as draft'} successfully!`);
        if (status === 'published' && (res.data?.slug || res.data?.post?.slug)) {
          navigate(`/posts/${res.data.slug || res.data.post.slug}`);
          return;
        }
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to save post';
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 16 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box className="min-h-screen py-12 bg-[#FAF7F2]">
      <Container maxWidth="md">
        <Box className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#111317' }}>
              {editPostId ? 'Edit Article' : 'Write New Article'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#605B54', mt: 0.5 }}>
              Craft your thoughts and publish them to the BlogHub platform
            </Typography>
          </Box>

          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              disabled={saving}
              onClick={() => handleSave('draft')}
              sx={{
                bgcolor: '#FFFFFF',
                color: '#111317',
                borderColor: '#EBE4D8',
                fontWeight: 600,
                '&:hover': { bgcolor: '#F3EDE2', borderColor: '#D4CEC4' },
              }}
            >
              Save Draft
            </Button>
            <Button
              variant="contained"
              startIcon={<PublishIcon />}
              disabled={saving}
              onClick={() => handleSave('published')}
              sx={{
                bgcolor: '#EA580C',
                color: '#FFFFFF',
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.3)',
                '&:hover': { bgcolor: '#C2410C' },
              }}
            >
              {saving ? 'Saving...' : 'Publish'}
            </Button>
          </Stack>
        </Box>

        <Paper elevation={0} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }} className="space-y-6">
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Article Title *
            </Typography>
            <TextField
              fullWidth
              placeholder="e.g., Master Relational Database Normalization in 10 Minutes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              slotProps={{
                input: {
                  sx: { fontSize: '1.25rem', fontWeight: 600 },
                },
              }}
            />
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Brief Excerpt / Summary (Optional)
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="A concise summary displayed on article cards in the feed..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Tags &amp; Categories
            </Typography>
            <Autocomplete
              multiple
              freeSolo
              options={availableTags}
              value={selectedTags}
              onChange={(_, newValue) => setSelectedTags(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Select or type custom tags and press Enter..."
                />
              )}
            />
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Cover Image URL
            </Typography>
            <TextField
              fullWidth
              placeholder="https://images.unsplash.com/..."
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: <ImageIcon sx={{ color: 'text.secondary', mr: 1 }} />,
                  endAdornment: coverImageUrl ? (
                    <Button size="small" color="error" onClick={() => setCoverImageUrl('')}>
                      <DeleteIcon fontSize="small" />
                    </Button>
                  ) : null,
                },
              }}
            />
          </Box>

          {coverImageUrl && (
            <Box className="relative rounded-xl overflow-hidden border border-slate-200">
              <img
                src={coverImageUrl}
                alt="Cover Preview"
                className="w-full h-48 object-cover"
              />
            </Box>
          )}

          {/* Content Formatting Toolbar */}
          <Box className="flex items-center gap-1 p-2 bg-slate-50 border border-slate-200 rounded-lg flex-wrap">
            <ToggleButtonGroup size="small" aria-label="text formatting">
              <ToggleButton value="bold" aria-label="bold" onClick={() => insertFormatting('**', '**')}>
                <FormatBoldIcon fontSize="small" />
              </ToggleButton>
              <ToggleButton value="italic" aria-label="italic" onClick={() => insertFormatting('*', '*')}>
                <FormatItalicIcon fontSize="small" />
              </ToggleButton>
              <ToggleButton value="heading" aria-label="heading" onClick={() => insertFormatting('### ')}>
                <TitleIcon fontSize="small" />
              </ToggleButton>
              <ToggleButton value="code" aria-label="code" onClick={() => insertFormatting('```\n', '\n```')}>
                <CodeIcon fontSize="small" />
              </ToggleButton>
              <ToggleButton value="list" aria-label="list" onClick={() => insertFormatting('- ')}>
                <FormatListBulletedIcon fontSize="small" />
              </ToggleButton>
            </ToggleButtonGroup>
            <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
              Markdown supported
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Content *
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={16}
              placeholder="Share your technical knowledge, architectural decisions, code snippets, or thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              slotProps={{
                input: {
                  sx: { fontFamily: 'inherit', lineHeight: 1.7 },
                },
              }}
            />
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
