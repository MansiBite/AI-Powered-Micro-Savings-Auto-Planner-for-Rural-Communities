import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  useMediaQuery,
  Grid,
  Divider,
  Link,
} from '@mui/material';
import {
  Home as HomeIcon,
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
  ContactSupport as ContactSupportIcon,
  ReportProblem as ReportProblemIcon,
} from '@mui/icons-material';

const NotFoundPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 6 },
          textAlign: 'center',
          borderRadius: 2,
          background: `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${theme.palette.background.paper} 100%)`,
          border: `1px solid ${theme.palette.divider}`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '"404"',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '30vw',
            fontWeight: 900,
            color: theme.palette.action.hover,
            zIndex: 0,
            lineHeight: 1,
            opacity: 0.5,
            userSelect: 'none',
            pointerEvents: 'none',
          },
        }}
      >
        <Box position="relative" zIndex={1}>
          <ReportProblemIcon
            sx={{
              fontSize: 80,
              color: theme.palette.warning.main,
              mb: 2,
            }}
          />
          
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2,
            }}
          >
            Page Not Found
          </Typography>
          
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: 600,
              mx: 'auto',
              mb: 4,
            }}
          >
            Oops! The page you're looking for doesn't exist or has been moved.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mb: 6 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<ArrowBackIcon />}
              onClick={handleGoBack}
              sx={{ minWidth: 180 }}
            >
              Go Back
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<HomeIcon />}
              onClick={handleGoHome}
              sx={{ minWidth: 180 }}
            >
              Go to Home
            </Button>
          </Box>
          
          <Divider sx={{ my: 4, mx: 'auto', maxWidth: 400 }}>
            <Typography variant="body2" color="text.secondary">
              Or try these options
            </Typography>
          </Divider>
          
          <Grid container spacing={3} justifyContent="center" mt={2}>
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: '100%',
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4],
                  },
                }}
              >
                <SearchIcon
                  sx={{
                    fontSize: 40,
                    color: theme.palette.primary.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" gutterBottom>
                  Search Our Site
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Try searching for what you're looking for using our search functionality.
                </Typography>
                <Button
                  variant="text"
                  color="primary"
                  size="small"
                  onClick={() => {
                    // In a real app, this would open a search modal or navigate to search
                    document.getElementById('search-input')?.focus();
                  }}
                >
                  Open Search
                </Button>
              </Paper>
            </Grid>
            
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: '100%',
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4],
                  },
                }}
              >
                <ContactSupportIcon
                  sx={{
                    fontSize: 40,
                    color: theme.palette.secondary.main,
                    mb: 2,
                  }}
                />
                <Typography variant="h6" gutterBottom>
                  Contact Support
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Can't find what you're looking for? Our support team is here to help.
                </Typography>
                <Button
                  variant="text"
                  color="secondary"
                  size="small"
                  onClick={() => navigate('/help')}
                >
                  Get Help
                </Button>
              </Paper>
            </Grid>
          </Grid>
          
          <Box mt={6}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Still can't find what you're looking for?
            </Typography>
            <Link
              href="/sitemap"
              color="primary"
              underline="hover"
              sx={{ display: 'inline-flex', alignItems: 'center' }}
            >
              View sitemap
            </Link>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default NotFoundPage;
