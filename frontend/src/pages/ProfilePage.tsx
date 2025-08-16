import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Button,
  Divider,
  Grid,
  CircularProgress,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  useMediaQuery,
} from '@mui/material';
import {
  Person as PersonIcon,
  Wallet as WalletIcon,
  ShowChart as ChartIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Payment as PaymentIcon,
  Logout as LogoutIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useGetProfileQuery, useUpdateProfileMutation, useUpdateProfileImageMutation, useDeleteProfileImageMutation } from '../features/api/userApiSlice';
import { formatDate, formatCurrency } from '../utils/formatters';
import { Tooltip, IconButton, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import PersonalInfoTab from '../components/profile/PersonalInfoTab';
import InvestmentProfileTab from '../components/profile/InvestmentProfileTab';
import PortfolioTab from '../components/profile/PortfolioTab';
import SecurityTab from '../components/profile/SecurityTab';
import NotificationsTab from '../components/profile/NotificationsTab';
import PaymentsTab from '../components/profile/PaymentsTab';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `profile-tab-${index}`,
    'aria-controls': `profile-tabpanel-${index}`,
  };
}

const ProfilePage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'info' | 'warning',
  });
  
  // State for tracking form changes
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch user profile data using RTK Query
  const { data: userProfile, isLoading, isError, refetch } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const [updateProfileImage] = useUpdateProfileImageMutation();
  const [deleteProfileImage] = useDeleteProfileImageMutation();
  
  // Handle profile image upload
  const handleImageUpload = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      await updateProfileImage(formData).unwrap();
      refetch();
      showSnackbar('Profile image updated successfully!', 'success');
      return true;
    } catch (error) {
      showSnackbar('Failed to update profile image. Please try again.', 'error');
      return false;
    }
  };
  
  // Handle profile image removal
  const handleRemoveImage = async () => {
    try {
      await deleteProfileImage().unwrap();
      refetch();
      showSnackbar('Profile image removed successfully!', 'success');
      return true;
    } catch (error) {
      showSnackbar('Failed to remove profile image. Please try again.', 'error');
      return false;
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Handle save
  const handleSave = async (data: any) => {
    try {
      await updateProfile(data).unwrap();
      showSnackbar('Profile updated successfully!', 'success');
      refetch();
      setIsEditing(false);
      return true;
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Failed to update profile. Please try again.';
      showSnackbar(errorMessage, 'error');
      
      // Set form errors if available
      if (error?.data?.errors) {
        setFormErrors(error.data.errors);
      }
      
      return false;
    }
  };

  // Handle form input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user types
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSave(formData);
  };

  // Initialize form data when user profile is loaded
  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        email: userProfile.email || '',
        phoneNumber: userProfile.phoneNumber || '',
        dateOfBirth: userProfile.dateOfBirth || '',
        gender: userProfile.gender || 'prefer_not_to_say',
        address: {
          street: userProfile.address?.street || '',
          city: userProfile.address?.city || '',
          state: userProfile.address?.state || '',
          country: userProfile.address?.country || '',
          postalCode: userProfile.address?.postalCode || '',
        },
      });
    }
  }, [userProfile]);

  const handleLogout = () => {
    // Clear auth tokens and redirect to login
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  // Show snackbar
  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Show loading state
  if (isLoading) {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="60vh"
        gap={2}
      >
        <CircularProgress />
        <Typography variant="body1" color="text.secondary">
          Loading your profile...
        </Typography>
      </Box>
    );
  }

  // Show error state
  if (isError || !userProfile) {
    return (
      <Box sx={{ my: 3 }}>
        <Alert 
          severity="error" 
          action={
            <Button 
              color="inherit" 
              size="small" 
              onClick={() => refetch()}
            >
              Retry
            </Button>
          }
        >
          Failed to load profile. Please try again.
        </Alert>
      </Box>
    );
  }

  // Calculate user initials for avatar
  const getUserInitials = () => {
    if (!userProfile?.firstName && !userProfile?.lastName) return 'U';
    return `${userProfile?.firstName?.[0] || ''}${userProfile?.lastName?.[0] || ''}`.toUpperCase();
  };
  
  // Tab configuration
  const tabs = [
    { id: 'personal', label: 'Personal Information', icon: <PersonIcon /> },
    { id: 'investment', label: 'Investment Profile', icon: <WalletIcon /> },
    { id: 'portfolio', label: 'Portfolio', icon: <ChartIcon /> },
    { id: 'security', label: 'Security', icon: <SecurityIcon /> },
    { id: 'notifications', label: 'Notifications', icon: <NotificationsIcon /> },
    { id: 'payments', label: 'Payments', icon: <PaymentIcon /> },
  ];
  
  // Get active tab index
  const getActiveTabIndex = () => {
    return tabs.findIndex(tab => tab.id === activeTab);
  };

  return (
    <Box>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" gutterBottom>
          My Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your personal information and account settings
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Sidebar - Profile Summary */}
        <Grid item xs={12} md={4} lg={3}>
          <Paper>
            <Box display="flex" flexDirection="column" alignItems="center" p={3}>
              <Box position="relative" sx={{ mb: 2 }}>
                <Avatar
                  src={userProfile?.profileImage}
                  sx={{
                    width: 120,
                    height: 120,
                    fontSize: '3rem',
                    bgcolor: theme.palette.primary.main,
                  }}
                >
                  {getUserInitials()}
                </Avatar>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="profile-image-upload"
                  type="file"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleImageUpload(e.target.files[0]);
                    }
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    display: 'flex',
                    gap: 1,
                  }}
                >
                  <label htmlFor="profile-image-upload">
                    <Tooltip title="Change photo">
                      <IconButton
                        color="primary"
                        component="span"
                        size="small"
                        sx={{
                          bgcolor: 'background.paper',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </label>
                  {userProfile?.profileImage && (
                    <Tooltip title="Remove photo">
                      <IconButton
                        color="error"
                        size="small"
                        onClick={handleRemoveImage}
                        sx={{
                          bgcolor: 'background.paper',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              
              <Typography variant="h6" align="center" gutterBottom>
                {userProfile?.firstName} {userProfile?.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center" gutterBottom>
                {userProfile?.email}
                {userProfile?.emailVerified && (
                  <Tooltip title="Email verified" placement="top">
                    <CheckCircleIcon
                      fontSize="small"
                      color="success"
                      sx={{ ml: 0.5, verticalAlign: 'middle' }}
                    />
                  </Tooltip>
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                Member since {userProfile?.createdAt ? formatDate(userProfile.createdAt) : 'N/A'}
              </Typography>
              
              {/* Email verification status */}
              {!userProfile?.emailVerified && (
                <Button
                  variant="outlined"
                  size="small"
                  color="warning"
                  startIcon={<WarningIcon />}
                  onClick={() => {}}
                  sx={{ mt: 1 }}
                >
                  Verify Email
                </Button>
              )}
            </Box>
            
            <Divider />
            
            {/* Navigation Tabs */}
            <Box>
              <List>
                {tabs.map((tab, index) => (
                  <ListItem 
                    button 
                    key={tab.id}
                    onClick={() => setActiveTab(index)}
                    selected={activeTab === index}
                    sx={{
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.action.selected,
                        borderRight: `3px solid ${theme.palette.primary.main}`,
                      },
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      {React.cloneElement(tab.icon, {
                        color: activeTab === index ? 'primary' : 'inherit',
                      })}
                    </ListItemIcon>
                    <ListItemText 
                      primary={tab.label} 
                      primaryTypographyProps={{
                        variant: 'body2',
                        fontWeight: activeTab === index ? 'medium' : 'regular',
                      }}
                    />
                  </ListItem>
                ))}
                
                {/* Logout button */}
                <Divider sx={{ my: 1 }} />
                <ListItem 
                  button 
                  onClick={handleLogout}
                  sx={{
                    color: theme.palette.error.main,
                    '&:hover': {
                      backgroundColor: theme.palette.error.background,
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Logout" 
                    primaryTypographyProps={{
                      variant: 'body2',
                      fontWeight: 'medium',
                    }}
                  />
                </ListItem>
              </List>
            </Box>
          </Paper>
          
          {/* Quick Stats */}
          <Paper sx={{ mt: 3 }}>
            <List>
              <ListItem>
                <ListItemText 
                  primary="Total Investments" 
                  secondary={formatCurrency(userProfile.totalInvestments || 0)}
                  secondaryTypographyProps={{ color: 'primary.main', fontWeight: 'bold' }}
                />
              </ListItem>
              <Divider component="li" />
              <ListItem>
                <ListItemText 
                  primary="Active Goals" 
                  secondary={userProfile.activeGoals || 0}
                  secondaryTypographyProps={{ color: 'primary.main', fontWeight: 'bold' }}
                />
              </ListItem>
              <Divider component="li" />
              <ListItem>
                <ListItemText 
                  primary="Portfolio Return" 
                  secondary={userProfile.portfolioReturn ? `${userProfile.portfolioReturn}%` : 'N/A'}
                  secondaryTypographyProps={{ 
                    color: userProfile.portfolioReturn && userProfile.portfolioReturn >= 0 ? 'success.main' : 'error.main',
                    fontWeight: 'bold' 
                  }}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
        
        {/* Main Content */}
        <Grid item xs={12} md={8} lg={9}>
          <Paper>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange} 
              aria-label="profile tabs"
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab label="Personal Info" icon={<PersonIcon />} iconPosition="start" {...a11yProps(0)} />
              <Tab label="Investment Profile" icon={<WalletIcon />} iconPosition="start" {...a11yProps(1)} />
              <Tab label="Portfolio" icon={<ChartIcon />} iconPosition="start" {...a11yProps(2)} />
              <Tab label="Security" icon={<SecurityIcon />} iconPosition="start" {...a11yProps(3)} />
              <Tab label="Notifications" icon={<NotificationsIcon />} iconPosition="start" {...a11yProps(4)} />
              <Tab label="Payments" icon={<PaymentIcon />} iconPosition="start" {...a11yProps(5)} />
            </Tabs>
            
            <TabPanel value={activeTab} index={0}>
              <PersonalInfoTab 
                userProfile={userProfile} 
                onSave={handleSave} 
                isMobile={isMobile} 
                formData={formData}
                formErrors={formErrors}
                handleInputChange={handleInputChange}
                handleSubmit={handleSubmit}
              />
            </TabPanel>
            
            <TabPanel value={activeTab} index={1}>
              <InvestmentProfileTab 
                userProfile={userProfile} 
                onSave={handleSave} 
                isMobile={isMobile} 
              />
            </TabPanel>
            
            <TabPanel value={activeTab} index={2}>
              <PortfolioTab userProfile={userProfile} isMobile={isMobile} />
            </TabPanel>
            
            <TabPanel value={activeTab} index={3}>
              <SecurityTab userProfile={userProfile} isMobile={isMobile} />
            </TabPanel>
            
            <TabPanel value={activeTab} index={4}>
              <NotificationsTab userProfile={userProfile} onSave={handleSave} isMobile={isMobile} />
            </TabPanel>
            
            <TabPanel value={activeTab} index={5}>
              <PaymentsTab userProfile={userProfile} isMobile={isMobile} />
            </TabPanel>
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{
          '& .MuiPaper-root': {
            minWidth: '300px',
          },
        }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          variant="filled"
          elevation={6}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfilePage;
