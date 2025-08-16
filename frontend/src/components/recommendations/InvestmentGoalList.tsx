import React from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Card, 
  CardContent, 
  LinearProgress, 
  Chip, 
  Divider, 
  useTheme,
  useMediaQuery,
  IconButton,
  Tooltip,
  Grid
} from '@mui/material';
import { 
  ArrowForward as ArrowForwardIcon, 
  Flag as FlagIcon, 
  CalendarToday as CalendarIcon,
  MonetizationOn as MonetizationIcon,
  TrendingUp as TrendingUpIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters';
import { InvestmentGoal } from '../../services/api/recommendationsApi';

interface InvestmentGoalListProps {
  goals: InvestmentGoal[];
  onViewAll?: () => void;
  showViewAll?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'on_track':
      return 'success';
    case 'at_risk':
      return 'warning';
    case 'behind':
      return 'error';
    case 'completed':
      return 'info';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    'on_track': 'On Track',
    'at_risk': 'At Risk',
    'behind': 'Behind',
    'completed': 'Completed'
  };
  return statusMap[status] || status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

export const InvestmentGoalList: React.FC<InvestmentGoalListProps> = ({
  goals,
  onViewAll,
  showViewAll = true,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  if (goals.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <FlagIcon color="action" fontSize="large" />
        <Typography variant="body1" color="textSecondary" mt={1}>
          No investment goals found
        </Typography>
      </Box>
    );
  }
  
  return (
    <Box>
      <Grid container spacing={2}>
        {goals.map((goal) => (
          <Grid item xs={12} key={goal.id}>
            <Card 
              variant="outlined" 
              sx={{
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  boxShadow: theme.shadows[2],
                  transform: 'translateY(-2px)',
                },
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CardContent sx={{ flex: 1, p: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                  <Box display="flex" alignItems="center">
                    <FlagIcon 
                      color="primary" 
                      fontSize="small" 
                      sx={{ 
                        mr: 1, 
                        color: theme.palette.primary.main,
                      }} 
                    />
                    <Typography 
                      variant="subtitle1" 
                      component="h3"
                      sx={{
                        fontWeight: 'medium',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: isMobile ? '180px' : '300px',
                      }}
                      title={goal.name}
                    >
                      {goal.name}
                    </Typography>
                  </Box>
                  <Chip 
                    label={getStatusLabel(goal.status)} 
                    size="small"
                    color={getStatusColor(goal.status) as any}
                    variant="outlined"
                    sx={{ 
                      ml: 1, 
                      fontWeight: 'medium',
                      fontSize: '0.65rem',
                      height: 20,
                    }}
                  />
                </Box>
                
                <Box mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      Target Amount
                    </Typography>
                    <Typography variant="caption" fontWeight="medium">
                      {formatCurrency(goal.targetAmount)}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      Current Amount
                    </Typography>
                    <Typography variant="caption" fontWeight="medium">
                      {formatCurrency(goal.currentAmount)}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="caption" color="text.secondary">
                      Monthly Contribution
                    </Typography>
                    <Typography variant="caption" fontWeight="medium">
                      {formatCurrency(goal.monthlyContribution)}/mo
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={1}>
                    <LinearProgress 
                      variant="determinate" 
                      value={goal.progress} 
                      sx={{
                        flexGrow: 1,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: theme.palette.grey[200],
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                        },
                      }}
                    />
                    <Typography 
                      variant="caption" 
                      color="text.secondary" 
                      sx={{ ml: 1, minWidth: 40, textAlign: 'right' }}
                    >
                      {Math.round(goal.progress)}%
                    </Typography>
                  </Box>
                </Box>
                
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center">
                    <Tooltip title="Target Date">
                      <Box display="flex" alignItems="center" mr={2}>
                        <CalendarIcon 
                          fontSize="small" 
                          sx={{ 
                            color: 'text.secondary',
                            fontSize: '1rem',
                            mr: 0.5,
                          }} 
                        />
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(goal.targetDate, { year: 'numeric', month: 'short' })}
                        </Typography>
                      </Box>
                    </Tooltip>
                    
                    <Tooltip title="Risk Level">
                      <Chip 
                        label={goal.riskLevel.charAt(0).toUpperCase() + goal.riskLevel.slice(1)}
                        size="small"
                        color={
                          goal.riskLevel === 'high' ? 'error' : 
                          goal.riskLevel === 'medium' ? 'warning' : 'success'
                        }
                        variant="outlined"
                        sx={{ 
                          height: 20,
                          fontSize: '0.65rem',
                          fontWeight: 'medium',
                        }}
                      />
                    </Tooltip>
                  </Box>
                  
                  <Button 
                    size="small" 
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => {}}
                    sx={{ 
                      textTransform: 'none',
                      fontSize: '0.75rem',
                      minWidth: 'auto',
                    }}
                  >
                    View
                  </Button>
                </Box>
                
                {goal.status === 'completed' && (
                  <Box 
                    sx={{
                      mt: 1.5,
                      p: 1,
                      backgroundColor: theme.palette.success.light + '22',
                      borderRadius: 1,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <CheckCircleIcon 
                      fontSize="small" 
                      sx={{ 
                        color: 'success.main',
                        mr: 1,
                      }} 
                    />
                    <Typography variant="caption" color="success.dark">
                      Goal completed! {goal.currentAmount >= goal.targetAmount ? 
                        'You have reached your target amount.' : 
                        'Your target date has been reached.'}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      
      {showViewAll && onViewAll && goals.length > 0 && (
        <Box mt={2} textAlign="center">
          <Button 
            variant="text" 
            size="small" 
            onClick={onViewAll}
            endIcon={<ArrowForwardIcon />}
            sx={{ textTransform: 'none' }}
          >
            View All Goals
          </Button>
        </Box>
      )}
    </Box>
  );
};
