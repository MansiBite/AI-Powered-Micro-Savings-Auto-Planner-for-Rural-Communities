import React from 'react';
import { Box, CircularProgress, Typography, useTheme, keyframes } from '@mui/material';
import { useMediaQuery } from '@mui/material';

interface LoadingSpinnerProps {
  /**
   * The size of the spinner
   * @default 40
   */
  size?: number;
  
  /**
   * The thickness of the spinner
   * @default 4
   */
  thickness?: number;
  
  /**
   * Optional text to display below the spinner
   */
  label?: string;
  
  /**
   * If true, centers the spinner in the viewport
   * @default false
   */
  fullScreen?: boolean;
  
  /**
   * Custom styles for the container
   */
  sx?: object;
  
  /**
   * The color of the spinner
   * @default 'primary'
   */
  color?: 'primary' | 'secondary' | 'inherit' | 'error' | 'info' | 'success' | 'warning';
  
  /**
   * The variant of the spinner
   * @default 'indeterminate'
   */
  variant?: 'determinate' | 'indeterminate';
  
  /**
   * The value of the progress (0-100) for determinate variant
   * @default 0
   */
  value?: number;
  
  /**
   * If true, shows a pulsing animation around the spinner
   * @default false
   */
  withPulse?: boolean;
  
  /**
   * If true, shows a subtle backdrop behind the spinner
   * @default false
   */
  withBackdrop?: boolean;
  
  /**
   * Custom backdrop styles
   */
  backdropSx?: object;
}

// Pulsing animation for the spinner
const pulseAnimation = keyframes`
  0% {
    transform: scale(1);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.9;
  }
  100% {
    transform: scale(1);
    opacity: 0.7;
  }
`;

/**
 * A customizable loading spinner component with multiple variants and options.
 * Can be used as a full-screen loader, inline loader, or with custom content.
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 40,
  thickness = 4,
  label,
  fullScreen = false,
  sx = {},
  color = 'primary',
  variant = 'indeterminate',
  value = 0,
  withPulse = false,
  withBackdrop = false,
  backdropSx = {},
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Adjust size for mobile
  const adjustedSize = isMobile ? size * 0.8 : size;
  
  // Base spinner styles
  const spinnerSx = {
    animation: withPulse ? `${pulseAnimation} 2s infinite ease-in-out` : 'none',
    position: 'relative',
    display: 'inline-flex',
    ...sx,
  };
  
  // Container styles
  const containerSx = {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    ...(fullScreen ? {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: theme.zIndex.modal,
      backgroundColor: withBackdrop ? 'rgba(255, 255, 255, 0.7)' : 'transparent',
      backdropFilter: withBackdrop ? 'blur(2px)' : 'none',
      ...backdropSx,
    } : {}),
  };
  
  // Label styles
  const labelSx = {
    color: theme.palette.text.secondary,
    fontSize: isMobile ? '0.875rem' : '1rem',
    fontWeight: 500,
    textAlign: 'center',
    maxWidth: '80%',
    margin: '0 auto',
  };
  
  return (
    <Box sx={containerSx}>
      <Box sx={spinnerSx}>
        <CircularProgress
          variant={variant}
          value={variant === 'determinate' ? value : undefined}
          size={adjustedSize}
          thickness={thickness}
          color={color}
          sx={{
            '&.MuiCircularProgress-colorPrimary': {
              color: theme.palette.primary.main,
            },
            '&.MuiCircularProgress-colorSecondary': {
              color: theme.palette.secondary.main,
            },
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            },
          }}
        />
        {variant === 'determinate' && (
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography
              variant="caption"
              component="div"
              color="text.secondary"
              sx={{
                fontSize: `${adjustedSize * 0.2}px`,
                fontWeight: 'bold',
                lineHeight: 1,
              }}
            >
              {`${Math.round(value)}%`}
            </Typography>
          </Box>
        )}
      </Box>
      {label && (
        <Typography variant="body2" sx={labelSx}>
          {label}
        </Typography>
      )}
    </Box>
  );
};

export default LoadingSpinner;

// Example usage in your components:
//
// 1. Basic usage:
//    <LoadingSpinner />
//
// 2. With a label:
//    <LoadingSpinner label="Loading data..." />
//
// 3. Full screen with backdrop:
//    <LoadingSpinner fullScreen withBackdrop label="Please wait..." />
//
// 4. Determinate progress:
//    const [progress, setProgress] = useState(0);
//    <LoadingSpinner 
//      variant="determinate" 
//      value={progress} 
//      label={`Uploading... ${progress}%`} 
//    />
//
// 5. With custom size and color:
//    <LoadingSpinner size={60} thickness={5} color="secondary" />
