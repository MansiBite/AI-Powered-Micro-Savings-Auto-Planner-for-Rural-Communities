import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  TextField,
  Typography,
  Grid,
  Paper,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Divider,
  FormControlLabel,
  Switch,
  InputAdornment,
  IconButton,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  CardHeader,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Chip,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  AttachMoney as MoneyIcon,
  ShowChart as ChartIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Savings as SavingsIcon,
  CurrencyBitcoin as CryptoIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useGetInvestmentQuery, useCreateInvestmentMutation, useUpdateInvestmentMutation } from '../../services/api';
import { Investment, InvestmentType } from '../../types';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

// Validation schema
const validationSchema = Yup.object({
  name: Yup.string().required('Investment name is required'),
  code: Yup.string().required('Code/Symbol is required'),
  investment_type: Yup.string().required('Investment type is required'),
  amount_invested: Yup.number()
    .typeError('Amount must be a number')
    .required('Amount invested is required')
    .min(0, 'Amount must be positive'),
  current_value: Yup.number()
    .typeError('Current value must be a number')
    .required('Current value is required')
    .min(0, 'Value must be positive'),
  units: Yup.number()
    .typeError('Units must be a number')
    .required('Units are required')
    .min(0.0001, 'Units must be greater than 0'),
  purchase_date: Yup.date().required('Purchase date is required'),
  notes: Yup.string(),
  is_active: Yup.boolean(),
});

// Investment type options
const investmentTypeOptions = [
  { value: InvestmentType.STOCK, label: 'Stock', icon: <TrendingUpIcon /> },
  { value: InvestmentType.MUTUAL_FUND, label: 'Mutual Fund', icon: <ChartIcon /> },
  { value: InvestmentType.FIXED_DEPOSIT, label: 'Fixed Deposit', icon: <AccountBalanceIcon /> },
  { value: InvestmentType.PPF, label: 'Public Provident Fund (PPF)', icon: <SavingsIcon /> },
  { value: InvestmentType.NPS, label: 'National Pension System (NPS)', icon: <AccountBalanceIcon /> },
  { value: InvestmentType.CRYPTO, label: 'Cryptocurrency', icon: <CryptoIcon /> },
  { value: InvestmentType.OTHER, label: 'Other', icon: <MoneyIcon /> },
];

interface InvestmentFormProps {
  isEdit?: boolean;
  onSuccess?: () => void;
}

