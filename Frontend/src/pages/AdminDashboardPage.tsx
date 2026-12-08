import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Avatar,
  IconButton,
  Grid,
  Select,
  MenuItem,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Stack,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import RuleIcon from '@mui/icons-material/Rule';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArticleIcon from '@mui/icons-material/Article';
import CommentIcon from '@mui/icons-material/Comment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAppSelector } from '../store/store';

interface DashboardStats {
  totalUsers: number;
  totalPosts: number;
  totalComments: number;
  totalInquiries: number;
}

interface UserItem {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'editor' | 'admin';
  avatar_url?: string | null;
  created_at: string;
  posts_count: number;
}

interface ModerationItem {
  id: number;
  type: 'Post' | 'Comment';
  title: string;
  author: string;
  target: string;
  date: string;
  status: string;
}

interface ContactInquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
  status: 'new' | 'replied' | 'archived';
}

export default function AdminDashboardPage(): React.JSX.Element {
  const { user: currentUser } = useAppSelector((state) => state.auth);

  const [tabIndex, setTabIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalPosts: 0,
    totalComments: 0,
    totalInquiries: 0,
  });
  const [users, setUsers] = useState<UserItem[]>([]);
  const [moderationItems, setModerationItems] = useState<ModerationItem[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);

  const [selectedInquiry, setSelectedInquiry] = useState<ContactInquiry | null>(null);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, modRes, inqRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/moderation'),
        api.get('/admin/inquiries'),
      ]);

      setStats(dashRes.data.counts || {
        totalUsers: 0,
        totalPosts: 0,
        totalComments: 0,
        totalInquiries: 0,
      });
      setUsers(usersRes.data.users || []);
      setModerationItems(modRes.data.items || []);
      setInquiries(inqRes.data.inquiries || []);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch admin data';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(
        users.map((u) => (u.id === userId ? { ...u, role: newRole as 'user' | 'editor' | 'admin' } : u))
      );
      toast.success('User role updated successfully');
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update user role';
      toast.error(errorMsg);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (userId === currentUser?.id) {
      toast.warn('You cannot delete your own admin account');
      return;
    }
    if (window.confirm('Are you sure you want to permanently delete this user and all their data?')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        setUsers(users.filter((u) => u.id !== userId));
        setStats((prev) => ({ ...prev, totalUsers: Math.max(0, prev.totalUsers - 1) }));
        toast.success('User deleted successfully');
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete user';
        toast.error(errorMsg);
      }
    }
  };

  const handleModerateAction = async (item: ModerationItem, action: 'approve' | 'delete') => {
    try {
      await api.post(`/admin/moderation/${item.id}`, {
        action,
        type: item.type,
      });
      if (action === 'delete') {
        setModerationItems(moderationItems.filter((m) => !(m.id === item.id && m.type === item.type)));
        toast.info(`${item.type} deleted`);
      } else {
        setModerationItems(
          moderationItems.map((m) =>
            m.id === item.id && m.type === item.type ? { ...m, status: 'Approved' } : m
          )
        );
        toast.success(`${item.type} approved`);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to moderate item';
      toast.error(errorMsg);
    }
  };

  const handleUpdateInquiryStatus = async (inquiryId: number, status: 'new' | 'replied' | 'archived') => {
    try {
      await api.put(`/admin/inquiries/${inquiryId}`, { status });
      setInquiries(inquiries.map((inq) => (inq.id === inquiryId ? { ...inq, status } : inq)));
      toast.success(`Inquiry marked as ${status}`);
      if (selectedInquiry && selectedInquiry.id === inquiryId) {
        setSelectedInquiry({ ...selectedInquiry, status });
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update inquiry status';
      toast.error(errorMsg);
    }
  };

  const handleDeleteInquiry = async (inquiryId: number) => {
    if (window.confirm('Delete this inquiry message?')) {
      try {
        await api.delete(`/admin/inquiries/${inquiryId}`);
        setInquiries(inquiries.filter((inq) => inq.id !== inquiryId));
        setSelectedInquiry(null);
        toast.info('Inquiry message removed');
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete inquiry';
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

  return (
    <Box className="min-h-screen py-10 bg-[#FAF7F2]">
      <Container maxWidth="xl">
        <Box className="mb-8">
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#111317' }}>
            System Administration Panel
          </Typography>
          <Typography variant="body2" sx={{ color: '#605B54', mt: 0.5 }}>
            Manage users, moderate platform articles and comments, and review contact messages.
          </Typography>
        </Box>

        {/* Overview Metric Cards */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Box sx={{ p: 2, bgcolor: '#FFF4ED', color: '#EA580C', borderRadius: 2 }}>
                <PeopleAltIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317' }}>
                  {stats.totalUsers}
                </Typography>
                <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                  Registered Users
                </Typography>
              </Box>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Box sx={{ p: 2, bgcolor: '#FFF4ED', color: '#C2410C', borderRadius: 2 }}>
                <ArticleIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317' }}>
                  {stats.totalPosts}
                </Typography>
                <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                  Total Articles
                </Typography>
              </Box>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Box sx={{ p: 2, bgcolor: '#F3EDE2', color: '#111317', borderRadius: 2 }}>
                <CommentIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317' }}>
                  {stats.totalComments}
                </Typography>
                <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                  Comments Posted
                </Typography>
              </Box>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Box sx={{ p: 2, bgcolor: '#FFF4ED', color: '#FB923C', borderRadius: 2 }}>
                <MarkEmailUnreadIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317' }}>
                  {stats.totalInquiries}
                </Typography>
                <Typography variant="body2" sx={{ color: '#605B54', fontWeight: 600 }}>
                  User Inquiries
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Tab Controls */}
        <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: '#FFFFFF', border: '1px solid #EFE8DE', mb: 8 }}>
          <Tabs
            value={tabIndex}
            onChange={(_, val) => setTabIndex(val)}
            variant="scrollable"
            scrollButtons="auto"
            indicatorColor="primary"
            textColor="primary"
            sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
          >
            <Tab icon={<PeopleAltIcon />} iconPosition="start" label={`Users (${users.length})`} />
            <Tab icon={<RuleIcon />} iconPosition="start" label={`Content Moderation (${moderationItems.length})`} />
            <Tab icon={<MarkEmailUnreadIcon />} iconPosition="start" label={`Contact Inquiries (${inquiries.length})`} />
          </Tabs>

          <Box className="p-6">
            {/* Tab 0: Users */}
            {tabIndex === 0 && (
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 'bold' }}>User</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Articles</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Joined</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="right">
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell>
                          <Box className="flex items-center gap-3">
                            <Avatar
                              src={row.avatar_url || undefined}
                              sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}
                            >
                              {row.name.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {row.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{row.email}</TableCell>
                        <TableCell>
                          <FormControl size="small" sx={{ minWidth: 110 }}>
                            <Select
                              value={row.role}
                              onChange={(e: SelectChangeEvent) =>
                                handleRoleChange(row.id, e.target.value)
                              }
                            >
                              <MenuItem value="user">User</MenuItem>
                              <MenuItem value="editor">Editor</MenuItem>
                              <MenuItem value="admin">Admin</MenuItem>
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>{row.posts_count || 0}</TableCell>
                        <TableCell>
                          {new Date(row.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleDeleteUser(row.id)}
                            disabled={row.id === currentUser?.id}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Tab 1: Content Moderation */}
            {tabIndex === 1 && (
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Title / Content</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Author</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="right">
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {moderationItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography variant="body2" color="text.secondary">
                            No items pending moderation.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      moderationItems.map((item) => (
                        <TableRow key={`${item.type}-${item.id}`} hover>
                          <TableCell>
                            <Chip
                              label={item.type}
                              size="small"
                              color={item.type === 'Post' ? 'primary' : 'secondary'}
                            />
                          </TableCell>
                          <TableCell sx={{ maxWidth: 280 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
                              {item.title}
                            </Typography>
                          </TableCell>
                          <TableCell>{item.author}</TableCell>
                          <TableCell>
                            <Chip
                              label={item.status}
                              size="small"
                              color={item.status === 'Approved' ? 'success' : 'warning'}
                            />
                          </TableCell>
                          <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                              {item.type === 'Post' && item.status !== 'Approved' && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  startIcon={<CheckCircleIcon />}
                                  onClick={() => handleModerateAction(item, 'approve')}
                                >
                                  Approve
                                </Button>
                              )}
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleModerateAction(item, 'delete')}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Tab 2: Contact Inquiries */}
            {tabIndex === 2 && (
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 'bold' }}>Sender</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="right">
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inquiries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                          <Typography variant="body2" color="text.secondary">
                            No contact inquiries received yet.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      inquiries.map((inq) => (
                        <TableRow key={inq.id} hover>
                          <TableCell>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {inq.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {inq.email}
                            </Typography>
                          </TableCell>
                          <TableCell>{inq.subject}</TableCell>
                          <TableCell>{new Date(inq.created_at).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Chip
                              label={inq.status.toUpperCase()}
                              size="small"
                              color={inq.status === 'new' ? 'primary' : 'default'}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => setSelectedInquiry(inq)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteInquiry(inq.id)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Paper>

        {/* Inquiry Detail View Modal */}
        <Dialog
          open={Boolean(selectedInquiry)}
          onClose={() => setSelectedInquiry(null)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ fontWeight: 'bold' }}>
            Inquiry from {selectedInquiry?.name}
          </DialogTitle>
          <DialogContent dividers>
            <DialogContentText component="div">
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Email: {selectedInquiry?.email}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Date:{' '}
                {selectedInquiry
                  ? new Date(selectedInquiry.created_at).toLocaleString()
                  : ''}
              </Typography>
              <Typography variant="h6" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
                Subject: {selectedInquiry?.subject}
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: '#f8fafc' }}>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                  {selectedInquiry?.message}
                </Typography>
              </Paper>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            {selectedInquiry?.status === 'new' ? (
              <Button
                color="success"
                onClick={() => handleUpdateInquiryStatus(selectedInquiry.id, 'replied')}
              >
                Mark as Replied
              </Button>
            ) : (
              <Button
                color="primary"
                onClick={() =>
                  selectedInquiry && handleUpdateInquiryStatus(selectedInquiry.id, 'new')
                }
              >
                Mark as New
              </Button>
            )}
            <Button onClick={() => setSelectedInquiry(null)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
