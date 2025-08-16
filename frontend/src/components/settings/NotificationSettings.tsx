import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  Typography,
  Divider,
  FormControlLabel,
  Switch,
  Grid,
  Paper,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  FormGroup,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  AlertTitle,
  Collapse,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  PushPin as PushPinIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Info as InfoIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from '@mui/icons-material';

// Types
type NotificationChannel = 'email' | 'sms' | 'push';
type NotificationType = 'account' | 'security' | 'investment' | 'marketing' | 'system';

interface NotificationPreference {
  id: string;
  type: NotificationType;
  email: boolean;
  sms: boolean;
  push: boolean;
  description: string;
}

interface NotificationSettingsProps {
  onSave: () => void;
}

// Mock notification preferences
const initialNotificationPreferences: NotificationPreference[] = [
  {
    id: '1',
    type: 'account',
    email: true,
    sms: true,
    push: true,
    description: 'Account updates, password changes, and login notifications',
  },
  {
    id: '2',
    type: 'security',
    email: true,
    sms: true,
    push: true,
    description: 'Security alerts and suspicious activity',
  },
  {
    id: '3',
    type: 'investment',
    email: true,
    sms: false,
    push: true,
    description: 'Investment updates, dividends, and portfolio performance',
  },
  {
    id: '4',
    type: 'marketing',
    email: false,
    sms: false,
    push: false,
    description: 'Promotions, offers, and product updates',
  },
  {
    id: '5',
    type: 'system',
    email: true,
    sms: false,
    push: true,
    description: 'System maintenance and service updates',
  },
];

// Notification type labels
const notificationTypeLabels: Record<NotificationType, string> = {
  account: 'Account Notifications',
  security: 'Security Alerts',
  investment: 'Investment Updates',
  marketing: 'Marketing Communications',
  system: 'System Notifications',
};

