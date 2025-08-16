import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Divider,
  Tabs,
  Tab,
  Button,
  useMediaQuery,
  Alert,
  AlertTitle,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import {
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Language as LanguageIcon,
  Payment as PaymentIcon,
  Receipt as StatementIcon,
  Help as HelpIcon,
  Logout as LogoutIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

// Import settings sections
import ProfileSettings from '../components/settings/ProfileSettings';
import NotificationSettings from '../components/settings/NotificationSettings';
import SecuritySettings from '../components/settings/SecuritySettings';
import PreferencesSettings from '../components/settings/PreferencesSettings';
import BillingSettings from '../components/settings/BillingSettings';
import HelpSupport from '../components/settings/HelpSupport';

// Import types
import { SnackbarState } from '../types';

// Tab panel component
const TabPanel = (props: {
  children?: React.ReactNode;
  index: number;
  value: number;
}) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      style={{ width: '100%' }}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography component="div">{children}</Typography>
        </Box>
      )}
    </div>
  );
};

// Tab props
const a11yProps = (index: number) => {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`,
  };
};

const SettingsPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // State for active tab
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'success',
  });
  const [isLoading, setIsLoading] = useState(false);

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Show snackbar notification
  const showNotification = (message: string, severity: 'success' | 'error' | 'info' = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // Close snackbar
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Handle save settings
  const handleSaveSettings = async (section: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      showNotification(`${section} settings saved successfully!`);
    } catch (error) {
      console.error(`Error saving ${section} settings:`, error);
      showNotification(`Failed to save ${section} settings. Please try again.`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    // Implement logout logic here
    console.log('Logging out...');
    // Redirect to login page
    navigate('/login');
  };

  // Settings tabs
  const settingsTabs = [
    {
      label: 'Profile',
      icon: <PersonIcon />,
      component: <ProfileSettings onSave={() => handleSaveSettings('Profile')} />,
    },
    {
      label: 'Notifications',
      icon: <NotificationsIcon />,
      component: <NotificationSettings onSave={() => handleSaveSettings('Notification')} />,
    },
    {
      label: 'Security',
      icon: <SecurityIcon />,
      component: <SecuritySettings onSave={() => handleSaveSettings('Security')} />,
    },
    {
      label: 'Preferences',
      icon: <LanguageIcon />,
      component: <PreferencesSettings onSave={() => handleSaveSettings('Preferences')} />,
    },
    {
      label: 'Billing & Payments',
      icon: <PaymentIcon />,
      component: <BillingSettings onSave={() => handleSaveSettings('Billing')} />,
    },
    {
      label: 'Statements & Documents',
      icon: <StatementIcon />,
      component: <div>Statements & Documents Settings</div>,
    },
    {
      label: 'Help & Support',
      icon: <HelpIcon />,
      component: <HelpSupport />,
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your account settings and preferences
        </Typography>
      </Box>

      <Card>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Sidebar with tabs */}
          <Box
            sx={{
              width: { xs: '100%', md: 240 },
              borderRight: { xs: 'none', md: `1px solid ${theme.palette.divider}` },
              borderBottom: { xs: `1px solid ${theme.palette.divider}`, md: 'none' },
              bgcolor: 'background.paper',
            }}
          >
            <Tabs
              orientation={isMobile ? 'horizontal' : 'vertical'}
              variant="scrollable"
              value={activeTab}
              onChange={handleTabChange}
              aria-label="Settings tabs"
              sx={{
                borderRight: { xs: 0, md: 1 },
                borderBottom: { xs: 1, md: 0 },
                borderColor: 'divider',
                '& .MuiTabs-indicator': {
                  left: 0,
                  right: 'auto',
                  width: 4,
                },
                '& .MuiTab-root': {
                  minHeight: 48,
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  '&.Mui-selected': {
                    color: theme.palette.primary.main,
                    fontWeight: 500,
                  },
                },
              }}
            >
              {settingsTabs.map((tab, index) => (
                <Tab
                  key={tab.label}
                  label={tab.label}
                  icon={tab.icon}
                  iconPosition="start"
                  {...a11yProps(index)}
                  sx={{
                    minHeight: 48,
                    '& .MuiSvgIcon-root': {
                      marginRight: 1,
                    },
                  }}
                />
              ))}
            </Tabs>
            
            {/* Logout button at the bottom of the sidebar */}
            <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, mt: 'auto' }}>
              <Button
                fullWidth
                variant="outlined"
                color="error"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
              >
                Logout
              </Button>
            </Box>
          </Box>

          {/* Main content area */}
          <Box sx={{ flex: 1, minHeight: '70vh' }}>
            {settingsTabs.map((tab, index) => (
              <TabPanel key={tab.label} value={activeTab} index={index}>
                <Box sx={{ position: 'relative' }}>
                  <Typography variant="h5" component="h2" gutterBottom>
                    {tab.label}
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  
                  {isLoading && (
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      right: 0, 
                      bottom: 0, 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      backgroundColor: 'rgba(255, 255, 255, 0.7)',
                      zIndex: 1,
                      borderRadius: 1,
                    }}>
                      <CircularProgress />
                    </Box>
                  )}
                  
                  {tab.component}
                </Box>
              </TabPanel>
            ))}
          </Box>
        </Box>
      </Card>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
          icon={
            snackbar.severity === 'success' ? <CheckCircleIcon /> :
            snackbar.severity === 'error' ? <ErrorIcon /> :
            <InfoIcon />
          }
        >
          <AlertTitle>
            {snackbar.severity === 'success' ? 'Success' :
             snackbar.severity === 'error' ? 'Error' : 'Info'}
          </AlertTitle>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default SettingsPage;
