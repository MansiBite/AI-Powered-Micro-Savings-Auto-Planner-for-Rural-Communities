import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Button,
  Paper,
  useMediaQuery,
  IconButton,
  Container,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Divider,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useCreateGoalMutation } from '../services/api';
import GoalForm, { GoalFormValues } from '../components/goals/GoalForm';
import { formatCurrency } from '../utils/formatters';

// Steps for the creation process
const steps = [
  'Goal Details',
  'Priority & Risk',
  'Auto-Save Setup',
  'Review & Create',
];

const GoalCreatePage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  
  // State
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<GoalFormValues | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // API mutation
  const [createGoal, { isLoading }] = useCreateGoalMutation();
  
  // Handle form submission
  const handleSubmit = async (values: GoalFormValues) => {
    try {
      setFormData(values);
      
      // In a real app, you would send this to your API
      console.log('Submitting goal:', values);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Call the actual API
      // const result = await createGoal(values).unwrap();
      
      // Show success message
      setShowSuccess(true);
      
      // Redirect to the new goal's page after a short delay
      setTimeout(() => {
        navigate('/goals'); // In a real app, you would navigate to the new goal's page: `/goals/${result.id}`
      }, 1500);
      
    } catch (err) {
      console.error('Failed to create goal:', err);
      setError('Failed to create goal. Please try again.');
    }
  };
  
  // Handle step change
  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  
  // Handle form step submission
  const handleFormSubmit = (values: GoalFormValues) => {
    if (activeStep === steps.length - 1) {
      handleSubmit(values);
    } else {
      setFormData(values);
      handleNext();
    }
  };
  
  // Close error alert
  const handleCloseError = () => {
    setError(null);
  };
  
  // Close success snackbar
  const handleCloseSuccess = () => {
    setShowSuccess(false);
  };
  
  // Get the current step content
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="body1" paragraph>
              Start by telling us about your financial goal. What are you saving for and how much do you need?
            </Typography>
          </Box>
        );
      case 1:
        return (
          <Box>
            <Typography variant="body1" paragraph>
              Help us understand how important this goal is to you and how much risk you're comfortable with.
            </Typography>
          </Box>
        );
      case 2:
        return (
          <Box>
            <Typography variant="body1" paragraph>
              Set up automatic transfers to make saving for this goal effortless. You can always adjust this later.
            </Typography>
          </Box>
        );
      case 3:
        return (
          <Box>
            <Typography variant="body1" paragraph>
              Review your goal details before creating it. You can go back to make changes if needed.
            </Typography>
            {formData && (
              <Paper variant="outlined" sx={{ p: 3, mt: 2, bgcolor: 'background.paper' }}>
                <Typography variant="h6" gutterBottom>Goal Summary</Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2} mb={3}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Goal Name</Typography>
                    <Typography>{formData.name}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Category</Typography>
                    <Typography textTransform="capitalize">{formData.category}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Target Amount</Typography>
                    <Typography>{formatCurrency(formData.targetAmount)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Already Saved</Typography>
                    <Typography>{formatCurrency(formData.currentAmount)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Target Date</Typography>
                    <Typography>{new Date(formData.targetDate).toLocaleDateString('en-IN', { 
                      year: 'numeric', 
                      month: 'long',
                      day: 'numeric' 
                    })}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Priority</Typography>
                    <Typography textTransform="capitalize">{formData.priority}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Risk Appetite</Typography>
                    <Typography textTransform="capitalize">{formData.riskAppetite}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Auto-Save</Typography>
                    <Typography>
                      {formData.autoDebit 
                        ? `Yes, ${formatCurrency(formData.autoDebitAmount)} ${formData.autoDebitFrequency}`
                        : 'No'}
                    </Typography>
                  </Box>
                </Box>
                
                {formData.description && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">Notes</Typography>
                    <Typography>{formData.description}</Typography>
                  </Box>
                )}
              </Paper>
            )}
          </Box>
        );
      default:
        return 'Unknown step';
    }
  };
  
  return (
    <Container maxWidth="lg">
      <Box py={4}>
        {/* Header */}
        <Box display="flex" alignItems="center" mb={4}>
          <IconButton 
            onClick={() => navigate(-1)} 
            sx={{ mr: 2 }}
            aria-label="go back"
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Create New Goal
          </Typography>
        </Box>
        
        {/* Progress Stepper */}
        <Box sx={{ maxWidth: '100%', overflowX: 'auto', mb: 4 }}>
          <Stepper 
            activeStep={activeStep} 
            orientation={isMobile ? 'vertical' : 'horizontal'}
            sx={{ 
              '& .MuiStepLabel-label': { 
                typography: 'body2',
                '&.Mui-active, &.Mui-completed': {
                  fontWeight: 600,
                },
              },
              '& .MuiStepIcon-root.Mui-completed': {
                color: 'success.main',
              },
            }}
          >
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel 
                  StepIconProps={{
                    sx: {
                      '&.Mui-active': { color: 'primary.main' },
                      '&.Mui-completed': { color: 'success.main' },
                    },
                  }}
                >
                  {isMobile ? `${index + 1}. ${label}` : label}
                </StepLabel>
                {isMobile && (
                  <StepContent>
                    <Box sx={{ mb: 2 }}>
                      {getStepContent(activeStep)}
                      <Box sx={{ mt: 2 }}>
                        <Button
                          variant="contained"
                          onClick={() => {
                            if (activeStep === steps.length - 1) {
                              // Handle form submission
                              if (formData) {
                                handleSubmit(formData);
                              }
                            } else {
                              handleNext();
                            }
                          }}
                          sx={{ mt: 1, mr: 1 }}
                          disabled={isLoading}
                        >
                          {activeStep === steps.length - 1 ? 'Create Goal' : 'Continue'}
                        </Button>
                        <Button
                          disabled={activeStep === 0 || isLoading}
                          onClick={handleBack}
                          sx={{ mt: 1, ml: 1 }}
                        >
                          Back
                        </Button>
                      </Box>
                    </Box>
                  </StepContent>
                )}
              </Step>
            ))}
          </Stepper>
        </Box>
        
        {/* Main Content */}
        <Paper 
          elevation={2} 
          sx={{ 
            p: { xs: 2, md: 4 },
            borderRadius: 2,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {!isMobile && (
            <Box mb={4}>
              <Typography variant="h6" color="primary" gutterBottom>
                {steps[activeStep]}
              </Typography>
              {getStepContent(activeStep)}
            </Box>
          )}
          
          {/* Form */}
          <Box mt={4}>
            <GoalForm
              initialValues={formData || undefined}
              onSubmit={handleFormSubmit}
              isSubmitting={isLoading}
            />
          </Box>
          
          {/* Desktop step navigation */}
          {!isMobile && activeStep < steps.length && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <Button
                disabled={activeStep === 0 || isLoading}
                onClick={handleBack}
                sx={{ mr: 1 }}
              >
                Back
              </Button>
              <Button
                variant="contained"
                type="submit"
                form="goal-form"
                disabled={isLoading}
                endIcon={isLoading ? <CircularProgress size={20} /> : null}
              >
                {activeStep === steps.length - 1 ? 'Create Goal' : 'Continue'}
              </Button>
            </Box>
          )}
        </Paper>
        
        {/* Success Snackbar */}
        <Snackbar
          open={showSuccess}
          autoHideDuration={6000}
          onClose={handleCloseSuccess}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            onClose={handleCloseSuccess}
            severity="success"
            variant="filled"
            icon={<CheckCircleIcon fontSize="inherit" />}
            sx={{ width: '100%' }}
          >
            Goal created successfully! Redirecting...
          </Alert>
        </Snackbar>
        
        {/* Error Alert */}
        {error && (
          <Snackbar
            open={!!error}
            autoHideDuration={6000}
            onClose={handleCloseError}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert 
              onClose={handleCloseError} 
              severity="error"
              sx={{ width: '100%' }}
            >
              {error}
            </Alert>
          </Snackbar>
        )}
      </Box>
    </Container>
  );
};

export default GoalCreatePage;
