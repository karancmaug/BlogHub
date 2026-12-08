import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Link,
  Paper,
  Avatar,
  IconButton,
  InputAdornment,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  Divider,
  Stack,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAppDispatch } from '../store/store';
import { setCredentials } from '../store/authSlice';

const loginSchema = yup.object({
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  rememberMe: yup.boolean().default(false),
});

type LoginFormData = yup.InferType<typeof loginSchema>;

export default function LoginPage(): React.JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const fillDemoCredentials = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    toast.info('Demo credentials filled! Click Sign In to continue.');
  };

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password,
      });

      const { user, token } = response.data;
      dispatch(setCredentials({ user, token }));
      toast.success(`Welcome back, ${user.name}!`);

      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Invalid credentials';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="min-h-screen flex items-center justify-center bg-[#FAF7F2] py-12 px-4">
      <Container maxWidth="xs">
        <Paper
          elevation={0}
          sx={{
            p: 5,
            borderRadius: 4,
            bgcolor: '#FFFFFF',
            border: '1px solid #EFE8DE',
            boxShadow: '0 12px 36px rgba(17, 19, 23, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: '#EA580C', color: '#FFFFFF', width: 54, height: 54, boxShadow: '0 4px 12px rgba(234, 88, 12, 0.3)' }}>
            <LockOutlinedIcon fontSize="medium" />
          </Avatar>

          <Typography component="h1" variant="h5" sx={{ fontWeight: 800, color: '#111317', mt: 1 }}>
            Sign In
          </Typography>
          <Typography variant="body2" sx={{ color: '#605B54', mt: 0.5, mb: 3, textAlign: 'center' }}>
            Welcome back! Please enter your details.
          </Typography>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ width: '100%' }}>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  autoComplete="email"
                  autoFocus
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
              <Controller
                name="rememberMe"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} color="primary" size="small" />}
                    label={<Typography variant="body2" sx={{ color: '#605B54' }}>Remember me</Typography>}
                  />
                )}
              />
              <Link
                component="button"
                type="button"
                variant="body2"
                underline="hover"
                sx={{ color: '#EA580C', fontWeight: 600 }}
                onClick={() => toast.info('Please contact an administrator to reset your password.')}
              >
                Forgot password?
              </Link>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                mt: 2.5,
                mb: 2,
                py: 1.5,
                fontWeight: 700,
                bgcolor: '#EA580C',
                color: '#FFFFFF',
                '&:hover': { bgcolor: '#C2410C' },
                boxShadow: '0 4px 14px rgba(234, 88, 12, 0.3)',
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>

            <Divider sx={{ my: 2.5 }}>
              <Typography variant="caption" sx={{ color: '#888277', fontWeight: 700, letterSpacing: 1 }}>
                QUICK DEMO CREDENTIALS
              </Typography>
            </Divider>

            <Stack direction="row" spacing={1.5} sx={{ mb: 2.5 }}>
              <Button
                fullWidth
                size="small"
                variant="outlined"
                onClick={() => fillDemoCredentials('admin@bloghub.com', 'Admin@123')}
                sx={{ borderColor: '#EBE4D8', color: '#111317', fontWeight: 600 }}
              >
                Admin Demo
              </Button>
              <Button
                fullWidth
                size="small"
                variant="outlined"
                onClick={() => fillDemoCredentials('alex@example.com', 'Password@123')}
                sx={{ borderColor: '#EBE4D8', color: '#111317', fontWeight: 600 }}
              >
                Author Demo
              </Button>
            </Stack>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Typography variant="body2" sx={{ color: '#605B54' }}>
                Don't have an account?{' '}
                <Link component={RouterLink} to="/register" variant="body2" underline="hover" sx={{ fontWeight: 700, color: '#EA580C' }}>
                  Sign Up
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