// Channel icons
const channelIcons: Record<NotificationChannel, JSX.Element> = {
  email: <EmailIcon fontSize="small" />,
  sms: <SmsIcon fontSize="small" />,
  push: <PushPinIcon fontSize="small" />,
};

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ onSave }) => {
  const theme = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreference[]>([
    ...initialNotificationPreferences,
  ]);

  // Formik form for notification settings
  const formik = useFormik({
    initialValues: {
      preferences: [...initialNotificationPreferences],
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      notificationTime: '09:00',
      timezone: 'Asia/Kolkata',
      digestFrequency: 'daily',
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Email is required'),
      phone: Yup.string().required('Phone number is required'),
      notificationTime: Yup.string().required('Notification time is required'),
      timezone: Yup.string().required('Timezone is required'),
      digestFrequency: Yup.string().required('Digest frequency is required'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));
        console.log('Notification settings updated:', values);
        setShowSuccess(true);
        setIsEditing(false);
        onSave();
        // Hide success message after 5 seconds
        setTimeout(() => setShowSuccess(false), 5000);
      } catch (error) {
        console.error('Error updating notification settings:', error);
      } finally {
        setIsLoading(false);
      }
    },
  });

  // Handle preference change
  const handlePreferenceChange = (
    id: string,
    channel: NotificationChannel,
    checked: boolean
  ) => {
    const updatedPreferences = preferences.map((pref) =>
      pref.id === id ? { ...pref, [channel]: checked } : pref
    );
    setPreferences(updatedPreferences);
    formik.setFieldValue(
      'preferences',
      updatedPreferences
    );
  };

  // Handle edit button click
  const handleEditClick = () => {
    setIsEditing(true);
    setShowSuccess(false);
  };

  // Handle cancel button click
  const handleCancelClick = () => {
    formik.resetForm();
    setPreferences([...initialNotificationPreferences]);
    setIsEditing(false);
  };

  // Get channel label
  const getChannelLabel = (channel: NotificationChannel) => {
    switch (channel) {
      case 'email':
        return 'Email';
      case 'sms':
        return 'SMS';
      case 'push':
        return 'Push Notification';
      default:
        return '';
    }
  };

  return (
    <Box>
      <Collapse in={showSuccess}>
        <Alert
          severity="success"
          sx={{ mb: 3 }}
          onClose={() => setShowSuccess(false)}
        >
          <AlertTitle>Success</AlertTitle>
          Your notification preferences have been updated successfully.
        </Alert>
      </Collapse>

      <form onSubmit={formik.handleSubmit}>
        <Paper elevation={0} sx={{ p: 3, mb: 4, border: `1px solid ${theme.palette.divider}` }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6">Contact Information</Typography>
            {!isEditing && (
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEditClick}
              >
                Edit
              </Button>
            )}
          </Box>
          
          <Divider sx={{ mb: 3 }} />
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email Address"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                disabled={!isEditing || isLoading}
                InputProps={{
                  startAdornment: <EmailIcon color="action" sx={{ mr: 1 }} />,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone Number"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                disabled={!isEditing || isLoading}
                InputProps={{
                  startAdornment: <SmsIcon color="action" sx={{ mr: 1 }} />,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                id="notificationTime"
                name="notificationTime"
                label="Preferred Notification Time"
                type="time"
                value={formik.values.notificationTime}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.notificationTime && Boolean(formik.errors.notificationTime)}
                helperText={formik.touched.notificationTime && formik.errors.notificationTime}
                disabled={!isEditing || isLoading}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth error={formik.touched.timezone && Boolean(formik.errors.timezone)}>
                <InputLabel id="timezone-label">Timezone</InputLabel>
                <Select
                  labelId="timezone-label"
                  id="timezone"
                  name="timezone"
                  value={formik.values.timezone}
                  label="Timezone"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={!isEditing || isLoading}
                >
                  <MenuItem value="Asia/Kolkata">(GMT+5:30) India Standard Time</MenuItem>
                  <MenuItem value="America/New_York">(GMT-5:00) Eastern Time</MenuItem>
                  <MenuItem value="Europe/London">(GMT+0:00) London</MenuItem>
                  <MenuItem value="Asia/Singapore">(GMT+8:00) Singapore</MenuItem>
                  <MenuItem value="Australia/Sydney">(GMT+10:00) Sydney</MenuItem>
                </Select>
                {formik.touched.timezone && formik.errors.timezone && (
                  <FormHelperText>{formik.errors.timezone}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth error={formik.touched.digestFrequency && Boolean(formik.errors.digestFrequency)}>
                <InputLabel id="digest-frequency-label">Email Digest</InputLabel>
                <Select
                  labelId="digest-frequency-label"
                  id="digestFrequency"
                  name="digestFrequency"
                  value={formik.values.digestFrequency}
                  label="Email Digest"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={!isEditing || isLoading}
                >
                  <MenuItem value="disabled">Disabled</MenuItem>
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                </Select>
                {formik.touched.digestFrequency && formik.errors.digestFrequency && (
                  <FormHelperText>{formik.errors.digestFrequency}</FormHelperText>
                )}
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        <Paper elevation={0} sx={{ p: 3, mb: 4, border: `1px solid ${theme.palette.divider}` }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
              <Typography variant="h6">Notification Preferences</Typography>
              <Typography variant="body2" color="text.secondary">
                Choose how you'd like to be notified about different types of updates
              </Typography>
            </Box>
            {!isEditing && (
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEditClick}
              >
                Edit Preferences
              </Button>
            )}
          </Box>
          
          <Divider sx={{ mb: 3 }} />
          
          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 800 }}>
              <List>
                <ListItem sx={{ borderBottom: `1px solid ${theme.palette.divider}`, py: 1 }}>
                  <Box sx={{ width: 200 }}>
                    <Typography variant="subtitle2">Notification Type</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flex: 1, justifyContent: 'space-between', pl: 4 }}>
                    {Object.entries(channelIcons).map(([channel, icon]) => (
                      <Box key={channel} sx={{ width: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Tooltip title={getChannelLabel(channel as NotificationChannel)}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {icon}
                            <Typography variant="caption" sx={{ ml: 0.5, display: { xs: 'none', sm: 'inline' } }}>
                              {getChannelLabel(channel as NotificationChannel).split(' ')[0]}
                            </Typography>
                          </Box>
                        </Tooltip>
                      </Box>
                    ))}
                  </Box>
                </ListItem>
                
                {preferences.map((preference) => (
                  <ListItem 
                    key={preference.id} 
                    sx={{ 
                      borderBottom: `1px solid ${theme.palette.divider}`, 
                      py: 2,
                      '&:hover': {
                        bgcolor: 'action.hover',
                      },
                    }}
                  >
                    <Box sx={{ width: 200, pr: 2 }}>
                      <Typography variant="subtitle2">
                        {notificationTypeLabels[preference.type] || preference.type}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                        {preference.description}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flex: 1, justifyContent: 'space-between', pl: 4 }}>
                      {(['email', 'sms', 'push'] as NotificationChannel[]).map((channel) => (
                        <Box 
                          key={`${preference.id}-${channel}`} 
                          sx={{ 
                            width: 120, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                          }}
                        >
                          <FormControlLabel
                            control={
                              <Switch
                                checked={preference[channel]}
                                onChange={(e) => handlePreferenceChange(preference.id, channel, e.target.checked)}
                                name={`${preference.id}-${channel}`}
                                color="primary"
                                disabled={!isEditing || isLoading}
                              />
                            }
                            label=""
                            sx={{ m: 0 }}
                          />
                        </Box>
                      ))}
                    </Box>
                  </ListItem>
                ))}
              </List>
            </Box>
          </Box>
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            {isEditing && (
              <>
                <Button
                  variant="outlined"
                  onClick={handleCancelClick}
                  disabled={isLoading}
                  startIcon={<CancelIcon />}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={isLoading}
                  startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            )}
          </Box>
        </Paper>
      </form>
      
      <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}` }}>
        <Box display="flex" alignItems="center" mb={2}>
          <InfoIcon color="info" sx={{ mr: 1 }} />
          <Typography variant="h6">Notification Preferences Help</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" paragraph>
          Manage how you receive notifications from our platform. You can choose to receive notifications via email, SMS, or push notifications for different types of updates.
        </Typography>
        <List dense>
          <ListItem sx={{ px: 0 }}>
            <ListItemText 
              primary="Email Notifications"
              secondary="Delivered to your registered email address. Best for important account updates and summaries."
            />
          </ListItem>
          <ListItem sx={{ px: 0 }}>
            <ListItemText 
              primary="SMS Notifications"
              secondary="Sent to your mobile number. Ideal for critical alerts and time-sensitive information."
            />
          </ListItem>
          <ListItem sx={{ px: 0 }}>
            <ListItemText 
              primary="Push Notifications"
              secondary="Delivered to your device when you have the app installed. Great for real-time updates."
            />
          </ListItem>
        </List>
      </Paper>
    </Box>
  );
};

export default NotificationSettings;
