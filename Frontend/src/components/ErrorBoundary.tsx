import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import ErrorIcon from '@mui/icons-material/Error';
import RefreshIcon from '@mui/icons-material/Refresh';
import HomeIcon from '@mui/icons-material/Home';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Container maxWidth="md" sx={{ py: 8 }}>
          <Paper
            elevation={0}
            sx={{
              p: 5,
              borderRadius: 3,
              textAlign: 'center',
              backgroundColor: '#FFFFFF',
              borderTop: '6px solid #EA580C',
              border: '1px solid #EFE8DE',
              boxShadow: '0 8px 30px rgba(17, 19, 23, 0.05)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <ErrorIcon sx={{ fontSize: 64, color: '#EA580C' }} />
            </Box>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 800, color: '#111317' }}>
              Something Went Wrong
            </Typography>
            <Typography variant="body1" sx={{ color: '#605B54', mb: 3 }}>
              An unexpected error occurred while rendering this page. Our team has been notified.
            </Typography>

            {this.state.error && (
              <Box
                sx={{
                  p: 2,
                  mb: 4,
                  bgcolor: '#FFF4ED',
                  color: '#C2410C',
                  border: '1px solid #FED7AA',
                  borderRadius: 2,
                  textAlign: 'left',
                  fontFamily: 'monospace',
                  fontSize: '0.875rem',
                  overflowX: 'auto',
                }}
              >
                {this.state.error.toString()}
              </Box>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                onClick={this.handleReset}
                sx={{ bgcolor: '#EA580C', color: '#FFFFFF', fontWeight: 700, '&:hover': { bgcolor: '#C2410C' } }}
              >
                Reload Page
              </Button>
              <Button
                variant="outlined"
                startIcon={<HomeIcon />}
                onClick={this.handleGoHome}
                sx={{ color: '#111317', borderColor: '#111317', fontWeight: 600, '&:hover': { bgcolor: '#F3EDE2' } }}
              >
                Return to Home
              </Button>
            </Box>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
