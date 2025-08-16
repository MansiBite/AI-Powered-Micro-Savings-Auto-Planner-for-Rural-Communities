import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Divider,
  Alert,
  AlertTitle,
  Box,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  LinearProgress,
  useTheme,
} from '@mui/material';
import {
  Devices as DevicesIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Receipt as StatementIcon,
  SwapHoriz as TransactIcon,
  Timeline as PerformanceIcon,
  Computer as ComputerIcon,
  Smartphone as SmartphoneIcon,
  Tablet as TabletIcon,
  Public as PublicIcon,
  Language as BrowserIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { formatDistanceToNow, parseISO } from 'date-fns';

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

interface SessionsSectionProps {
  sessions: Session[];
  isLoading: boolean;
  error: string | null;
  success: string | null;
  setError: (error: string | null) => void;
  setSuccess: (success: string | null) => void;
  isMobile: boolean;
  onRevokeSession: (sessionId: string) => Promise<boolean>;
  onLogoutOtherDevices: () => Promise<boolean>;
  setSessions: (sessions: Session[]) => void;
}

const SessionsSection: React.FC<SessionsSectionProps> = ({
  sessions,
  isLoading,
  error,
  success,
  setError,
  setSuccess,
  isMobile,
  onRevokeSession,
  onLogoutOtherDevices,
  setSessions,
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isRevokeDialogOpen, setIsRevokeDialogOpen] = useState(false);
  const [isLogoutAllDialogOpen, setIsLogoutAllDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, session: Session) => {
    setAnchorEl(event.currentTarget);
    setSelectedSession(session);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSession(null);
  };

  const handleRevokeClick = (session: Session) => {
    setSelectedSession(session);
    setIsRevokeDialogOpen(true);
    handleMenuClose();
  };

  const handleRevokeSession = async () => {
    if (!selectedSession) return;
    
    try {
      setIsProcessing(true);
      setError(null);
      
      const success = await onRevokeSession(selectedSession.id);
      
      if (success) {
        setSessions(sessions.filter(s => s.id !== selectedSession.id));
        setSuccess(`Session from ${selectedSession.device.browser} has been revoked.`);
      } else {
        setError('Failed to revoke session. Please try again.');
      }
    } catch (err) {
      console.error('Error revoking session:', err);
      setError('An error occurred while revoking the session.');
    } finally {
      setIsProcessing(false);
      setIsRevokeDialogOpen(false);
      setSelectedSession(null);
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      setIsProcessing(true);
      setError(null);
      
      const success = await onLogoutOtherDevices();
      
      if (success) {
        // Keep only the current session
        const currentSession = sessions.find(s => s.isCurrent);
        setSessions(currentSession ? [currentSession] : []);
        setSuccess('All other devices have been logged out successfully.');
      } else {
        setError('Failed to log out other devices. Please try again.');
      }
    } catch (err) {
      console.error('Error logging out other devices:', err);
      setError('An error occurred while logging out other devices.');
    } finally {
      setIsProcessing(false);
      setIsLogoutAllDialogOpen(false);
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'mobile':
        return <SmartphoneIcon />;
      case 'tablet':
        return <TabletIcon />;
      case 'desktop':
        return <ComputerIcon />;
      default:
        return <DevicesIcon />;
    }
  };

  const getBrowserIcon = (browser: string) => {
    const browserLower = browser.toLowerCase();
    
    if (browserLower.includes('chrome')) {
      return <BrowserIcon sx={{ color: '#4285F4' }} />;
    } else if (browserLower.includes('firefox')) {
      return <BrowserIcon sx={{ color: '#FF9500' }} />;
    } else if (browserLower.includes('safari')) {
      return <BrowserIcon sx={{ color: '#000000' }} />;
    } else if (browserLower.includes('edge')) {
      return <BrowserIcon sx={{ color: '#0078D7' }} />;
    } else if (browserLower.includes('opera')) {
      return <BrowserIcon sx={{ color: '#FF1B2D' }} />;
    } else {
      return <PublicIcon />;
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <DevicesIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Active Sessions</Typography>
        </Box>
        
        <Divider sx={{ mb: 3 }} />
        
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            <AlertTitle>Error</AlertTitle>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
            <AlertTitle>Success</AlertTitle>
            {success}
          </Alert>
        )}
        
        <Box mb={3}>
          <Typography variant="body1" paragraph>
            This is a list of devices that have logged into your account. If you don't recognize a device, you can revoke access.
          </Typography>
          
          <Box display="flex" justifyContent="flex-end" mt={2}>
            <Button
              variant="outlined"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={() => setIsLogoutAllDialogOpen(true)}
              disabled={sessions.length <= 1 || isLoading}
            >
              Log Out All Other Devices
            </Button>
          </Box>
        </Box>
        
        <Paper variant="outlined">
          <List>
            {sessions.length === 0 ? (
              <ListItem>
                <ListItemText primary="No active sessions found" />
              </ListItem>
            ) : (
              sessions.map((session) => (
                <React.Fragment key={session.id}>
                  <ListItem>
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: session.isCurrent ? 'primary.main' : 'grey.400' }}>
                        {getDeviceIcon(session.device.type)}
                      </Avatar>
                    </ListItemIcon>
                    
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" flexWrap="wrap">
                          <Box component="span" mr={1} display="flex" alignItems="center">
                            {getBrowserIcon(session.device.browser)}
                          </Box>
                          <Typography variant="subtitle1" component="span" sx={{ mr: 1 }}>
                            {session.device.browser} on {session.device.os}
                          </Typography>
                          {session.isCurrent && (
                            <Chip 
                              label="This Device" 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <>
                          <Box component="span" display="block">
                            {session.ipAddress}
                            {session.location.city && ` • ${session.location.city}, ${session.location.country}`}
                          </Box>
                          <Box component="span" display="block">
                            Last active {formatDistanceToNow(parseISO(session.lastActive))} ago
                          </Box>
                        </>
                      }
                    />
                    
                    {!session.isCurrent && (
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          aria-label="more"
                          onClick={(e) => handleMenuOpen(e, session)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    )}
                  </ListItem>
                  <Divider component="li" />
                </React.Fragment>
              ))
            )}
          </List>
        </Paper>
        
        {/* Session Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          onClick={handleMenuClose}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
        >
          <MenuItem onClick={() => selectedSession && handleRevokeClick(selectedSession)}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText primary="Revoke Session" primaryTypographyProps={{ color: 'error' }} />
          </MenuItem>
          <MenuItem>
            <ListItemIcon>
              <VisibilityIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="View Details" />
          </MenuItem>
        </Menu>
        
        {/* Revoke Session Dialog */}
        <Dialog
          open={isRevokeDialogOpen}
          onClose={() => setIsRevokeDialogOpen(false)}
        >
          <DialogTitle>Revoke Session</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to revoke this session? This will log out the device.
            </DialogContentText>
            {selectedSession && (
              <Box mt={2} p={2} bgcolor="action.hover" borderRadius={1}>
                <Typography variant="body2">
                  <strong>Device:</strong> {selectedSession.device.browser} on {selectedSession.device.os}
                </Typography>
                <Typography variant="body2">
                  <strong>Location:</strong> {selectedSession.ipAddress}
                  {selectedSession.location.city && ` (${selectedSession.location.city}, ${selectedSession.location.country})`}
                </Typography>
                <Typography variant="body2">
                  <strong>Last Active:</strong> {formatDistanceToNow(parseISO(selectedSession.lastActive))} ago
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setIsRevokeDialogOpen(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleRevokeSession}
              color="error"
              variant="contained"
              disabled={isProcessing}
              startIcon={<LogoutIcon />}
            >
              {isProcessing ? 'Revoking...' : 'Revoke Session'}
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Logout All Dialog */}
        <Dialog
          open={isLogoutAllDialogOpen}
          onClose={() => setIsLogoutAllDialogOpen(false)}
        >
          <DialogTitle>Log Out All Other Devices</DialogTitle>
          <DialogContent>
            <DialogContentText>
              This will log out all other devices except your current one. Are you sure you want to continue?
            </DialogContentText>
            <Box mt={2} p={2} bgcolor="warning.light" color="warning.contrastText" borderRadius={1}>
              <Typography variant="body2">
                <strong>Note:</strong> This action will log you out of all other devices where you're currently signed in.
                You will need to sign in again on those devices.
              </Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setIsLogoutAllDialogOpen(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleLogoutAllDevices}
              color="error"
              variant="contained"
              disabled={isProcessing}
              startIcon={<LogoutIcon />}
            >
              {isProcessing ? 'Logging Out...' : 'Log Out All Devices'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default SessionsSection;
