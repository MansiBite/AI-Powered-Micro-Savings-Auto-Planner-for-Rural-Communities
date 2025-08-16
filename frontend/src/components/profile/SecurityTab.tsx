import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Divider,
  Switch,
  FormControlLabel,
  Alert,
  AlertTitle,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  LinearProgress,
  useTheme,
  Paper,
  Chip,
  Avatar,
  ButtonGroup,
} from '@mui/material';
import {
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
  Security as SecurityIcon,
  Devices as DevicesIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Delete as DeleteIcon,
  Logout as LogoutIcon,
  Computer as ComputerIcon,
  Smartphone as SmartphoneIcon,
  Tablet as TabletIcon,
  Public as PublicIcon,
  Language as BrowserIcon,
} from '@mui/icons-material';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { useFormik } from 'formik';
import * as Yup from 'yup';

interface SecurityTabProps {
  userProfile: any;
  onUpdatePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  onEnable2FA: () => Promise<{ secret: string; qrCodeUrl: string }>;
  onDisable2FA: (code: string) => Promise<boolean>;
  onVerify2FA: (code: string) => Promise<boolean>;
  onLogoutOtherDevices: () => Promise<boolean>;
  onRevokeSession: (sessionId: string) => Promise<boolean>;
  isMobile: boolean;
}

interface Session {
  id: string;
  ipAddress: string;
  userAgent: string;
  lastActive: string;
  isCurrent: boolean;
  location: {
    city?: string;
    country?: string;
    countryCode?: string;
    region?: string;
  };
  device: {
    type: 'desktop' | 'mobile' | 'tablet' | 'unknown';
    os: string;
    browser: string;
  };
}

