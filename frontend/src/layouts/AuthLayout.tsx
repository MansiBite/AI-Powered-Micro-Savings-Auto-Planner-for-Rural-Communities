import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Container, CssBaseline, ThemeProvider, createTheme, useMediaQuery } from '@mui/material';
import { styled } from '@mui/system';

// Assets
import authBackground from '../assets/auth-bg.jpg';
import logo from '../assets/logo.png';

// Create a theme for the auth layout
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#fff',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
      contrastText: '#fff',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
      marginBottom: '1rem',
    },
    h2: {
      fontSize: '1.75rem',
      fontWeight: 500,
      marginBottom: '1rem',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 500,
      marginBottom: '1rem',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
          fontWeight: 500,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 2px 4px -1px rgba(0,0,0,0.2), 0px 4px 5px 0px rgba(0,0,0,0.14), 0px 1px 10px 0px rgba(0,0,0,0.12)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          marginBottom: '1rem',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
          overflow: 'hidden',
        },
      },
    },
  },
});

// Styled components
const AuthContainer = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: `linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)), url(${authBackground})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  padding: theme.spacing(4, 2),
}));

const AuthCard = styled(Box)(({ theme }) => ({
  display: 'flex',
  maxWidth: 1000,
  width: '100%',
  backgroundColor: theme.palette.background.paper,
  borderRadius: 12,
  overflow: 'hidden',
  boxShadow: theme.shadows[10],
}));

const AuthFormContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(6, 5),
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  width: '100%',
  maxWidth: 500,
  margin: '0 auto',
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(4, 3),
  },
}));

const AuthSidebar = styled(Box)(({ theme }) => ({
  flex: 1,
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(6, 4),
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  [theme.breakpoints.down('md')]: {
    display: 'none',
  },
  '& h2': {
    marginTop: theme.spacing(3),
    marginBottom: theme.spacing(2),
    fontWeight: 600,
    color: 'inherit',
  },
  '& p': {
    opacity: 0.9,
    lineHeight: 1.7,
  },
}));

const Logo = styled('img')({
  height: 50,
  marginBottom: 16,
});

const AuthLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthContainer>
        <AuthCard>
          <AuthFormContainer>
            <Box mb={4} textAlign="center">
              <Logo src={logo} alt="FinTech AI Logo" />
              <h1>Welcome Back</h1>
              <p>Sign in to continue to your account</p>
            </Box>
            {children || <Outlet />}
          </AuthFormContainer>
          
          {!isMobile && (
            <AuthSidebar>
              <Logo src={logo} alt="FinTech AI Logo" style={{ filter: 'brightness(0) invert(1)' }} />
              <h2>Smart Investing Made Simple</h2>
              <p>
                Join thousands of users who are already growing their wealth with our AI-powered 
                investment platform. Start your journey to financial freedom today.
              </p>
              <Box mt={4} display="flex" flexDirection="column" gap={2} width="100%" maxWidth={300}>
                <Box textAlign="left">
                  <h3>AI-Powered</h3>
                  <p>Get personalized investment recommendations based on your risk profile and goals.</p>
                </Box>
                <Box textAlign="left">
                  <h3>Diversified Portfolios</h3>
                  <p>Invest in a mix of assets including mutual funds, stocks, and cryptocurrencies.</p>
                </Box>
                <Box textAlign="left">
                  <h3>Gamified Experience</h3>
                  <p>Earn badges and rewards as you reach your financial milestones.</p>
                </Box>
              </Box>
            </AuthSidebar>
          )}
        </AuthCard>
      </AuthContainer>
    </ThemeProvider>
  );
};

export default AuthLayout;
