import React, { Component, ErrorInfo, ReactNode } from 'react';
import { useTheme } from '@mui/material/styles';
import { Button, Typography, Box, Paper, useMediaQuery } from '@mui/material';
import { ReportProblem as ReportProblemIcon, Refresh as RefreshIcon } from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

// Default error fallback component
const DefaultErrorFallback: React.FC<{ error: Error | null; onReset: () => void }> = ({ error, onReset }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        p: 3,
        textAlign: 'center',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4, md: 5 },
          maxWidth: 800,
          width: '100%',
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`,
        }}
      >
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'error.light',
            color: 'error.contrastText',
            mb: 3,
            '& svg': {
              fontSize: 48,
            },
          }}
        >
          <ReportProblemIcon />
        </Box>
        
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, mb: 2 }}>
          Something went wrong
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
          We're sorry, but an unexpected error occurred. Our team has been notified and we're working to fix it.
        </Typography>
        
        {error && process.env.NODE_ENV === 'development' && (
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 4,
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 1,
              textAlign: 'left',
              maxHeight: 200,
              overflow: 'auto',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
            }}
          >
            <Typography variant="subtitle2" color="error" gutterBottom>
              {error.name}: {error.message}
            </Typography>
            <Typography variant="caption" component="pre" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {error.stack}
            </Typography>
          </Paper>
        )}
        
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            color="primary"
            size={isMobile ? 'medium' : 'large'}
            startIcon={<RefreshIcon />}
            onClick={onReset}
            sx={{ minWidth: 180 }}
          >
            Try Again
          </Button>
          
          <Button
            variant="outlined"
            color="primary"
            size={isMobile ? 'medium' : 'large'}
            onClick={() => window.location.reload()}
            sx={{ minWidth: 180 }}
          >
            Reload Page
          </Button>
          
          <Button
            variant="text"
            color="primary"
            size={isMobile ? 'medium' : 'large'}
            onClick={() => window.location.href = '/'}
          >
            Go to Homepage
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error to an error reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Call the onError handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    
    // Update state with error info (useful for the error reporting service)
    this.setState({ error, errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  public render() {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // Render the provided fallback or the default one
      return fallback ? (
        <>{fallback}</>
      ) : (
        <DefaultErrorFallback error={error} onReset={this.handleReset} />
      );
    }

    return children;
  }
}

export default ErrorBoundary;

// Higher Order Component for easier usage with functional components
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) => {
  return (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );
};

// Custom hook for error boundaries in functional components
export const useErrorBoundary = () => {
  const [error, setError] = React.useState<Error | null>(null);
  
  const handleError = (error: Error, errorInfo: ErrorInfo) => {
    console.error('Error caught by useErrorBoundary:', error, errorInfo);
    setError(error);
  };
  
  const resetError = () => {
    setError(null);
  };
  
  return { error, handleError, resetError };
};