const InvestmentForm: React.FC<InvestmentFormProps> = ({ isEdit = false, onSuccess }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  // State for active step in the stepper
  const [activeStep, setActiveStep] = useState(0);
  
  // State for search term in investment lookup
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  
  // API hooks
  const { data: investment, isLoading: isLoadingInvestment } = useGetInvestmentQuery(id!, { skip: !isEdit || !id });
  const [createInvestment, { isLoading: isCreating }] = useCreateInvestmentMutation();
  const [updateInvestment, { isLoading: isUpdating }] = useUpdateInvestmentMutation();
  
  const isLoading = isCreating || isUpdating || (isEdit && isLoadingInvestment);
  
  // Formik form
  const formik = useFormik({
    initialValues: {
      name: '',
      code: '',
      investment_type: '',
      amount_invested: '',
      current_value: '',
      units: '',
      purchase_date: new Date().toISOString().split('T')[0],
      notes: '',
      is_active: true,
    } as Record<string, any>,
    validationSchema,
    onSubmit: async (values) => {
      try {
        const investmentData = {
          ...values,
          amount_invested: parseFloat(values.amount_invested),
          current_value: parseFloat(values.current_value),
          units: parseFloat(values.units),
          purchase_date: new Date(values.purchase_date).toISOString(),
        };
        
        if (isEdit && id) {
          await updateInvestment({ id, ...investmentData }).unwrap();
        } else {
          await createInvestment(investmentData).unwrap();
        }
        
        if (onSuccess) {
          onSuccess();
        } else {
          navigate('/investments');
        }
      } catch (error) {
        console.error('Error saving investment:', error);
        // Error handling would be done here (e.g., showing a snackbar)
      }
    },
  });
  
  // Set form values when editing
  useEffect(() => {
    if (isEdit && investment) {
      formik.setValues({
        name: investment.name,
        code: investment.code,
        investment_type: investment.investment_type,
        amount_invested: investment.amount_invested.toString(),
        current_value: investment.current_value.toString(),
        units: investment.units.toString(),
        purchase_date: new Date(investment.purchase_date).toISOString().split('T')[0],
        notes: investment.notes || '',
        is_active: investment.is_active,
      });
    }
  }, [isEdit, investment]);
  
  // Handle investment type selection
  const handleInvestmentTypeSelect = (type: InvestmentType) => {
    formik.setFieldValue('investment_type', type);
    setActiveStep(1);
  };
  
  // Handle search for investment
  const handleSearch = () => {
    // In a real app, this would call an API to search for investments
    console.log('Searching for:', searchTerm);
    setShowSearchResults(true);
  };
  
  // Handle selection of a searched investment
  const handleSelectSearchedInvestment = (investment: any) => {
    formik.setValues({
      ...formik.values,
      name: investment.name,
      code: investment.code,
      investment_type: investment.type,
      current_value: investment.price?.toString() || formik.values.current_value,
    });
    setShowSearchResults(false);
    setActiveStep(2);
  };
  
  // Calculate return on investment
  const calculateReturn = () => {
    const amountInvested = parseFloat(formik.values.amount_invested) || 0;
    const currentValue = parseFloat(formik.values.current_value) || 0;
    
    if (amountInvested === 0) return 0;
    
    return ((currentValue - amountInvested) / amountInvested) * 100;
  };
  
  // Calculate average buy price
  const calculateAverageBuyPrice = () => {
    const amountInvested = parseFloat(formik.values.amount_invested) || 0;
    const units = parseFloat(formik.values.units) || 0;
    
    if (units === 0) return 0;
    
    return amountInvested / units;
  };
  
  // Get investment type icon
  const getInvestmentTypeIcon = (type: InvestmentType) => {
    const option = investmentTypeOptions.find(opt => opt.value === type);
    return option ? option.icon : <MoneyIcon />;
  };
  
  // Steps for the stepper
  const steps = [
    {
      label: 'Investment Type',
      description: 'Select the type of investment',
    },
    {
      label: 'Search Investment',
      description: 'Search for an existing investment',
    },
    {
      label: 'Investment Details',
      description: 'Enter the investment details',
    },
  ];
  
  // Mock search results (in a real app, this would come from an API)
  const mockSearchResults = [
    { id: '1', name: 'S&P 500 Index Fund', code: 'SPY', type: InvestmentType.MUTUAL_FUND, price: 450.23 },
    { id: '2', name: 'Nasdaq 100 ETF', code: 'QQQ', type: InvestmentType.STOCK, price: 375.67 },
    { id: '3', name: 'Bitcoin', code: 'BTC-USD', type: InvestmentType.CRYPTO, price: 42356.78 },
  ];
  
  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1">
          {isEdit ? 'Edit Investment' : 'Add New Investment'}
        </Typography>
      </Box>
      
      <Card>
        <CardHeader 
          title={
            <Stepper activeStep={activeStep} orientation="horizontal" sx={{ mb: 3 }}>
              {steps.map((step, index) => (
                <Step key={step.label} onClick={() => setActiveStep(index)} sx={{ cursor: 'pointer' }}>
                  <StepLabel>{step.label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          }
        />
        <CardContent>
          <form onSubmit={formik.handleSubmit}>
            {/* Step 1: Investment Type */}
            {activeStep === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Select Investment Type
                </Typography>
                <Typography color="text.secondary" paragraph>
                  Choose the type of investment you'd like to add to your portfolio.
                </Typography>
                
                <Grid container spacing={2} mt={2}>
                  {investmentTypeOptions.map((option) => (
                    <Grid item xs={12} sm={6} md={4} key={option.value}>
                      <Paper
                        elevation={formik.values.investment_type === option.value ? 3 : 1}
                        onClick={() => handleInvestmentTypeSelect(option.value)}
                        sx={{
                          p: 3,
                          height: '100%',
                          border: `1px solid ${formik.values.investment_type === option.value 
                            ? theme.palette.primary.main 
                            : theme.palette.divider}`,
                          borderRadius: 1,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          '&:hover': {
                            borderColor: theme.palette.primary.main,
                            boxShadow: 3,
                          },
                        }}
                      >
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.contrastText', mr: 2 }}>
                            {option.icon}
                          </Avatar>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {option.label}
                          </Typography>
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
                
                <Box display="flex" justifyContent="flex-end" mt={4}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => setActiveStep(1)}
                    disabled={!formik.values.investment_type}
                  >
                    Next: Search Investment
                  </Button>
                </Box>
              </Box>
            )}
            
            {/* Step 2: Search Investment */}
            {activeStep === 1 && (
              <Box>
                <Box display="flex" alignItems="center" mb={3}>
                  <IconButton onClick={() => setActiveStep(0)} sx={{ mr: 1 }}>
                    <ArrowBackIcon />
                  </IconButton>
                  <Typography variant="h6">
                    Search for {formik.values.investment_type ? investmentTypeOptions.find(t => t.value === formik.values.investment_type)?.label.toLowerCase() : 'investment'}
                  </Typography>
                </Box>
                
                <Typography color="text.secondary" paragraph>
                  Search for an existing investment by name or ticker symbol. If you can't find it, you can add it manually.
                </Typography>
                
                <Box display="flex" gap={2} mb={3}>
                  <TextField
                    fullWidth
                    variant="outlined"
                    placeholder={`Search ${formik.values.investment_type ? investmentTypeOptions.find(t => t.value === formik.values.investment_type)?.label.toLowerCase() : 'investment'}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: searchTerm && (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearchTerm('')}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={handleSearch}
                    disabled={!searchTerm.trim()}
                  >
                    Search
                  </Button>
                </Box>
                
                {showSearchResults ? (
                  <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="subtitle2">Search Results</Typography>
                      <Button 
                        size="small" 
                        startIcon={<AddIcon />}
                        onClick={() => setActiveStep(2)}
                      >
                        Add Manually
                      </Button>
                    </Box>
                    
                    {mockSearchResults.length > 0 ? (
                      <Paper variant="outlined" sx={{ mb: 3 }}>
                        {mockSearchResults.map((item) => (
                          <Box 
                            key={item.id}
                            onClick={() => handleSelectSearchedInvestment(item)}
                            sx={{
                              p: 2,
                              display: 'flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              '&:hover': {
                                bgcolor: 'action.hover',
                              },
                              '&:not(:last-child)': {
                                borderBottom: `1px solid ${theme.palette.divider}`,
                              },
                            }}
                          >
                            <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.contrastText', mr: 2 }}>
                              {getInvestmentTypeIcon(item.type as InvestmentType)}
                            </Avatar>
                            <Box flexGrow={1}>
                              <Typography variant="subtitle2">{item.name}</Typography>
                              <Box display="flex" alignItems="center">
                                <Chip 
                                  label={item.code}
                                  size="small"
                                  variant="outlined"
                                  sx={{ height: 20, fontSize: '0.7rem', mr: 1 }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {investmentTypeOptions.find(t => t.value === item.type)?.label}
                                </Typography>
                              </Box>
                            </Box>
                            <Typography variant="subtitle2" fontWeight="medium">
                              {formatCurrency(item.price)}
                            </Typography>
                          </Box>
                        ))}
                      </Paper>
                    ) : (
                      <Box textAlign="center" py={4}>
                        <Typography color="text.secondary" mb={2}>
                          No results found for "{searchTerm}"
                        </Typography>
                        <Button 
                          variant="outlined" 
                          startIcon={<AddIcon />}
                          onClick={() => setActiveStep(2)}
                        >
                          Add Manually
                        </Button>
                      </Box>
                    )}
                    
                    <Box display="flex" justifyContent="space-between" mt={4}>
                      <Button onClick={() => setActiveStep(0)}>
                        Back
                      </Button>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => setActiveStep(2)}
                      >
                        Next: Enter Details
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box textAlign="center" py={4}>
                    <SearchIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Search for an investment
                    </Typography>
                    <Typography color="text.secondary" paragraph>
                      Enter the name or ticker symbol of the investment you'd like to add to your portfolio.
                    </Typography>
                    <Button 
                      variant="outlined" 
                      startIcon={<AddIcon />}
                      onClick={() => setActiveStep(2)}
                      sx={{ mt: 2 }}
                    >
                      Or add manually
                    </Button>
                  </Box>
                )}
              </Box>
            )}
            
            {/* Step 3: Investment Details */}
            {activeStep === 2 && (
              <Box>
                <Box display="flex" alignItems="center" mb={3}>
                  <IconButton onClick={() => setActiveStep(1)} sx={{ mr: 1 }}>
                    <ArrowBackIcon />
                  </IconButton>
                  <Typography variant="h6">
                    {formik.values.name || 'Enter Investment Details'}
                  </Typography>
                </Box>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      id="name"
                      name="name"
                      label="Investment Name"
                      value={formik.values.name}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.name && Boolean(formik.errors.name)}
                      helperText={formik.touched.name && formik.errors.name}
                      margin="normal"
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      id="code"
                      name="code"
                      label="Ticker Symbol/Code"
                      value={formik.values.code}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.code && Boolean(formik.errors.code)}
                      helperText={formik.touched.code && formik.errors.code}
                      margin="normal"
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <FormControl 
                      fullWidth 
                      margin="normal"
                      error={formik.touched.investment_type && Boolean(formik.errors.investment_type)}
                    >
                      <InputLabel id="investment-type-label">Investment Type *</InputLabel>
                      <Select
                        labelId="investment-type-label"
                        id="investment_type"
                        name="investment_type"
                        value={formik.values.investment_type}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        label="Investment Type *"
                      >
                        {investmentTypeOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            <Box display="flex" alignItems="center">
                              <Box sx={{ mr: 1, display: 'flex' }}>
                                {option.icon}
                              </Box>
                              {option.label}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                      {formik.touched.investment_type && formik.errors.investment_type && (
                        <FormHelperText>{formik.errors.investment_type as string}</FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      id="purchase_date"
                      name="purchase_date"
                      label="Purchase Date"
                      type="date"
                      value={formik.values.purchase_date}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.purchase_date && Boolean(formik.errors.purchase_date)}
                      helperText={formik.touched.purchase_date && formik.errors.purchase_date}
                      margin="normal"
                      InputLabelProps={{
                        shrink: true,
                      }}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      id="amount_invested"
                      name="amount_invested"
                      label="Amount Invested"
                      type="number"
                      value={formik.values.amount_invested}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.amount_invested && Boolean(formik.errors.amount_invested)}
                      helperText={formik.touched.amount_invested && formik.errors.amount_invested}
                      margin="normal"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MoneyIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      id="current_value"
                      name="current_value"
                      label="Current Value"
                      type="number"
                      value={formik.values.current_value}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.current_value && Boolean(formik.errors.current_value)}
                      helperText={formik.touched.current_value && formik.errors.current_value}
                      margin="normal"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MoneyIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      id="units"
                      name="units"
                      label="Number of Units/Shares"
                      type="number"
                      value={formik.values.units}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.units && Boolean(formik.errors.units)}
                      helperText={formik.touched.units && formik.errors.units}
                      margin="normal"
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="notes"
                      name="notes"
                      label="Notes"
                      value={formik.values.notes}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      margin="normal"
                      multiline
                      rows={3}
                      placeholder="Add any additional notes about this investment..."
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formik.values.is_active}
                          onChange={(e) => formik.setFieldValue('is_active', e.target.checked)}
                          name="is_active"
                          color="primary"
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2">Active Investment</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formik.values.is_active 
                              ? 'This investment is currently active in your portfolio.' 
                              : 'This investment is currently inactive and will not be included in your portfolio.'}
                          </Typography>
                        </Box>
                      }
                      labelPlacement="end"
                      sx={{ alignItems: 'flex-start', ml: 0, mt: 1 }}
                    />
                  </Grid>
                  
                  {/* Investment Summary */}
                  <Grid item xs={12}>
                    <Card variant="outlined" sx={{ mt: 2 }}>
                      <CardHeader 
                        title="Investment Summary" 
                        titleTypographyProps={{ variant: 'subtitle2', color: 'text.secondary' }}
                        sx={{ pb: 0 }}
                      />
                      <CardContent>
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Avg. Buy Price
                            </Typography>
                            <Typography variant="subtitle2">
                              {formatCurrency(calculateAverageBuyPrice())}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Current Price
                            </Typography>
                            <Typography variant="subtitle2">
                              {formik.values.units ? 
                                formatCurrency(parseFloat(formik.values.current_value) / parseFloat(formik.values.units)) : 
                                'N/A'}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Return
                            </Typography>
                            <Typography 
                              variant="subtitle2" 
                              color={calculateReturn() >= 0 ? 'success.main' : 'error.main'}
                            >
                              {formatPercentage(calculateReturn())}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Total Value
                            </Typography>
                            <Typography variant="subtitle2">
                              {formatCurrency(parseFloat(formik.values.current_value || '0'))}
                            </Typography>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
                
                <Box display="flex" justifyContent="space-between" mt={4}>
                  <Button onClick={() => setActiveStep(1)}>
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={isLoading}
                    startIcon={isLoading ? <CircularProgress size={20} /> : <SaveIcon />}
                  >
                    {isLoading ? 'Saving...' : isEdit ? 'Update Investment' : 'Add Investment'}
                  </Button>
                </Box>
              </Box>
            )}
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default InvestmentForm;
