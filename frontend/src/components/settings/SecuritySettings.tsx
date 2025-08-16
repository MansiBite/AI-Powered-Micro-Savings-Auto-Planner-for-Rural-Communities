import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box, Typography, Divider, Button, TextField, InputAdornment, IconButton,
  Paper, FormControl, InputLabel, OutlinedInput, FormHelperText, Alert,
  AlertTitle, Collapse, CircularProgress, Grid, List, ListItem, ListItemIcon,
  ListItemText, ListItemSecondaryAction, Switch, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Tooltip, Chip
} from '@mui/material';
import {
  Lock, Visibility, VisibilityOff, Security, CheckCircle, Error as ErrorIcon,
  Info, Devices, QrCode, PhoneIphone, Edit, Save, Cancel, Refresh, Check, Close
} from '@mui/icons-material';

// Types
interface SecuritySettingsProps {
  onSave: () => void;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({ onSave }) => {
  const theme = useTheme();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [show2FACode, setShow2FACode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Formik for password change form
  const passwordFormik = useFormik({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      currentPassword: Yup.string().required('Current password is required'),
      newPassword: Yup.string()
        .min(8, 'Password must be at least 8 characters')
        .required('New password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
        .required('Please confirm your new password'),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('Password changed:', values);
        setShowSuccess(true);
        passwordFormik.resetForm();
        onSave();
        setTimeout(() => setShowSuccess(false), 5000);
      } catch (error) {
        console.error('Error changing password:', error);
      } finally {
        setIsLoading(false);
      }
    },
  });

  const toggle2FA = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setTwoFactorEnabled(!twoFactorEnabled);
      setShowSuccess(true);
      onSave();
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (error) {
      console.error('Error toggling 2FA:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box>
      <Collapse in={showSuccess}>
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setShowSuccess(false)}>
          <AlertTitle>Success</AlertTitle>
          Your security settings have been updated.
        </Alert>
      </Collapse>

      {/* Password Section */}
      <Paper elevation={0} sx={{ p: 3, mb: 4, border: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6" gutterBottom>Change Password</Typography>
        <Divider sx={{ mb: 3 }} />
        
        <form onSubmit={passwordFormik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth variant="outlined">
                <InputLabel>Current Password</InputLabel>
                <OutlinedInput
                  type={showCurrentPassword ? 'text' : 'password'}
                  {...passwordFormik.getFieldProps('currentPassword')}
                  error={passwordFormik.touched.currentPassword && Boolean(passwordFormik.errors.currentPassword)}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowCurrentPassword(!showCurrentPassword)} edge="end">
                        {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  }
                  label="Current Password"
                />
                {passwordFormik.touched.currentPassword && passwordFormik.errors.currentPassword && (
                  <FormHelperText error>{passwordFormik.errors.currentPassword}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth variant="outlined">
                <InputLabel>New Password</InputLabel>
                <OutlinedInput
                  type={showNewPassword ? 'text' : 'password'}
                  {...passwordFormik.getFieldProps('newPassword')}
                  error={passwordFormik.touched.newPassword && Boolean(passwordFormik.errors.newPassword)}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                        {showNewPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  }
                  label="New Password"
                />
                {passwordFormik.touched.newPassword && passwordFormik.errors.newPassword && (
                  <FormHelperText error>{passwordFormik.errors.newPassword}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={isLoading || !passwordFormik.dirty || !passwordFormik.isValid}
                startIcon={isLoading ? <CircularProgress size={20} /> : <Save />}
              >
                {isLoading ? 'Updating...' : 'Change Password'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Two-Factor Authentication Section */}
      <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}` }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography variant="h6">Two-Factor Authentication</Typography>
            <Typography variant="body2" color="text.secondary">
              Add an extra layer of security to your account
            </Typography>
          </Box>
          <Chip 
            label={twoFactorEnabled ? 'Enabled' : 'Disabled'} 
            color={twoFactorEnabled ? 'success' : 'default'}
            variant="outlined"
            icon={twoFactorEnabled ? <CheckCircle /> : <ErrorIcon />}
          />
        </Box>
        
        <Divider sx={{ mb: 3 }} />
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography>Two-Factor Authentication</Typography>
            <Typography variant="body2" color="text.secondary">
              {twoFactorEnabled 
                ? 'Protects your account with an extra layer of security' 
                : 'Add an extra layer of security to your account'}
            </Typography>
          </Box>
          <Button
            variant="outlined"
            color={twoFactorEnabled ? 'error' : 'primary'}
            onClick={toggle2FA}
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={20} /> : twoFactorEnabled ? <Close /> : <Security />}
          >
            {twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default SecuritySettings;
