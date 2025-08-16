import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Button,
  useMediaQuery,
  Avatar,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  TrendingUp as TrendingUpIcon,
  AccountBalanceWallet as WalletIcon,
  Savings as SavingsIcon,
  ShowChart as ChartIcon,
  Notifications as NotificationsIcon,
  MoreVert as MoreVertIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { useAuth } from '../contexts/AuthContext';
import { useGetInvestmentsQuery, useGetGoalsQuery, useGetRecommendationsQuery } from '../services/api';
import { Investment, Goal } from '../types';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend
);

// Mock data for the charts
const portfolioValueData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      label: 'Portfolio Value',
      data: [5000, 5200, 5400, 5600, 5800, 6000, 6200, 6400, 6500, 6700, 6900, 7000],
      borderColor: '#1976d2',
      backgroundColor: 'rgba(25, 118, 210, 0.1)',
      tension: 0.4,
      fill: true,
    },
  ],
};

const assetAllocationData = {
  labels: ['Stocks', 'Bonds', 'Mutual Funds', 'Fixed Deposits', 'Crypto'],
  datasets: [
    {
      data: [35, 25, 20, 15, 5],
      backgroundColor: [
        '#1976d2',
        '#2e7d32',
        '#ed6c02',
        '#9c27b0',
        '#d32f2f',
      ],
      borderWidth: 1,
    },
  ],
};

const DashboardPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Fetch data from the API
  const { data: investmentsData, isLoading: isLoadingInvestments } = useGetInvestmentsQuery();
  const { data: goalsData, isLoading: isLoadingGoals } = useGetGoalsQuery();
  const { data: recommendationsData, isLoading: isLoadingRecommendations } = useGetRecommendationsQuery();
  
  // State for the active tab in the portfolio card
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'allocation'>('overview');
  
  // Calculate total portfolio value
  const totalPortfolioValue = investmentsData?.reduce((sum: number, inv: Investment) => sum + inv.current_value, 0) || 0;
  
  // Calculate portfolio change (mock data)
  const portfolioChange = 12.5; // In percentage
  const isPositiveChange = portfolioChange >= 0;
  
  // Get top 3 investments by value
  const topInvestments = [...(investmentsData || [])]
    .sort((a: Investment, b: Investment) => b.current_value - a.current_value)
    .slice(0, 3);
  
  // Get active goals
  const activeGoals = goalsData?.filter((goal: Goal) => !goal.is_achieved) || [];
  
  // Chart options
  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: theme.palette.background.paper,
        titleColor: theme.palette.text.primary,
        bodyColor: theme.palette.text.secondary,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        padding: 12,
        boxShadow: theme.shadows[3],
        callbacks: {
          label: (context: any) => `$${context.raw.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: theme.palette.text.secondary,
        },
      },
      y: {
        grid: {
          color: theme.palette.divider,
        },
        ticks: {
          color: theme.palette.text.secondary,
          callback: (value: any) => `$${value.toLocaleString()}`,
        },
      },
    },
    maintainAspectRatio: false,
  };
  
  const doughnutOptions = {
    responsive: true,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          padding: 20,
          color: theme.palette.text.primary,
        },
      },
      tooltip: {
        backgroundColor: theme.palette.background.paper,
        titleColor: theme.palette.text.primary,
        bodyColor: theme.palette.text.secondary,
        borderColor: theme.palette.divider,
        borderWidth: 1,
        padding: 12,
        boxShadow: theme.shadows[3],
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${percentage}% ($${value.toLocaleString()})`;
          },
        },
      },
    },
    maintainAspectRatio: false,
  };
  
  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  // Format percentage
  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };
  
  return (
    <Box>
      {/* Welcome Section */}
      <Box mb={4}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Welcome back, {user?.full_name?.split(' ')[0] || 'User'}! 👋
          </Typography>
          <Box display="flex" gap={2}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => navigate('/investments/new')}
            >
              Add Investment
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/goals/new')}
            >
              New Goal
            </Button>
          </Box>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your portfolio today
        </Typography>
      </Box>
      
      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Typography color="text.secondary" variant="body2">Portfolio Value</Typography>
                <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                  <WalletIcon />
                </Avatar>
              </Box>
              <Typography variant="h5" fontWeight="bold" mb={1}>
                {formatCurrency(totalPortfolioValue)}
              </Typography>
              <Box display="flex" alignItems="center">
                {isPositiveChange ? (
                  <ArrowUpwardIcon color="success" fontSize="small" />
                ) : (
                  <ArrowDownwardIcon color="error" fontSize="small" />
                )}
                <Typography
                  variant="body2"
                  color={isPositiveChange ? 'success.main' : 'error.main'}
                  ml={0.5}
                >
                  {formatPercentage(portfolioChange)} this month
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Typography color="text.secondary" variant="body2">Total Returns</Typography>
                <Avatar sx={{ bgcolor: 'success.light', width: 40, height: 40, color: 'success.contrastText' }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
              <Typography variant="h5" fontWeight="bold" mb={1}>
                {formatCurrency(12500)}
              </Typography>
              <Box display="flex" alignItems="center">
                <ArrowUpwardIcon color="success" fontSize="small" />
                <Typography variant="body2" color="success.main" ml={0.5}>
                  +8.2% all time
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Typography color="text.secondary" variant="body2">Monthly Savings</Typography>
                <Avatar sx={{ bgcolor: 'info.light', width: 40, height: 40, color: 'info.contrastText' }}>
                  <SavingsIcon />
                </Avatar>
              </Box>
              <Typography variant="h5" fontWeight="bold" mb={1}>
                {formatCurrency(1500)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                On track with your goals
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Typography color="text.secondary" variant="body2">Risk Profile</Typography>
                <Avatar sx={{ bgcolor: 'warning.light', width: 40, height: 40, color: 'warning.contrastText' }}>
                  <ChartIcon />
                </Avatar>
              </Box>
              <Typography variant="h5" fontWeight="bold" mb={1}>
                Balanced
              </Typography>
              <Box display="flex" alignItems="center">
                <Box width="100%" mr={1}>
                  <LinearProgress 
                    variant="determinate" 
                    value={65} 
                    color="warning" 
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  65/100
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} lg={8}>
          {/* Portfolio Performance Card */}
          <Card sx={{ mb: 3, height: '100%' }}>
            <CardHeader
              title="Portfolio Performance"
              action={
                <Box display="flex" gap={1}>
                  <Chip 
                    label="1M" 
                    variant={activeTab === 'overview' ? 'filled' : 'outlined'}
                    onClick={() => setActiveTab('overview')}
                    color="primary"
                    size="small"
                  />
                  <Chip 
                    label="6M" 
                    variant={activeTab === 'performance' ? 'filled' : 'outlined'}
                    onClick={() => setActiveTab('performance')}
                    color="primary"
                    size="small"
                  />
                  <Chip 
                    label="1Y" 
                    variant={activeTab === 'allocation' ? 'filled' : 'outlined'}
                    onClick={() => setActiveTab('allocation')}
                    color="primary"
                    size="small"
                  />
                </Box>
              }
              sx={{ '& .MuiCardHeader-action': { m: 0 } }}
            />
            <Divider />
            <CardContent>
              <Box sx={{ height: 350, width: '100%' }}>
                <Line data={portfolioValueData} options={lineChartOptions} />
              </Box>
            </CardContent>
          </Card>
          
          {/* Recent Transactions Card */}
          <Card>
            <CardHeader
              title="Recent Transactions"
              action={
                <Button color="primary" onClick={() => navigate('/transactions')}>
                  View All
                </Button>
              }
            />
            <Divider />
            <CardContent>
              {[1, 2, 3].map((item) => (
                <Box key={item} mb={2}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ bgcolor: 'primary.light', mr: 2, width: 40, height: 40 }}>
                        {item % 2 === 0 ? <ArrowDownwardIcon /> : <ArrowUpwardIcon />}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">
                          {item % 2 === 0 ? 'Buy Order' : 'Dividend Received'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {new Date().toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                    <Box textAlign="right">
                      <Typography variant="subtitle2" color={item % 2 === 0 ? 'success.main' : 'text.primary'}>
                        {item % 2 === 0 ? `+$${(500 * item).toLocaleString()}` : `-$${(200 * item).toLocaleString()}`}
                      </Typography>
                      <Chip 
                        label={item % 2 === 0 ? 'Completed' : 'Pending'} 
                        size="small" 
                        color={item % 2 === 0 ? 'success' : 'warning'}
                        variant="outlined"
                      />
                    </Box>
                  </Box>
                  {item < 3 && <Divider sx={{ my: 1 }} />}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        
        {/* Right Column */}
        <Grid item xs={12} lg={4}>
          {/* Asset Allocation Card */}
          <Card sx={{ mb: 3 }}>
            <CardHeader
              title="Asset Allocation"
              action={
                <IconButton size="small">
                  <MoreVertIcon />
                </IconButton>
              }
            />
            <Divider />
            <CardContent>
              <Box sx={{ height: 250, width: '100%', mb: 2 }}>
                <Doughnut data={assetAllocationData} options={doughnutOptions} />
              </Box>
              <Box>
                {assetAllocationData.labels.map((label, index) => (
                  <Box key={label} display="flex" justifyContent="space-between" mb={1}>
                    <Box display="flex" alignItems="center">
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          bgcolor: assetAllocationData.datasets[0].backgroundColor[index],
                          borderRadius: '2px',
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2">{label}</Typography>
                    </Box>
                    <Typography variant="body2" fontWeight="medium">
                      {assetAllocationData.datasets[0].data[index]}%
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
          
          {/* Goals Progress Card */}
          <Card sx={{ mb: 3 }}>
            <CardHeader
              title="Your Goals"
              action={
                <Button color="primary" onClick={() => navigate('/goals')}>
                  View All
                </Button>
              }
            />
            <Divider />
            <CardContent>
              {activeGoals.length > 0 ? (
                activeGoals.slice(0, 2).map((goal: Goal) => {
                  const progress = Math.min(Math.round((goal.current_amount / goal.target_amount) * 100), 100);
                  return (
                    <Box key={goal.id} mb={2}>
                      <Box display="flex" justifyContent="space-between" mb={0.5}>
                        <Typography variant="subtitle2">{goal.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {progress}%
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={progress} 
                        color="primary"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                      <Box display="flex" justifyContent="space-between" mt={0.5}>
                        <Typography variant="caption" color="text.secondary">
                          {formatCurrency(goal.current_amount)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatCurrency(goal.target_amount)}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        Target: {new Date(goal.target_date).toLocaleDateString()}
                      </Typography>
                      {goal.id !== activeGoals[Math.min(1, activeGoals.length - 1)]?.id && (
                        <Divider sx={{ my: 2 }} />
                      )}
                    </Box>
                  );
                })
              ) : (
                <Box textAlign="center" py={3}>
                  <Typography variant="body1" color="text.secondary" mb={2}>
                    No active goals yet
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    size="small"
                    onClick={() => navigate('/goals/new')}
                  >
                    Create a Goal
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
          
          {/* Quick Actions Card */}
          <Card>
            <CardHeader title="Quick Actions" />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/investments/new')}
                  >
                    Add Money
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    startIcon={<TrendingUpIcon />}
                    onClick={() => navigate('/recommendations')}
                  >
                    Invest
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    startIcon={<ShowChartIcon />}
                    onClick={() => navigate('/portfolio')}
                  >
                    Portfolio
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    startIcon={<NotificationsIcon />}
                    onClick={() => navigate('/notifications')}
                  >
                    Alerts
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
