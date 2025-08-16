import React from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
  Box,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';
import { Close as CloseIcon, Warning as WarningIcon, Error as ErrorIcon, Info as InfoIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';

type Severity = 'warning' | 'error' | 'info' | 'success';

interface ConfirmDialogProps {
  /**
   * Whether the dialog is open
   */
  open: boolean;
  
  /**
   * Title of the dialog
   */
  title: string;
  
  /**
   * Content text or React node
   */
  content: React.ReactNode;
  
  /**
   * Text for the confirm button
   * @default 'Confirm'
   */
  confirmText?: string;
  
  /**
   * Text for the cancel button
   * @default 'Cancel'
   */
  cancelText?: string;
  
  /**
   * Callback when the confirm button is clicked
   */
  onConfirm: () => void;
  
  /**
   * Callback when the cancel button or backdrop is clicked
   */
  onCancel: () => void;
  
  /**
   * If true, the dialog will not close when clicking the backdrop
   * @default false
   */
  disableBackdropClick?: boolean;
  
  /**
   * If true, the confirm button will be disabled
   * @default false
   */
  disableConfirmButton?: boolean;
  
  /**
   * If true, the cancel button will be disabled
   * @default false
   */
  disableCancelButton?: boolean;
  
  /**
   * If true, shows a loading spinner on the confirm button
   * @default false
   */
  loading?: boolean;
  
  /**
   * The severity of the dialog (affects icon and color)
   * @default 'warning'
   */
  severity?: Severity;
  
  /**
   * Maximum width of the dialog
   * @default 'sm'
   */
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  
  /**
   * If true, shows a close button in the top-right corner
   * @default true
   */
  showCloseButton?: boolean;
  
  /**
   * Custom styles for the dialog
   */
  sx?: object;
  
  /**
   * Custom styles for the content
   */
  contentSx?: object;
  
  /**
   * Custom styles for the actions container
   */
  actionsSx?: object;
  
  /**
   * Custom styles for the confirm button
   */
  confirmButtonSx?: object;
  
  /**
   * Custom styles for the cancel button
   */
  cancelButtonSx?: object;
  
  /**
   * Custom icon to display
   */
  icon?: React.ReactNode;
  
  /**
   * If true, the dialog will be full screen on mobile
   * @default true
   */
  fullScreenMobile?: boolean;
}

/**
 * A customizable confirmation dialog component that can be used for various purposes
 * such as delete confirmations, warnings, success messages, etc.
 */
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  content,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  disableBackdropClick = false,
  disableConfirmButton = false,
  disableCancelButton = false,
  loading = false,
  severity = 'warning',
  maxWidth = 'sm',
  showCloseButton = true,
  sx = {},
  contentSx = {},
  actionsSx = {},
  confirmButtonSx = {},
  cancelButtonSx = {},
  icon: customIcon,
  fullScreenMobile = true,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const fullScreen = isMobile && fullScreenMobile;
  
  // Get icon and color based on severity
  const getSeverityStyles = () => {
    switch (severity) {
      case 'error':
        return {
          icon: customIcon || <ErrorIcon fontSize="large" color="error" />,
          color: theme.palette.error.main,
          bgColor: theme.palette.error.light,
        };
      case 'success':
        return {
          icon: customIcon || <CheckCircleIcon fontSize="large" color="success" />,
          color: theme.palette.success.main,
          bgColor: theme.palette.success.light,
        };
      case 'info':
        return {
          icon: customIcon || <InfoIcon fontSize="large" color="info" />,
          color: theme.palette.info.main,
          bgColor: theme.palette.info.light,
        };
      case 'warning':
      default:
        return {
          icon: customIcon || <WarningIcon fontSize="large" color="warning" />,
          color: theme.palette.warning.main,
          bgColor: theme.palette.warning.light,
        };
    }
  };
  
  const { icon, color, bgColor } = getSeverityStyles();
  
  const handleClose = (event: {}, reason: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick' && disableBackdropClick) {
      return;
    }
    onCancel();
  };
  
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      maxWidth={maxWidth}
      fullWidth
      fullScreen={fullScreen}
      disableEscapeKeyDown={disableBackdropClick}
      PaperProps={{
        sx: {
          borderRadius: 2,
          ...sx,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          bgcolor: bgColor,
          color: theme.palette.getContrastText(bgColor),
          py: 2,
          pr: 6, // Extra padding to prevent overlap with close button
          position: 'relative',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {icon}
        </Box>
        <Typography variant="h6" component="span" sx={{ fontWeight: 600, color: 'inherit' }}>
          {title}
        </Typography>
        {showCloseButton && (
          <IconButton
            aria-label="close"
            onClick={onCancel}
            disabled={disableCancelButton}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: 'inherit',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        )}
      </DialogTitle>
      
      <DialogContent sx={{ py: 3, ...contentSx }}>
        {typeof content === 'string' ? (
          <DialogContentText id="confirm-dialog-description" sx={{ color: 'text.primary' }}>
            {content}
          </DialogContentText>
        ) : (
          content
        )}
      </DialogContent>
      
      <DialogActions 
        sx={{
          px: 3,
          pb: 3,
          pt: 0,
          gap: 2,
          '& > :not(style) ~ :not(style)': {
            margin: 0,
          },
          ...actionsSx,
        }}
      >
        <Button
          onClick={onCancel}
          disabled={disableCancelButton || loading}
          variant="outlined"
          color="inherit"
          sx={{
            minWidth: 100,
            ...cancelButtonSx,
          }}
        >
          {cancelText}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={disableConfirmButton || loading}
          variant="contained"
          color={severity === 'info' ? 'primary' : severity === 'success' ? 'success' : severity === 'error' ? 'error' : 'warning'}
          autoFocus
          sx={{
            minWidth: 100,
            ...confirmButtonSx,
          }}
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
        >
          {loading ? 'Processing...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;

// Example usage:
//
// 1. Basic confirmation dialog:
//    <ConfirmDialog
//      open={open}
//      title="Delete Item"
//      content="Are you sure you want to delete this item? This action cannot be undone."
//      onConfirm={handleConfirm}
//      onCancel={handleClose}
//    />
//
// 2. With custom severity and loading state:
//    <ConfirmDialog
//      open={open}
//      title="Save Changes"
//      content="Do you want to save your changes?"
//      confirmText="Save"
//      severity="info"
//      loading={isSaving}
//      onConfirm={handleSave}
//      onCancel={handleClose}
//    />
//
// 3. With custom content and actions:
//    <ConfirmDialog
//      open={open}
//      title="Update Available"
//      content={
//        <Box>
//          <Typography>Version 2.0 is available. Would you like to update now?</Typography>
//          <Typography variant="caption" color="text.secondary">
//            The app will restart after the update.
//          </Typography>
//        </Box>
//      }
//      confirmText="Update Now"
//      cancelText="Later"
//      severity="success"
//      onConfirm={handleUpdate}
//      onCancel={handleClose}
//    />
