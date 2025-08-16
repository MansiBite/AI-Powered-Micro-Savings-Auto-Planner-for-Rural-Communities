import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Button, 
  Card, 
  CardContent, 
  CircularProgress, 
  Container, 
  Grid, 
  Paper, 
  Tab, 
  Tabs, 
  Typography,
  Alert,
  Divider,
  Chip,
  LinearProgress,
  useTheme,
  useMediaQuery,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  ShowChart as ShowChartIcon,
  Flag as FlagIcon,
  PlayCircleOutline as SimulateIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  ErrorOutline as ErrorIcon,
  InfoOutlined as InfoIcon
} from '@mui/icons-material';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { RiskProfileCard } from '../components/recommendations/RiskProfileCard';
import { PortfolioAllocationChart } from '../components/recommendations/PortfolioAllocationChart';
import { InvestmentGoalList } from '../components/recommendations/InvestmentGoalList';
import { InvestmentSimulator } from '../components/recommendations/InvestmentSimulator';
import { AppDispatch } from '../app/store';
import {
  fetchRiskProfile,
  fetchRecommendations,
  fetchInvestmentGoals,
  selectRiskProfile,
  selectRecommendations,
  selectInvestmentGoals,
  selectSimulation,
  selectActiveTab,
  setActiveTab,
  simulateInvestment as simulateInvestmentAction,
  clearSimulation,
} from '../features/recommendations/recommendationsSlice';

const RecommendationsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Select data from Redux store
  const riskProfile = useSelector(selectRiskProfile);
  const recommendations = useSelector(selectRecommendations);
  const goals = useSelector(selectInvestmentGoals);
  const simulation = useSelector(selectSimulation);
  const activeTab = useSelector(selectActiveTab);
  
  // Local state
  const [simulatorInitialValues, setSimulatorInitialValues] = useState({
    initialAmount: 10000,
    monthlyContribution: 1000,
    years: 10,
    expectedReturn: 8,
  });

  // Fetch data on component mount
  useEffect(() => {
    dispatch(fetchRiskProfile());
    dispatch(fetchRecommendations({}));
    dispatch(fetchInvestmentGoals());
  }, [dispatch]);

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: typeof activeTab) => {
    dispatch(setActiveTab(newValue));
    
    // Clear simulation data when leaving the simulator tab
    if (newValue !== 'simulator' && simulation.data) {
      dispatch(clearSimulation());
    }
  };

  // Handle simulation submission
  const handleSimulate = (values: typeof simulatorInitialValues) => {
    setSimulatorInitialValues(values);
    dispatch(simulateInvestmentAction(values));
  };

  // Handle refresh data
  const handleRefresh = () => {
    if (activeTab === 'overview') {
      dispatch(fetchRiskProfile());
      dispatch(fetchRecommendations({}));
    } else if (activeTab === 'goals') {
      dispatch(fetchInvestmentGoals());
    } else if (activeTab === 'portfolio') {
      dispatch(fetchRecommendations({}));
    }
  };

  // Render loading state
  const renderLoading = () => (
    <Box display="flex" justifyContent="center" my={4}>
      <CircularProgress />
    </Box>
  );

  // Render error state
  const renderError = (error: string) => (
    <Alert severity="error" sx={{ mb: 3 }}>
      {error}
    </Alert>
  );

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <Grid container spacing={3}>
            {/* Risk Profile */}
            <Grid item xs={12} md={4}>
              <RiskProfileCard 
                riskProfile={riskProfile.data} 
                loading={riskProfile.loading} 
                error={riskProfile.error} 
                onRefresh={() => dispatch(fetchRiskProfile())}
              />
            </Grid>
            
            {/* Recommended Portfolio */}
            <Grid item xs={12} md={8}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="h2">
                      Recommended Portfolio
                    </Typography>
                    <Tooltip title="Refresh">
                      <IconButton 
                        size="small" 
                        onClick={() => dispatch(fetchRecommendations({}))}
                        disabled={recommendations.loading}
                      >
                        <RefreshIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  
                  {recommendations.loading && !recommendations.data.length ? (
                    renderLoading()
                  ) : recommendations.error ? (
                    renderError(recommendations.error)
                  ) : (
                    <PortfolioAllocationChart recommendations={recommendations.data} />
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            {/* Recent Goals */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="h2">
                      Your Investment Goals
                    </Typography>
                    <Button 
                      variant="outlined" 
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => navigate('/goals/new')}
                    >
                      Add Goal
                    </Button>
                  </Box>
                  
                  {goals.loading && !goals.data.length ? (
                    renderLoading()
                  ) : goals.error ? (
                    renderError(goals.error)
                  ) : goals.data.length > 0 ? (
                    <InvestmentGoalList 
                      goals={goals.data.slice(0, 3)} 
                      onViewAll={() => dispatch(setActiveTab('goals'))}
                      showViewAll={goals.data.length > 3}
                    />
                  ) : (
                    <Box textAlign="center" py={4}>
                      <FlagIcon color="action" fontSize="large" />
                      <Typography variant="body1" color="textSecondary" mt={1}>
                        You don't have any investment goals yet.
                      </Typography>
                      <Button 
                        variant="contained" 
                        color="primary" 
                        size="small" 
                        sx={{ mt: 2 }}
                        onClick={() => navigate('/goals/new')}
                      >
                        Create Your First Goal
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );
        
      case 'goals':
        return (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" component="h2">
                  Your Investment Goals
                </Typography>
                <Button 
                  variant="contained" 
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/goals/new')}
                >
                  Add Goal
                </Button>
              </Box>
              
              {goals.loading && !goals.data.length ? (
                renderLoading()
              ) : goals.error ? (
                renderError(goals.error)
              ) : goals.data.length > 0 ? (
                <InvestmentGoalList 
                  goals={goals.data} 
                  showViewAll={false}
                />
              ) : (
                <Box textAlign="center" py={6}>
                  <FlagIcon color="action" fontSize="large" />
                  <Typography variant="h6" color="textSecondary" mt={2}>
                    No investment goals found
                  </Typography>
                  <Typography variant="body1" color="textSecondary" mt={1} mb={3}>
                    Start by creating your first investment goal to get personalized recommendations.
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/goals/new')}
                  >
                    Create Your First Goal
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        );
        
      case 'portfolio':
        return (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" component="h2">
                  Portfolio Recommendations
                </Typography>
                <Tooltip title="Refresh">
                  <IconButton 
                    onClick={() => dispatch(fetchRecommendations({}))}
                    disabled={recommendations.loading}
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
              
              {recommendations.loading && !recommendations.data.length ? (
                renderLoading()
              ) : recommendations.error ? (
                renderError(recommendations.error)
              ) : (
                <Grid container spacing={3}>
                  <Grid item xs={12} md={8}>
                    <PortfolioAllocationChart recommendations={recommendations.data} />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                      <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                        Recommended Allocation
                      </Typography>
                      {recommendations.data.map((item) => (
                        <Box key={item.id} mb={2}>
                          <Box display="flex" justifyContent="space-between" mb={0.5}>
                            <Typography variant="body2">
                              {item.name}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {formatPercentage(item.allocation / 100)}
                            </Typography>
                          </Box>
                          <LinearProgress 
                            variant="determinate" 
                            value={item.allocation} 
                            color={item.riskLevel === 'high' ? 'error' : item.riskLevel === 'medium' ? 'warning' : 'success'}
                            sx={{ height: 8, borderRadius: 2 }}
                          />
                        </Box>
                      ))}
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Box mt={2}>
                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                          Risk Level
                        </Typography>
                        <Box display="flex" alignItems="center" mb={2}>
                          <Box flexGrow={1}>
                            <Typography variant="h6" color="primary">
                              {riskProfile.data?.riskProfile ? 
                                riskProfile.data.riskProfile.charAt(0).toUpperCase() + riskProfile.data.riskProfile.slice(1) : 
                                'Moderate'}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              Based on your risk assessment
                            </Typography>
                          </Box>
                          <Chip 
                            label={`Score: ${riskProfile.data?.riskScore || 0}/100`} 
                            color={riskProfile.data?.riskScore ? 
                              (riskProfile.data.riskScore > 70 ? 'error' : 
                               riskProfile.data.riskScore > 40 ? 'warning' : 'success') : 
                              'default'}
                            size="small"
                          />
                        </Box>
                        
                        <Button 
                          variant="outlined" 
                          size="small" 
                          fullWidth
                          startIcon={<AssessmentIcon />}
                          onClick={() => dispatch(setActiveTab('overview'))}
                        >
                          View Risk Profile
                        </Button>
                      </Box>
                    </Paper>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                        Recommended Actions
                      </Typography>
                      <Typography variant="body2" paragraph>
                        Based on your risk profile and current portfolio, here are some recommended actions:
                      </Typography>
                      
                      {riskProfile.data?.recommendations?.length ? (
                        <ul style={{ paddingLeft: 20, margin: 0 }}>
                          {riskProfile.data.recommendations.slice(0, 3).map((rec, index) => (
                            <li key={index} style={{ marginBottom: 8 }}>
                              <Typography variant="body2">
                                {rec}
                              </Typography>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <Typography variant="body2" color="textSecondary" fontStyle="italic">
                          No specific recommendations available at this time.
                        </Typography>
                      )}
                      
                      <Box mt={2}>
                        <Button 
                          variant="contained" 
                          color="primary" 
                          size="small"
                          startIcon={<ShowChartIcon />}
                          onClick={() => dispatch(setActiveTab('simulator'))}
                        >
                          Simulate Investment
                        </Button>
                      </Box>
                    </Paper>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        );
        
      case 'simulator':
        return (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" component="h2">
                  Investment Simulator
                </Typography>
                <Box>
                  <Tooltip title="Reset">
                    <IconButton 
                      size="small" 
                      onClick={() => dispatch(clearSimulation())}
                      disabled={!simulation.data}
                    >
                      <RefreshIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              
              <InvestmentSimulator 
                initialValues={simulatorInitialValues}
                onSubmit={handleSimulate}
                simulation={simulation}
                riskProfile={riskProfile.data?.riskProfile || 'moderate'}
              />
            </CardContent>
          </Card>
        );
        
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box mb={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" component="h1" fontWeight="bold">
            Investment Recommendations
          </Typography>
          <Tooltip title="Refresh all data">
            <IconButton 
              onClick={handleRefresh}
              disabled={riskProfile.loading || recommendations.loading || goals.loading}
              size="large"
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
        
        <Paper sx={{ mb: 3, borderRadius: 2, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant={isMobile ? 'scrollable' : 'standard'}
            scrollButtons={isMobile ? 'auto' : false}
            allowScrollButtonsMobile
            sx={{
              '& .MuiTabs-indicator': {
                height: 3,
              },
            }}
          >
            <Tab 
              value="overview" 
              label="Overview" 
              icon={<AssessmentIcon fontSize="small" />} 
              iconPosition="start"
              sx={{ minHeight: 64 }}
            />
            <Tab 
              value="goals" 
              label="Goals" 
              icon={<FlagIcon fontSize="small" />} 
              iconPosition="start"
              sx={{ minHeight: 64 }}
            />
            <Tab 
              value="portfolio" 
              label="Portfolio" 
              icon={<ShowChartIcon fontSize="small" />} 
              iconPosition="start"
              sx={{ minHeight: 64 }}
            />
            <Tab 
              value="simulator" 
              label="Simulator" 
              icon={<SimulateIcon fontSize="small" />} 
              iconPosition="start"
              sx={{ minHeight: 64 }}
            />
          </Tabs>
        </Paper>
        
        {renderTabContent()}
      </Box>
    </Container>
  );
};

export default RecommendationsPage;
