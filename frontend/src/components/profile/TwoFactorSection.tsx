import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Divider,
  Alert,
  AlertTitle,
  Box,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Security as SecurityIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  QrCode as QrCodeIcon,
  PhoneIphone as PhoneIphoneIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
} from '@mui/icons-material';
import { FormikProps } from 'formik';

interface TwoFactorFormValues {
  code: string;
}

interface TwoFactorStatus {
  enabled: boolean;
  verified: boolean;
}

interface TwoFactorSectionProps {
  twoFactorStatus: TwoFactorStatus;
  twoFactorData: { secret: string; qrCodeUrl: string } | null;
  formik: FormikProps<TwoFactorFormValues>;
  show2FACode: boolean;
  setShow2FACode: (show: boolean) => void;
  setTwoFactorData: (data: { secret: string; qrCodeUrl: string } | null) => void;
  setTwoFactorStatus: (status: TwoFactorStatus) => void;
  isLoading: boolean;
  error: string | null;
  success: string | null;
  setError: (error: string | null) => void;
  setSuccess: (success: string | null) => void;
  isMobile: boolean;
}

const TwoFactorSection: React.FC<TwoFactorSectionProps> = ({
  twoFactorStatus,
  twoFactorData,
  formik,
  show2FACode,
  setShow2FACode,
  setTwoFactorData,
  setTwoFactorStatus,
  isLoading,
  error,
  success,
  setError,
  setSuccess,
  isMobile,
}) => {
  return (
    <Card variant="outlined">
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <SecurityIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Two-Factor Authentication</Typography>
        </Box>
        
        <Divider sx={{ mb: 3 }} />
        
        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }} 
            onClose={() => setError(null)}
          >
            <AlertTitle>Error</AlertTitle>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert 
            severity="success" 
            sx={{ mb: 3 }} 
            onClose={() => setSuccess(null)}
          >
            <AlertTitle>Success</AlertTitle>
            {success}
          </Alert>
        )}
        
        {twoFactorStatus.enabled && twoFactorStatus.verified ? (
          <Box>
            <Alert 
              icon={<CheckCircleIcon fontSize="inherit" />} 
              severity="success"
              sx={{ mb: 3 }}
            >
              <AlertTitle>Two-factor authentication is enabled</AlertTitle>
              Your account is protected with an extra layer of security.
            </Alert>
            
            <form onSubmit={formik.handleSubmit}>
              <Typography variant="body1" paragraph>
                To disable two-factor authentication, please enter your verification code below.
              </Typography>
              
              <TextField
                fullWidth
                id="code"
                name="code"
                label="Verification Code"
                type={show2FACode ? 'text' : 'password'}
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.code && Boolean(formik.errors.code)}
                helperText={formik.touched.code && formik.errors.code}
                margin="normal"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle code visibility"
                        onClick={() => setShow2FACode(!show2FACode)}
                        edge="end"
                      >
                        {show2FACode ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              <Box display="flex" justifyContent="flex-end" mt={3}>
                <Button
                  type="submit"
                  variant="outlined"
                  color="error"
                  disabled={isLoading}
                  startIcon={<LockOpenIcon />}
                >
                  {isLoading ? 'Disabling...' : 'Disable Two-Factor Authentication'}
                </Button>
              </Box>
            </form>
          </Box>
        ) : twoFactorData ? (
          <Box>
            <Alert 
              icon={<InfoIcon fontSize="inherit" />} 
              severity="info"
              sx={{ mb: 3 }}
            >
              <AlertTitle>Set up two-factor authentication</AlertTitle>
              Scan the QR code below with your authenticator app and enter the generated code to verify.
            </Alert>
            
            <Box display="flex" flexDirection={isMobile ? 'column' : 'row'} alignItems="center" mb={3}>
              <Box 
                component="img" 
                src={twoFactorData.qrCodeUrl} 
                alt="QR Code" 
                sx={{ 
                  width: 200, 
                  height: 200, 
                  border: `1px solid #e0e0e0`, 
                  p: 1, 
                  mr: isMobile ? 0 : 3,
                  mb: isMobile ? 2 : 0,
                }} 
              />
              
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Can't scan the QR code?
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Enter this code manually in your authenticator app:
                </Typography>
                <Box 
                  component="pre" 
                  sx={{ 
                    p: 1.5, 
                    bgcolor: 'background.default', 
                    borderRadius: 1, 
                    overflowX: 'auto',
                    fontFamily: 'monospace',
                  }}
                >
                  {twoFactorData.secret.match(/.{1,4}/g)?.join(' ')}
                </Box>
              </Box>
            </Box>
            
            <form onSubmit={formik.handleSubmit}>
              <TextField
                fullWidth
                id="code"
                name="code"
                label="Verification Code"
                type={show2FACode ? 'text' : 'password'}
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.code && Boolean(formik.errors.code)}
                helperText={formik.touched.code ? formik.errors.code : 'Enter the 6-digit code from your authenticator app'}
                margin="normal"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle code visibility"
                        onClick={() => setShow2FACode(!show2FACode)}
                        edge="end"
                      >
                        {show2FACode ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              <Box display="flex" justifyContent="space-between" mt={3}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setTwoFactorData(null);
                    formik.resetForm();
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={isLoading || !formik.isValid}
                  startIcon={<SecurityIcon />}
                >
                  {isLoading ? 'Verifying...' : 'Verify and Enable'}
                </Button>
              </Box>
            </form>
          </Box>
        ) : (
          <Box>
            <Alert 
              icon={<WarningIcon fontSize="inherit" />} 
              severity="warning"
              sx={{ mb: 3 }}
            >
              <AlertTitle>Two-factor authentication is disabled</AlertTitle>
              Add an extra layer of security to your account by enabling two-factor authentication.
            </Alert>
            
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                How it works
              </Typography>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIphoneIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Download an authenticator app" 
                    secondary="We recommend Google Authenticator, Microsoft Authenticator, or Authy"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <QrCodeIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Scan the QR code" 
                    secondary="You'll see a QR code to scan with your authenticator app"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LockIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Enter the verification code" 
                    secondary="After scanning, enter the 6-digit code to verify setup"
                  />
                </ListItem>
              </List>
              
              <Box display="flex" justifyContent="flex-end" mt={3}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => formik.handleSubmit()}
                  disabled={isLoading}
                  startIcon={<SecurityIcon />}
                >
                  {isLoading ? 'Setting up...' : 'Set Up Two-Factor Authentication'}
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default TwoFactorSection;
