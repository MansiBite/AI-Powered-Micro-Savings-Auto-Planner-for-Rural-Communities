import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  TextField,
  Button,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Divider,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  FormGroup,
  FormLabel,
  RadioGroup,
  Radio,
  Slider,
  Chip,
  Avatar,
  useMediaQuery,
} from '@mui/material';
import {
  AccountBalance as AccountBalanceIcon,
  Home as HomeIcon,
  Flight as FlightIcon,
  LocalHospital as LocalHospitalIcon,
  School as SchoolIcon,
  CardGiftcard as CardGiftcardIcon,
  LocalAtm as LocalAtmIcon,
  DirectionsCar as DirectionsCarIcon,
  Pets as PetsIcon,
  SportsEsports as SportsEsportsIcon,
  WatchLater as WatchLaterIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material';

// Types
type GoalFormProps = {
  initialValues?: GoalFormValues;
  onSubmit: (values: GoalFormValues) => void;
  isSubmitting?: boolean;
  isEdit?: boolean;
};

export type GoalFormValues = {
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  priority: 'low' | 'medium' | 'high';
  riskAppetite: 'low' | 'moderate' | 'high';
  description: string;
  category: string;
  isFlexibleTargetDate: boolean;
  reminderFrequency: 'never' | 'weekly' | 'monthly';
  autoDebit: boolean;
  autoDebitAmount: number;
  autoDebitFrequency: 'weekly' | 'monthly' | 'quarterly';
  notes: string;
};

// Validation schema
const validationSchema = Yup.object({
  name: Yup.string().required('Goal name is required'),
  targetAmount: Yup.number()
    .required('Target amount is required')
    .min(1000, 'Amount must be at least ₹1,000')
    .max(1000000000, 'Amount is too large'),
  currentAmount: Yup.number()
    .min(0, 'Amount cannot be negative')
    .max(Yup.ref('targetAmount'), 'Cannot be more than target amount'),
  targetDate: Yup.date()
    .required('Target date is required')
    .min(new Date(), 'Target date must be in the future'),
  priority: Yup.string()
    .oneOf(['low', 'medium', 'high'], 'Invalid priority')
    .required('Priority is required'),
  riskAppetite: Yup.string()
    .oneOf(['low', 'moderate', 'high'], 'Invalid risk appetite')
    .required('Risk appetite is required'),
  description: Yup.string().max(500, 'Description is too long'),
  category: Yup.string().required('Category is required'),
  autoDebitAmount: Yup.number().when('autoDebit', {
    is: true,
    then: Yup.number()
      .required('Auto-debit amount is required')
      .min(100, 'Amount must be at least ₹100')
  }),
});

// Category options with icons
const categories = [
  { value: 'house', label: 'House', icon: <HomeIcon /> },
  { value: 'vacation', label: 'Vacation', icon: <FlightIcon /> },
  { value: 'emergency', label: 'Emergency Fund', icon: <LocalHospitalIcon /> },
  { value: 'education', label: 'Education', icon: <SchoolIcon /> },
  { value: 'wedding', label: 'Wedding', icon: <CardGiftcardIcon /> },
  { value: 'retirement', label: 'Retirement', icon: <WatchLaterIcon /> },
  { value: 'car', label: 'Car', icon: <DirectionsCarIcon /> },
  { value: 'investment', label: 'Investment', icon: <TrendingUpIcon /> },
  { value: 'other', label: 'Other', icon: <LocalAtmIcon /> },
];

// Default form values
const defaultValues: GoalFormValues = {
  name: '',
  targetAmount: 100000,
  currentAmount: 0,
  targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
  priority: 'medium',
  riskAppetite: 'moderate',
  description: '',
  category: 'other',
  isFlexibleTargetDate: false,
  reminderFrequency: 'monthly',
  autoDebit: false,
  autoDebitAmount: 0,
  autoDebitFrequency: 'monthly',
  notes: '',
};

const GoalForm: React.FC<GoalFormProps> = ({
  initialValues = defaultValues,
  onSubmit,
  isSubmitting = false,
  isEdit = false,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Formik form
  const formik = useFormik<GoalFormValues>({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      onSubmit(values);
    },
  });

  // Reset form when initialValues change (for edit mode)
  useEffect(() => {
    if (isEdit) {
      formik.resetForm({ values: initialValues });
    }
  }, [initialValues, isEdit]);

  // Handle category selection
  const handleCategorySelect = (category: string) => {
    formik.setFieldValue('category', category);
    
    // Set default name based on category if name is not set or is the same as the previous category
    const categoryObj = categories.find(c => c.value === category);
    if (categoryObj && (!formik.values.name || formik.values.name === formik.initialValues.name)) {
      formik.setFieldValue('name', `${categoryObj.label} Fund`);
    }
  };

  // Calculate monthly savings needed
  const calculateMonthlySavings = () => {
    const targetDate = new Date(formik.values.targetDate);
    const today = new Date();
    const monthsDiff = (targetDate.getFullYear() - today.getFullYear()) * 12 + 
      (targetDate.getMonth() - today.getMonth());
      
    if (monthsDiff <= 0) return 0;
    
    const remainingAmount = formik.values.targetAmount - (formik.values.currentAmount || 0);
    return Math.ceil(remainingAmount / monthsDiff);
  };

  // Format currency for display
  const formatCurrencyDisplay = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {isEdit ? 'Edit Goal' : 'Create New Goal'}
        </Typography>
        <Divider sx={{ mb: 3 }} />
        
        {/* Step 1: Goal Details */}
        <Box mb={4}>
          <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
            1. Goal Details
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth error={formik.touched.category && Boolean(formik.errors.category)}>
                <FormLabel sx={{ mb: 1 }}>Category</FormLabel>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {categories.map((cat) => (
                    <Chip
                      key={cat.value}
                      icon={<Avatar sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>{cat.icon}</Avatar>}
                      label={cat.label}
                      onClick={() => handleCategorySelect(cat.value)}
                      variant={formik.values.category === cat.value ? 'filled' : 'outlined'}
                      color={formik.values.category === cat.value ? 'primary' : 'default'}
                      sx={{ 
                        mb: 1,
                        '& .MuiChip-label': { pl: 1 },
                        '& .MuiSvgIcon-root': { ml: 0.5 }
                      }}
                    />
                  ))}
                </Box>
                {formik.touched.category && formik.errors.category && (
                  <FormHelperText>{formik.errors.category}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Goal Name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                placeholder="e.g. Dream House, World Tour, Emergency Fund"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="targetAmount"
                name="targetAmount"
                label="Target Amount (₹)"
                type="number"
                value={formik.values.targetAmount || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.targetAmount && Boolean(formik.errors.targetAmount)}
                helperText={formik.touched.targetAmount && formik.errors.targetAmount}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="currentAmount"
                name="currentAmount"
                label="Amount Already Saved (₹)"
                type="number"
                value={formik.values.currentAmount || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.currentAmount && Boolean(formik.errors.currentAmount)}
                helperText={
                  formik.touched.currentAmount && formik.errors.currentAmount
                    ? formik.errors.currentAmount
                    : `You've saved ${formatCurrencyDisplay(formik.values.currentAmount || 0)} of ${formatCurrencyDisplay(formik.values.targetAmount)}`
                }
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="targetDate"
                name="targetDate"
                label="Target Date"
                type="date"
                value={formik.values.targetDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.targetDate && Boolean(formik.errors.targetDate)}
                helperText={formik.touched.targetDate && formik.errors.targetDate}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formik.values.isFlexibleTargetDate}
                    onChange={(e) => formik.setFieldValue('isFlexibleTargetDate', e.target.checked)}
                    name="isFlexibleTargetDate"
                    color="primary"
                  />
                }
                label="I'm flexible with the target date"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="description"
                name="description"
                label="Description (Optional)"
                multiline
                rows={3}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={
                  formik.touched.description && formik.errors.description
                    ? formik.errors.description
                    : 'Add notes about your goal (max 500 characters)'
                }
                placeholder="e.g. This is for my dream home down payment in Bangalore."
              />
            </Grid>
          </Grid>
        </Box>
        
        <Divider sx={{ my: 4 }} />
        
        {/* Step 2: Priority & Risk */}
        <Box mb={4}>
          <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
            2. Priority & Risk
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend">Priority</FormLabel>
                <RadioGroup
                  row
                  aria-label="priority"
                  name="priority"
                  value={formik.values.priority}
                  onChange={formik.handleChange}
                >
                  <FormControlLabel
                    value="high"
                    control={<Radio color="error" />}
                    label={
                      <Box display="flex" alignItems="center">
                        <TrendingUpIcon color="error" sx={{ mr: 0.5 }} />
                        <span>High</span>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="medium"
                    control={<Radio color="warning" />}
                    label={
                      <Box display="flex" alignItems="center">
                        <TrendingFlatIcon color="warning" sx={{ mr: 0.5 }} />
                        <span>Medium</span>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="low"
                    control={<Radio color="success" />}
                    label={
                      <Box display="flex" alignItems="center">
                        <TrendingDownIcon color="success" sx={{ mr: 0.5 }} />
                        <span>Low</span>
                      </Box>
                    }
                  />
                </RadioGroup>
                <FormHelperText>
                  High priority goals will be prioritized in your dashboard and recommendations.
                </FormHelperText>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend">Risk Appetite</FormLabel>
                <RadioGroup
                  row
                  aria-label="riskAppetite"
                  name="riskAppetite"
                  value={formik.values.riskAppetite}
                  onChange={formik.handleChange}
                >
                  <FormControlLabel
                    value="low"
                    control={<Radio color="success" />}
                    label="Low Risk"
                  />
                  <FormControlLabel
                    value="moderate"
                    control={<Radio color="warning" />}
                    label="Moderate"
                  />
                  <FormControlLabel
                    value="high"
                    control={<Radio color="error" />}
                    label="High Risk"
                  />
                </RadioGroup>
                <FormHelperText>
                  This helps us recommend the right investment options for your goal.
                </FormHelperText>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <Box bgcolor="grey.50" p={2} borderRadius={1}>
                <Typography variant="subtitle2" gutterBottom>
                  Monthly Savings Needed: {formatCurrencyDisplay(calculateMonthlySavings())}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  To reach your goal of {formatCurrencyDisplay(formik.values.targetAmount)} by {new Date(formik.values.targetDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })},
                  you'll need to save approximately {formatCurrencyDisplay(calculateMonthlySavings())} per month.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
        
        <Divider sx={{ my: 4 }} />
        
        {/* Step 3: Auto-Save Options */}
        <Box mb={4}>
          <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
            3. Auto-Save Options (Optional)
          </Typography>
          
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formik.values.autoDebit}
                  onChange={(e) => {
                    const isChecked = e.target.checked;
                    formik.setFieldValue('autoDebit', isChecked);
                    if (isChecked && !formik.values.autoDebitAmount) {
                      formik.setFieldValue('autoDebitAmount', Math.ceil(calculateMonthlySavings() / 2));
                    }
                  }}
                  name="autoDebit"
                  color="primary"
                />
              }
              label="Set up automatic transfers to this goal"
            />
          </FormGroup>
          
          {formik.values.autoDebit && (
            <Box mt={2} pl={4}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    id="autoDebitAmount"
                    name="autoDebitAmount"
                    label="Amount per transfer (₹)"
                    type="number"
                    value={formik.values.autoDebitAmount || ''}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.autoDebitAmount && Boolean(formik.errors.autoDebitAmount)}
                    helperText={
                      formik.touched.autoDebitAmount && formik.errors.autoDebitAmount
                        ? formik.errors.autoDebitAmount
                        : `Recommended: ${formatCurrencyDisplay(Math.ceil(calculateMonthlySavings()))} per month`
                    }
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="autoDebitFrequency-label">Frequency</InputLabel>
                    <Select
                      labelId="autoDebitFrequency-label"
                      id="autoDebitFrequency"
                      name="autoDebitFrequency"
                      value={formik.values.autoDebitFrequency}
                      onChange={formik.handleChange}
                      label="Frequency"
                    >
                      <MenuItem value="weekly">Weekly</MenuItem>
                      <MenuItem value="monthly">Monthly</MenuItem>
                      <MenuItem value="quarterly">Quarterly</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12}>
                  <FormControl component="fieldset">
                    <FormLabel component="legend">Remind me</FormLabel>
                    <RadioGroup
                      row
                      aria-label="reminderFrequency"
                      name="reminderFrequency"
                      value={formik.values.reminderFrequency}
                      onChange={formik.handleChange}
                    >
                      <FormControlLabel
                        value="never"
                        control={<Radio />}
                        label="Never"
                      />
                      <FormControlLabel
                        value="weekly"
                        control={<Radio />}
                        label="Weekly"
                      />
                      <FormControlLabel
                        value="monthly"
                        control={<Radio />}
                        label="Monthly"
                      />
                    </RadioGroup>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          )}
        </Box>
        
        <Divider sx={{ my: 4 }} />
        
        {/* Step 4: Review & Submit */}
        <Box>
          <Typography variant="subtitle1" gutterBottom sx={{ mb: 2 }}>
            {isEdit ? 'Update Goal' : 'Create Goal'}
          </Typography>
          
          <Box display="flex" justifyContent="flex-end" mt={4}>
            <Button
              type="button"
              variant="outlined"
              sx={{ mr: 2 }}
              onClick={() => window.history.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={isSubmitting}
              startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
            >
              {isSubmitting ? 'Saving...' : isEdit ? 'Update Goal' : 'Create Goal'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </form>
  );
};

export default GoalForm;
