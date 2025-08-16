import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Button,
  Paper,
  useMediaQuery,
  IconButton,
  Container,
  Divider,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useGetGoalQuery, useUpdateGoalMutation } from '../services/api';
import GoalForm, { GoalFormValues } from '../components/goals/GoalForm';
import { formatCurrency } from '../utils/formatters';

const GoalEditPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // State
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // API hooks
  const { data: goal, isLoading, error: fetchError } = useGetGoalQuery(id!);
  const [updateGoal, { isLoading: isUpdating }] = useUpdateGoalMutation();
  
  // Handle form submission
  const handleSubmit = async (values: GoalFormValues) => {
    try {
      console.log('Updating goal:', values);
      
      // In a real app, you would send this to your API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Call the actual API
      // const result = await updateGoal({ id: id!, ...values }).unwrap();
      
      // Show success message
      setShowSuccess(true);
      
      // Redirect back to the goal's detail page after a short delay
      setTimeout(() => {
        navigate(`/goals/${id}`);
      }, 1500);
      
    } catch (err) {
      console.error('Failed to update goal:', err);
      setError('Failed to update goal. Please try again.');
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
  
  // Loading state
  if (isLoading) {
    return (
      <Container maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }
  
  // Error state
  if (fetchError || !goal) {
    return (
      <Container maxWidth="lg">
        <Box py={4} textAlign="center">
          <Alert severity="error" sx={{ mb: 3 }}>
            Failed to load goal. The goal may not exist or you may not have permission to edit it.
          </Alert>
          <Button 
            variant="contained" 
            onClick={() => navigate('/goals')}
            startIcon={<ArrowBackIcon />}
          >
            Back to Goals
          </Button>
        </Box>
      </Container>
    );
  }
  
  // Format goal data for the form
  const initialFormValues: GoalFormValues = {
    name: goal.name,
    targetAmount: goal.targetAmount,
    currentAmount: goal.currentAmount,
    targetDate: goal.targetDate,
    priority: goal.priority,
    riskAppetite: goal.riskAppetite || 'moderate',
    description: goal.description || '',
    category: goal.category || 'other',
    isFlexibleTargetDate: goal.isFlexibleTargetDate || false,
    reminderFrequency: goal.reminderFrequency || 'monthly',
    autoDebit: goal.autoDebit || false,
    autoDebitAmount: goal.autoDebitAmount || 0,
    autoDebitFrequency: goal.autoDebitFrequency || 'monthly',
    notes: goal.notes || '',
  };
  
  return (
    <Container maxWidth="lg">
      <Box py={4}>
        {/* Header */}
        <Box display="flex" alignItems="center" mb={4}>
          <IconButton 
            onClick={() => navigate(`/goals/${id}`)} 
            sx={{ mr: 2 }}
            aria-label="go back"
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Edit Goal
          </Typography>
          <Box flexGrow={1} />
          <Button
            variant="outlined"
            onClick={() => navigate(`/goals/${id}`)}
            sx={{ ml: 2 }}
          >
            Cancel
          </Button>
        </Box>
        
        {/* Current Goal Summary */}
        <Paper 
          variant="outlined" 
          sx={{ 
            p: 3, 
            mb: 4,
            bgcolor: 'background.paper',
            borderLeft: `4px solid ${theme.palette.primary.main}`
          }}
        >
          <Typography variant="subtitle1" gutterBottom>
            Editing: {goal.name}
          </Typography>
          <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Current Target</Typography>
              <Typography variant="h6">{formatCurrency(goal.targetAmount)}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">Saved So Far</Typography>
              <Typography variant="h6" color="primary">
                {formatCurrency(goal.currentAmount)} ({Math.round((goal.currentAmount / goal.targetAmount) * 100)}%)
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">Target Date</Typography>
              <Typography>{new Date(goal.targetDate).toLocaleDateString('en-IN', { 
                year: 'numeric', 
                month: 'long',
                day: 'numeric' 
              })}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">Priority</Typography>
              <Typography textTransform="capitalize">{goal.priority}</Typography>
            </Box>
          </Box>
        </Paper>
        
        {/* Edit Form */}
        <Paper 
          elevation={2} 
          sx={{ 
            p: { xs: 2, md: 4 },
            borderRadius: 2,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Typography variant="h6" color="primary" gutterBottom>
            Edit Goal Details
          </Typography>
          
          <Typography variant="body1" paragraph color="text.secondary">
            Update your goal information below. All fields are required unless marked as optional.
          </Typography>
          
          <Divider sx={{ my: 3 }} />
          
          <GoalForm
            initialValues={initialFormValues}
            onSubmit={handleSubmit}
            isSubmitting={isUpdating}
            isEdit={true}
          />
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
            Goal updated successfully! Redirecting...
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

export default GoalEditPage;