const SecurityTab: React.FC<SecurityTabProps> = ({
  userProfile,
  onUpdatePassword,
  onEnable2FA,
  onDisable2FA,
  onVerify2FA,
  onLogoutOtherDevices,
  onRevokeSession,
  isMobile,
}) => {
  const theme = useTheme();
  const [activeSection, setActiveSection] = useState<'password' | '2fa' | 'sessions'>('password');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [show2FACode, setShow2FACode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isRevokeDialogOpen, setIsRevokeDialogOpen] = useState(false);
  const [isLogoutAllDialogOpen, setIsLogoutAllDialogOpen] = useState(false);
  const [twoFactorStatus, setTwoFactorStatus] = useState({
    enabled: userProfile?.twoFactorEnabled || false,
    verified: userProfile?.twoFactorVerified || false,
  });
  const [twoFactorData, setTwoFactorData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
  
  // Mock sessions data - in a real app, this would come from an API
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: 'current-session',
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      lastActive: new Date().toISOString(),
      isCurrent: true,
      location: {
        city: 'Mumbai',
        country: 'India',
        countryCode: 'IN',
        region: 'Maharashtra',
      },
      device: {
        type: 'desktop',
        os: 'Windows 10',
        browser: 'Chrome 91',
      },
    },
    {
      id: 'session-2',
      ipAddress: '203.0.113.45',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',
      lastActive: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      isCurrent: false,
      location: {
        city: 'Delhi',
        country: 'India',
        countryCode: 'IN',
        region: 'Delhi',
      },
      device: {
        type: 'mobile',
        os: 'iOS 14.6',
        browser: 'Safari',
      },
    },
    {
      id: 'session-3',
      ipAddress: '198.51.100.123',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
      lastActive: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      isCurrent: false,
      location: {
        city: 'Bangalore',
        country: 'India',
        countryCode: 'IN',
        region: 'Karnataka',
      },
      device: {
        type: 'desktop',
        os: 'Windows 10',
        browser: 'Firefox 89',
      },
    },
  ]);

  // Password change form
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
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
          'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
        )
        .required('New password is required')
        .notOneOf(
          [Yup.ref('currentPassword'), null],
          'New password must be different from current password'
        ),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
        .required('Please confirm your new password'),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        setIsLoading(true);
        setError(null);
        setSuccess(null);
        
        const success = await onUpdatePassword(values.currentPassword, values.newPassword);
        
        if (success) {
          setSuccess('Your password has been updated successfully.');
          resetForm();
        } else {
          setError('Failed to update password. Please check your current password and try again.');
        }
      } catch (err) {
        console.error('Error updating password:', err);
        setError('An error occurred while updating your password. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    },
  });

  // 2FA form
  const twoFactorFormik = useFormik({
    initialValues: {
      code: '',
    },
    validationSchema: Yup.object({
      code: Yup.string()
        .required('Verification code is required')
        .matches(/^\d{6}$/, 'Code must be 6 digits'),
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError(null);
        setSuccess(null);
        
        let success = false;
        
        if (twoFactorStatus.enabled) {
          // Disable 2FA
          success = await onDisable2FA(values.code);
          if (success) {
            setTwoFactorStatus({ enabled: false, verified: false });
            setSuccess('Two-factor authentication has been disabled.');
          } else {
            setError('Invalid verification code. Please try again.');
          }
        } else if (twoFactorData) {
          // Verify 2FA setup
          success = await onVerify2FA(values.code);
          if (success) {
            setTwoFactorStatus({ enabled: true, verified: true });
            setTwoFactorData(null);
            setSuccess('Two-factor authentication has been enabled successfully!');
          } else {
            setError('Invalid verification code. Please try again.');
          }
        } else {
          // Enable 2FA - first step
          try {
            const data = await onEnable2FA();
            setTwoFactorData(data);
            setSuccess('Scan the QR code with your authenticator app and enter the generated code below.');
          } catch (err) {
            console.error('Error enabling 2FA:', err);
            setError('Failed to set up two-factor authentication. Please try again.');
          }
        }
      } catch (err) {
        console.error('Error with 2FA:', err);
        setError('An error occurred. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
  });

  // ... rest of the component code ...

  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h6" gutterBottom>
          Security Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your account security settings and active sessions
        </Typography>
      </Box>
      
      <Box mb={3}>
        <Paper variant="outlined" sx={{ p: 1, display: 'inline-block' }}>
          <ButtonGroup variant="text" size={isMobile ? 'small' : 'medium'}>
            <Button
              onClick={() => setActiveSection('password')}
              variant={activeSection === 'password' ? 'contained' : 'text'}
              startIcon={<LockIcon />}
            >
              Password
            </Button>
            <Button
              onClick={() => setActiveSection('2fa')}
              variant={activeSection === '2fa' ? 'contained' : 'text'}
              startIcon={<SecurityIcon />}
            >
              Two-Factor Auth
            </Button>
            <Button
              onClick={() => setActiveSection('sessions')}
              variant={activeSection === 'sessions' ? 'contained' : 'text'}
              startIcon={<DevicesIcon />}
            >
              Active Sessions
            </Button>
          </ButtonGroup>
        </Paper>
      </Box>
      
      {isLoading && <LinearProgress />}
      
      {activeSection === 'password' && (
        <PasswordSection 
          formik={passwordFormik}
          showCurrentPassword={showCurrentPassword}
          showNewPassword={showNewPassword}
          showConfirmPassword={showConfirmPassword}
          setShowCurrentPassword={setShowCurrentPassword}
          setShowNewPassword={setShowNewPassword}
          setShowConfirmPassword={setShowConfirmPassword}
          isLoading={isLoading}
          error={error}
          success={success}
          setError={setError}
          setSuccess={setSuccess}
        />
      )}
      
      {activeSection === '2fa' && (
        <TwoFactorSection 
          twoFactorStatus={twoFactorStatus}
          twoFactorData={twoFactorData}
          formik={twoFactorFormik}
          show2FACode={show2FACode}
          setShow2FACode={setShow2FACode}
          setTwoFactorData={setTwoFactorData}
          setTwoFactorStatus={setTwoFactorStatus}
          isLoading={isLoading}
          error={error}
          success={success}
          setError={setError}
          setSuccess={setSuccess}
          isMobile={isMobile}
        />
      )}
      
      {activeSection === 'sessions' && (
        <SessionsSection 
          sessions={sessions}
          isLoading={isLoading}
          error={error}
          success={success}
          setError={setError}
          setSuccess={setSuccess}
          isMobile={isMobile}
          onRevokeSession={onRevokeSession}
          onLogoutOtherDevices={onLogoutOtherDevices}
          setSessions={setSessions}
        />
      )}
      
      {/* Dialogs */}
      <Dialog
        open={isRevokeDialogOpen}
        onClose={() => setIsRevokeDialogOpen(false)}
      >
        <DialogTitle>Revoke Session</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to revoke this session? This will log out the device.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsRevokeDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleRevokeSession} 
            color="error"
            variant="contained"
            disabled={isLoading}
          >
            {isLoading ? 'Revoking...' : 'Revoke'}
          </Button>
        </DialogActions>
      </Dialog>
      
      <Dialog
        open={isLogoutAllDialogOpen}
        onClose={() => setIsLogoutAllDialogOpen(false)}
      >
        <DialogTitle>Log Out All Other Devices</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will log out all other devices except your current one. Are you sure you want to continue?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsLogoutAllDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleLogoutAllDevices} 
            color="error"
            variant="contained"
            disabled={isLoading}
          >
            {isLoading ? 'Logging Out...' : 'Log Out All Devices'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SecurityTab;
