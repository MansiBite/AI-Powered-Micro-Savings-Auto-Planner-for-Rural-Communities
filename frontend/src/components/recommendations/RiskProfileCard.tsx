import React from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  LinearProgress, 
  Tooltip, 
  IconButton, 
  Paper, 
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import { 
  InfoOutlined as InfoIcon,
  Refresh as RefreshIcon,
  CheckCircleOutline as CheckIcon,
  WarningAmber as WarningIcon,
  Dangerous as ErrorIcon
} from '@mui/icons-material';
import { RiskAssessment } from '../../services/api/recommendationsApi';

interface RiskProfileCardProps {
  riskProfile: RiskAssessment | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}
export const RiskProfileCard: React.FC<RiskProfileCardProps> = ({
  riskProfile,
  loading,
  error,
  onRefresh,
}) => {
  const theme = useTheme();
  
  const getRiskLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'conservative':
        return 'success.main';
      case 'moderate':
        return 'warning.main';
      case 'aggressive':
        return 'error.main';
      default:
        return 'text.secondary';
    }
  };
  
  const getRiskLevelDescription = (level: string) => {
    switch (level.toLowerCase()) {
      case 'conservative':
        return 'You prefer lower risk investments with more stable returns.';
      case 'moderate':
        return 'You are comfortable with moderate risk for balanced returns.';
      case 'aggressive':
        return 'You are comfortable with higher risk for potentially higher returns.';
      default:
        return 'Your risk profile could not be determined.';
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box 
          display="flex" 
          justifyContent="space-between" 
          alignItems="center"
          mb={2}
        >
          <Typography variant="h6" component="h2">
            Your Risk Profile
          </Typography>
          <Tooltip title="Refresh">
            <span>
              <IconButton 
                size="small" 
                onClick={onRefresh}
                disabled={loading}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
        
        {loading ? (
          <Box flex={1} display="flex" justifyContent="center" alignItems="center">
            <Typography color="textSecondary">Loading...</Typography>
          </Box>
        ) : error ? (
          <Paper 
            variant="outlined" 
            sx={{ 
              p: 2, 
              bgcolor: alpha(theme.palette.error.light, 0.1),
              borderColor: 'error.light',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <ErrorIcon color="error" sx={{ fontSize: 40, mb: 1 }} />
            <Typography color="error" variant="body2">
              Failed to load risk profile
            </Typography>
            <Typography variant="caption" color="textSecondary" mt={1}>
              {error}
            </Typography>
          </Paper>
        ) : riskProfile ? (
          <Box flex={1}>
            <Box textAlign="center" mb={3}>
              <Typography 
                variant="h4" 
                component="div" 
                color={getRiskLevelColor(riskProfile.riskProfile)}
                fontWeight="bold"
                gutterBottom
              >
                {riskProfile.riskProfile}
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                {getRiskLevelDescription(riskProfile.riskProfile)}
              </Typography>
              
              <Box mb={3}>
                <Box display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="caption" color="text.secondary">
                    Risk Score: {riskProfile.riskScore}/100
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {Math.round(riskProfile.riskScore)}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={riskProfile.riskScore} 
                  color={
                    riskProfile.riskScore > 70 ? 'error' : 
                    riskProfile.riskScore > 40 ? 'warning' : 'success'
                  }
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    backgroundColor: theme.palette.grey[200],
                  }}
                />
              </Box>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box>
              <Typography variant="subtitle2" color="text.secondary" mb={1}>
                Key Risk Factors
              </Typography>
              
              {riskProfile.riskFactors.map((factor, index) => (
                <Box key={index} mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography variant="body2">
                      {factor.factor}
                      <Tooltip 
                        title={factor.description} 
                        arrow
                        placement="top"
                      >
                        <InfoIcon 
                          fontSize="inherit" 
                          sx={{ 
                            ml: 0.5, 
                            color: 'text.secondary',
                            fontSize: '0.875rem',
                            verticalAlign: 'middle',
                          }} 
                        />
                      </Tooltip>
                    </Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {factor.score}/10
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={factor.score * 10} 
                    color={
                      factor.score > 7 ? 'error' : 
                      factor.score > 4 ? 'warning' : 'success'
                    }
                    sx={{ 
                      height: 6, 
                      borderRadius: 3,
                      backgroundColor: theme.palette.grey[200],
                    }}
                  />
                </Box>
              ))}
            </Box>
            
            {riskProfile.recommendations && riskProfile.recommendations.length > 0 && (
              <Box mt={3}>
                <Typography variant="subtitle2" color="text.secondary" mb={1}>
                  Recommendations
                </Typography>
                <Paper 
                  variant="outlined" 
                  sx={{ 
                    p: 1.5, 
                    bgcolor: alpha(theme.palette.primary.light, 0.05),
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                  }}
                >
                  {riskProfile.recommendations.slice(0, 3).map((rec, idx) => (
                    <Box key={idx} display="flex" alignItems="flex-start" mb={1}>
                      <CheckIcon 
                        color="primary" 
                        fontSize="small" 
                        sx={{ mr: 1, mt: '2px', flexShrink: 0 }} 
                      />
                      <Typography variant="body2">{rec}</Typography>
                    </Box>
                  ))}
                </Paper>
              </Box>
            )}
          </Box>
        ) : (
          <Box flex={1} display="flex" flexDirection="column" justifyContent="center" alignItems="center" textAlign="center">
            <WarningIcon color="action" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              No risk profile data available
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Complete your profile to get a personalized risk assessment
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
