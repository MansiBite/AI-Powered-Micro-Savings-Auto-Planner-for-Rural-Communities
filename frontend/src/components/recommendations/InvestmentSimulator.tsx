import React, { useMemo, useCallback } from 'react';
import { 
  Box, 
  Typography, 
  Slider, 
  TextField, 
  InputAdornment, 
  Button, 
  Paper, 
  Card, 
  CardHeader, 
  CardContent, 
  CardActions, 
  Divider, 
  Tooltip, 
  IconButton, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  useTheme,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { 
  Info as InfoIcon,
  AccountBalance as AccountBalanceIcon,
  AccountBalanceWallet as AccountBalanceWalletIcon,
  TrendingUp as TrendingUpIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { formatMoney as formatCurrency, formatPercentage } from '../../utils/formatters';

type RiskProfile = 'conservative' | 'moderate' | 'aggressive';

interface FormValues {
  initialAmount: number;
  monthlyContribution: number;
  years: number;
  expectedReturn: number;
}

interface YearlyProjection {
  year: number;
  startBalance: number;
  contributions: number;
  interest: number;
  endBalance: number;
}

interface SimulationResult {
  totalContribution: number;
  totalInterest: number;
  finalAmount: number;
  yearlyProjections: YearlyProjection[];
}

interface SimulationState {
  data: SimulationResult | null;
  loading: boolean;
  error: string | null;
}

interface InvestmentSimulatorProps {
  initialValues: FormValues;
  onSubmit: (values: FormValues) => void;
  simulation: SimulationState;
  riskProfile: RiskProfile;
}
const validationSchema = Yup.object().shape({
  initialAmount: Yup.number()
    .min(0, 'Initial amount must be positive')
    .required('Initial amount is required'),
  monthlyContribution: Yup.number()
    .min(0, 'Monthly contribution must be positive')
    .required('Monthly contribution is required'),
  years: Yup.number()
    .min(1, 'Investment horizon must be at least 1 year')
    .max(50, 'Maximum investment horizon is 50 years')
    .required('Investment horizon is required'),
  expectedReturn: Yup.number()
    .min(0, 'Expected return must be positive')
    .max(30, 'Expected return seems too high')
    .required('Expected return is required'),
});

// Helper function to calculate final amount at a specific year
const calculateFinalAmountAtYear = (values: FormValues, targetYear: number): number => {
  const { initialAmount, monthlyContribution, years, expectedReturn } = values;
  
  if (targetYear < 0 || targetYear > years) return 0;
  
  const monthlyRate = expectedReturn / 100 / 12;
  const months = targetYear * 12;
  
  // Future value of initial amount
  const fvInitial = initialAmount * Math.pow(1 + monthlyRate, months);
  
  // Future value of monthly contributions
  let fvAnnuity = 0;
  if (months > 0) {
    fvAnnuity = monthlyContribution * 
      (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate * (1 + monthlyRate);
  }
  
  return fvInitial + fvAnnuity;
};

// Helper function to calculate total contribution
const calculateTotalContribution = (values: FormValues): number => {
  const { initialAmount, monthlyContribution, years } = values;
  return initialAmount + monthlyContribution * 12 * years;
};

// Get risk-based return rate
const getRiskBasedReturn = (riskProfile: RiskProfile): number => {
  switch (riskProfile) {
    case 'conservative':
      return 4; // Lower return for conservative
    case 'moderate':
      return 7; // Moderate return for balanced
    case 'aggressive':
      return 10; // Higher return for aggressive
    default:
      return 7; 
  }
};

export const InvestmentSimulator: React.FC<InvestmentSimulatorProps> = ({
  initialValues: initialProps,
  onSubmit,
  simulation,
  riskProfile,
}) => {
  const theme = useTheme();
  
  const formInitialValues = useMemo(() => ({
    ...initialProps,
    expectedReturn: initialProps.expectedReturn || getRiskBasedReturn(riskProfile),
  }), [initialProps, riskProfile]);
  
  const formik = useFormik<FormValues>({
    initialValues: formInitialValues,
    validationSchema,
    onSubmit,
    enableReinitialize: true,
  });

  const handleSliderChange = useCallback((name: keyof FormValues) => 
    (event: Event, value: number | number[]) => {
      formik.setFieldValue(name, Array.isArray(value) ? value[0] : value);
    },
    [formik]
  );

  const handleInputChange = useCallback((name: keyof FormValues) => 
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value.replace(/[^0-9.]/g, '');
      formik.setFieldValue(name, value === '' ? '' : parseFloat(value) || 0);
    },
    [formik]
  );

  const handleBlur = useCallback((name: keyof FormValues) => 
    (e: React.FocusEvent<HTMLInputElement>) => {
      formik.handleBlur(e);
      const value = formik.values[name];
      if (value !== '') {
        formik.setFieldValue(name, parseFloat(value as string).toFixed(2));
      }
    },
    [formik]
  );

  const handlePreset = useCallback((preset: 'retirement' | 'house' | 'education' | 'custom') => {
    const presets = {
      retirement: {
        initialAmount: 100000,
        monthlyContribution: 2000,
        years: 25,
        expectedReturn: 7,
      },
      house: {
        initialAmount: 50000,
        monthlyContribution: 1500,
        years: 5,
        expectedReturn: 6,
      },
      education: {
        initialAmount: 0,
        monthlyContribution: 500,
        years: 15,
        expectedReturn: 6.5,
      },
      custom: null,
    };
    
    if (preset === 'custom') {
      formik.resetForm();
    } else if (presets[preset]) {
      formik.setValues(presets[preset] as FormValues);
    }
  }, [formik]);

  const totalContribution = useMemo(
    () => calculateTotalContribution(formik.values),
    [formik.values.initialAmount, formik.values.monthlyContribution, formik.values.years]
  );

  const finalAmount = useMemo(
    () => calculateFinalAmountAtYear(formik.values, formik.values.years),
    [formik.values, formik.values.years]
  );

  const yearlyProjections = useMemo(() => {
    const projections = [];
    for (let year = 0; year <= formik.values.years; year++) {
      const startBalance = year === 0 ? 0 : calculateFinalAmountAtYear(formik.values, year - 1);
      const contributions = year === 0 ? 0 : formik.values.monthlyContribution * 12;
      const endBalance = calculateFinalAmountAtYear(formik.values, year);
      const interest = endBalance - startBalance - contributions;
      
      projections.push({
        year,
        startBalance,
        contributions,
        interest,
        endBalance,
      });
    }
    return projections;
  }, [formik.values]);

  // Calculate chart data points
  // Memoize the chart data calculation
  const chartData = useMemo(() => {
    if (finalAmount <= 0) return [];
    
    return [0, 1, 2, 3, 4].map((index) => {
      const year = Math.floor((index / 4) * formik.values.years);
      const value = calculateFinalAmountAtYear(formik.values, year);
      const height = Math.min(100, (value / finalAmount) * 100);
      
      return { year, value, height };
    });
  }, [formik.values, finalAmount]);
  
  // Chart data is now properly memoized and used in the component

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card variant="outlined">
            <CardHeader 
              title="Investment Simulator"
              titleTypographyProps={{ variant: 'h6' }}
              action={
                <Tooltip title="Reset to default values">
                  <IconButton 
                    size="small" 
                    onClick={() => handlePreset('custom')}
                    disabled={simulation.loading}
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              }
              sx={{ pb: 1 }}
            />
            <CardContent>
              <form onSubmit={formik.handleSubmit}>
                <Box mb={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Quick Presets
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1} mb={3}>
                    <Button 
                      variant="outlined" 
                      size="small"
                      onClick={() => handlePreset('retirement')}
                      disabled={simulation.loading}
                    >
                      Retirement
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small"
                      onClick={() => handlePreset('house')}
                      disabled={simulation.loading}
                    >
                      House Fund
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small"
                      onClick={() => handlePreset('education')}
                      disabled={simulation.loading}
                    >
                      Education Fund
                    </Button>
                  </Box>
                  
                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">
                        Initial Investment
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(formik.values.initialAmount, 'INR')}
                      </Typography>
                    </Box>
                    <Slider
                      name="initialAmount"
                      value={formik.values.initialAmount}
                      onChange={handleSliderChange('initialAmount')}
                      min={0}
                      max={1000000}
                      step={1000}
                      valueLabelDisplay="auto"
                      valueLabelFormat={(value: number) => formatCurrency(value, 'INR', { showSymbol: true, showDecimals: false })}
                      sx={{ mb: 2 }}
                      disabled={simulation.loading}
                    />
                    <TextField
                      fullWidth
                      id="initialAmount"
                      name="initialAmount"
                      label="Initial Investment"
                      type="text"
                      value={formik.values.initialAmount}
                      onChange={handleInputChange('initialAmount')}
                      onBlur={handleBlur('initialAmount')}
                      error={formik.touched.initialAmount && Boolean(formik.errors.initialAmount)}
                      helperText={formik.touched.initialAmount && formik.errors.initialAmount}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccountBalanceWalletIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      disabled={simulation.loading}
                    />
                  </Box>
                  
                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">
                        Monthly Contribution
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(formik.values.monthlyContribution, 'INR')}/mo
                      </Typography>
                    </Box>
                    <Slider
                      name="monthlyContribution"
                      value={formik.values.monthlyContribution}
                      onChange={handleSliderChange('monthlyContribution')}
                      min={0}
                      max={10000}
                      step={100}
                      valueLabelDisplay="auto"
                      valueLabelFormat={(value) => `${formatCurrency(value, 'INR')}/mo`}
                      sx={{ mb: 2 }}
                      disabled={simulation.loading}
                    />
                    <TextField
                      fullWidth
                      id="monthlyContribution"
                      name="monthlyContribution"
                      label="Monthly Contribution"
                      type="text"
                      value={formik.values.monthlyContribution}
                      onChange={handleInputChange('monthlyContribution')}
                      onBlur={handleBlur('monthlyContribution')}
                      error={formik.touched.monthlyContribution && Boolean(formik.errors.monthlyContribution)}
                      helperText={formik.touched.monthlyContribution && formik.errors.monthlyContribution}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccountBalanceIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      disabled={simulation.loading}
                    />
                  </Box>
                  
                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">
                        Investment Horizon
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formik.values.years} years
                      </Typography>
                    </Box>
                    <Slider
                      name="years"
                      value={formik.values.years}
                      onChange={handleSliderChange('years')}
                      min={1}
                      max={50}
                      valueLabelDisplay="auto"
                      valueLabelFormat={(value) => `${value} years`}
                      sx={{ mb: 2 }}
                      disabled={simulation.loading}
                    />
                    <FormControl fullWidth>
                      <InputLabel id="years-label">Investment Horizon</InputLabel>
                      <Select
                        labelId="years-label"
                        id="years"
                        name="years"
                        value={formik.values.years}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={formik.touched.years && Boolean(formik.errors.years)}
                        disabled={simulation.loading}
                      >
                        {[1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((year) => (
                          <MenuItem key={year} value={year}>
                            {year} {year === 1 ? 'year' : 'years'}
                          </MenuItem>
                        ))}
                      </Select>
                      {formik.touched.years && formik.errors.years && (
                        <FormHelperText error>{formik.errors.years}</FormHelperText>
                      )}
                    </FormControl>
                  </Box>
                  
                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Box display="flex" alignItems="center">
                        <Typography variant="body2">
                          Expected Annual Return
                        </Typography>
                        <Tooltip title="Based on historical returns for your risk profile">
                          <InfoIcon fontSize="small" color="action" sx={{ ml: 0.5 }} />
                        </Tooltip>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {formatPercentage(formik.values.expectedReturn / 100)}
                      </Typography>
                    </Box>
                    <Slider
                      name="expectedReturn"
                      value={formik.values.expectedReturn}
                      onChange={handleSliderChange('expectedReturn')}
                      min={0}
                      max={20}
                      step={0.1}
                      valueLabelDisplay="auto"
                      valueLabelFormat={(value) => formatPercentage(value / 100)}
                      sx={{ mb: 2 }}
                      disabled={simulation.loading}
                    />
                    <FormControl fullWidth>
                      <InputLabel id="expected-return-label">Expected Annual Return</InputLabel>
                      <Select
                        labelId="expected-return-label"
                        id="expectedReturn"
                        name="expectedReturn"
                        value={formik.values.expectedReturn}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={formik.touched.expectedReturn && Boolean(formik.errors.expectedReturn)}
                        disabled={simulation.loading}
                        startAdornment={
                          <InputAdornment position="start">
                            <TrendingUpIcon color="action" />
                          </InputAdornment>
                        }
                      >
                        <MenuItem value={3}>Conservative (~3%)</MenuItem>
                        <MenuItem value={5}>Moderately Conservative (~5%)</MenuItem>
                        <MenuItem value={7}>Moderate (~7%)</MenuItem>
                        <MenuItem value={9}>Moderately Aggressive (~9%)</MenuItem>
                        <MenuItem value={12}>Aggressive (~12%)</MenuItem>
                        <MenuItem value={15}>Very Aggressive (~15%)</MenuItem>
                      </Select>
                      {formik.touched.expectedReturn && formik.errors.expectedReturn && (
                        <FormHelperText error>{formik.errors.expectedReturn}</FormHelperText>
                      )}
                    </FormControl>
                  </Box>
                  
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={!formik.isValid || simulation.loading}
                    startIcon={simulation.loading ? <CircularProgress size={20} color="inherit" /> : <TrendingUpIcon />}
                  >
                    {simulation.loading ? 'Simulating...' : 'Run Simulation'}
                  </Button>
                  
                  {simulation.error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {simulation.error}
                    </Alert>
                  )}
                </Box>
              </form>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={7}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardHeader 
              title="Simulation Results"
              titleTypographyProps={{ variant: 'h6' }}
              sx={{ pb: 1 }}
            />
            <CardContent>
              {simulation.loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
                  <CircularProgress />
                </Box>
              ) : simulation.data ? (
                <Box>
                  <Box textAlign="center" mb={4}>
                    <Typography variant="h4" color="primary" gutterBottom>
                      {formatCurrency(calculateFinalAmount(), 'INR')}
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                      Projected Value in {formik.values.years} Years
                    </Typography>
                  </Box>
                  
                  <Grid container spacing={2} mb={4}>
                    <Grid item xs={12} sm={6} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Total Contributions
                        </Typography>
                        <Typography variant="h5">
                          {formatCurrency(calculateTotalContribution(), 'INR')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Initial: {formatCurrency(formik.values.initialAmount, 'INR')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Monthly: {formatCurrency(formik.values.monthlyContribution, 'INR')} × {formik.values.years * 12} months
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Estimated Returns
                        </Typography>
                        <Typography variant="h5" color="success.main">
                          {formatCurrency(calculateFinalAmount() - calculateTotalContribution(), 'INR')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatPercentage(formik.values.expectedReturn / 100)} annual return
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {formik.values.years}-year investment
                        </Typography>
                      </Paper>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Growth Over Time
                        </Typography>
                        <Box height={200} display="flex" alignItems="flex-end">
                          {chartData.map(({ year, height }) => (
                            <Box 
                              key={year} 
                              flex={1} 
                              display="flex" 
                              alignItems="flex-end"
                              justifyContent="space-around"
                              height="100%"
                              sx={{
                                background: `repeating-linear-gradient(
                                  0deg, 
                                  ${theme.palette.grey[200]}, 
                                  ${theme.palette.grey[200]} 1px, 
                                  transparent 1px, 
                                  transparent 20px
                                )`
                              }}
                            >
                              <Box 
                                sx={{
                                  height: `${height}%`,
                                  backgroundColor: theme.palette.primary.main,
                                }}
                              />
                            </Box>
                          ))}
                        </Box>
                      </Paper>
                    </Grid>
                  </Grid>
                  
                  <Box>
                    <Typography variant="subtitle1" gutterBottom>
                      Yearly Projections
                    </Typography>
                    <Paper variant="outlined">
                      <Box maxHeight={300} overflow="auto">
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ backgroundColor: theme.palette.grey[100] }}>
                              <th style={{ padding: '8px 16px', textAlign: 'left' }}>Year</th>
                              <th style={{ padding: '8px 16px', textAlign: 'right' }}>Start Balance</th>
                              <th style={{ padding: '8px 16px', textAlign: 'right' }}>Contributions</th>
                              <th style={{ padding: '8px 16px', textAlign: 'right' }}>Returns</th>
                              <th style={{ padding: '8px 16px', textAlign: 'right' }}>End Balance</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Array.from({ length: formik.values.years + 1 }).map((_, index) => {
                              const year = index;
                              const startBalance = year === 0 ? 0 : calculateFinalAmountAtYear(formik.values, year - 1);
                              const contributions = year === 0 ? 0 : formik.values.monthlyContribution * 12;
                              const endBalance = calculateFinalAmountAtYear(formik.values, year);
                              const returns = endBalance - startBalance - contributions;
                              
                              if (year % 5 === 0 || year === formik.values.years || year === 1) {
                                return (
                                  <tr 
                                    key={year}
                                    style={{
                                      borderTop: year % 5 === 0 ? `1px solid ${theme.palette.divider}` : 'none',
                                      backgroundColor: year % 2 === 0 ? 'transparent' : theme.palette.action.hover,
                                    }}
                                  >
                                    <td style={{ padding: '8px 16px' }}>{year}</td>
                                    <td style={{ padding: '8px 16px', textAlign: 'right' }}>
                                      {formatCurrency(startBalance, 'INR')}
                                    </td>
                                    <td style={{ padding: '8px 16px', textAlign: 'right' }}>
                                      {year > 0 ? formatCurrency(contributions, 'INR') : '-'}
                                    </td>
                                    <td 
                                      style={{ 
                                        padding: '8px 16px', 
                                        textAlign: 'right',
                                        color: returns >= 0 ? theme.palette.success.main : theme.palette.error.main,
                                      }}
                                    >
                                      {year > 0 ? formatCurrency(returns, 'INR') : '-'}
                                    </td>
                                    <td style={{ padding: '8px 16px', textAlign: 'right' }}>
                                      {formatCurrency(endBalance, 'INR')}
                                    </td>
                                  </tr>
                                );
                              }
                              return null;
                            })}
                          </tbody>
                        </table>
                      </Box>
                    </Paper>
                    
                    <Box mt={2}>
                      <Alert severity="info" icon={<InfoIcon fontSize="inherit" />}>
                        <Typography variant="body2">
                          This is a projection based on the inputs provided. Actual returns may vary and are not guaranteed. 
                          Consider consulting with a financial advisor for personalized advice.
                        </Typography>
                      </Alert>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box 
                  display="flex" 
                  flexDirection="column" 
                  alignItems="center" 
                  justifyContent="center" 
                  minHeight={300}
                  textAlign="center"
                  p={3}
                >
                  <TrendingUpIcon 
                    color="action" 
                    sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} 
                  />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Run a Simulation
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Adjust the inputs on the left to see how your investments could grow over time.
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Tip: Use the presets to quickly get started.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
