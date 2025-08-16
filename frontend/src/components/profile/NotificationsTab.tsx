import React from 'react';
import { Box, Typography, Switch, FormGroup, FormControlLabel, Paper } from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';

const NotificationsTab: React.FC = () => {
  const [notifications, setNotifications] = React.useState({
    email: true,
    push: true,
    sms: false,
    investmentUpdates: true,
    marketNews: true,
    accountActivity: true,
  });

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNotifications({
      ...notifications,
      [event.target.name]: event.target.checked,
    });
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Typography variant="h5" gutterBottom sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <NotificationsActiveIcon color="primary" />
        Notification Settings
      </Typography>
      
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Notification Methods</Typography>
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={notifications.email}
                onChange={handleToggle}
                name="email"
                color="primary"
              />
            }
            label="Email Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={notifications.push}
                onChange={handleToggle}
                name="push"
                color="primary"
              />
            }
            label="Push Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={notifications.sms}
                onChange={handleToggle}
                name="sms"
                color="primary"
              />
            }
            label="SMS Alerts"
          />
        </FormGroup>
      </Paper>

      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Notification Types</Typography>
        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={notifications.investmentUpdates}
                onChange={handleToggle}
                name="investmentUpdates"
                color="primary"
              />
            }
            label="Investment Updates"
          />
          <FormControlLabel
            control={
              <Switch
                checked={notifications.marketNews}
                onChange={handleToggle}
                name="marketNews"
                color="primary"
              />
            }
            label="Market News"
          />
          <FormControlLabel
            control={
              <Switch
                checked={notifications.accountActivity}
                onChange={handleToggle}
                name="accountActivity"
                color="primary"
              />
            }
            label="Account Activity"
          />
        </FormGroup>
      </Paper>

      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          <NotificationsOffIcon sx={{ verticalAlign: 'middle', mr: 0.5 }} />
          Changes are saved automatically
        </Typography>
      </Box>
    </Box>
  );
};

export default NotificationsTab;
