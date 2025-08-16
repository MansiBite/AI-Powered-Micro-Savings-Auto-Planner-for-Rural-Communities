import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  useMediaQuery,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useGetInvestmentQuery } from '../services/api';
import InvestmentForm from '../components/investments/InvestmentForm';

const InvestmentEditPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Fetch investment data
  const { data: investment, isLoading, error } = useGetInvestmentQuery(id!);
  
  // Handle form submission success
  const handleSuccess = () => {
    navigate(`/investments/${id}`);
  };
  
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }
  
  if (error || !investment) {
    return (
      <Box textAlign="center" py={10}>
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load investment. The investment may not exist or you may not have permission to edit it.
        </Alert>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => navigate('/investments')}
          startIcon={<ArrowBackIcon />}
        >
          Back to Investments
        </Button>
      </Box>
    );
  }
  
  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <IconButton onClick={() => navigate(-1)} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Edit Investment
          </Typography>
        </Box>
        
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            onClick={() => navigate(`/investments/${id}`)}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            type="submit"
            form="investment-form"
            startIcon={<SaveIcon />}
          >
            Save Changes
          </Button>
        </Box>
      </Box>
      
      {/* Edit Form */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <InvestmentForm 
          isEdit={true} 
          onSuccess={handleSuccess} 
        />
      </Paper>
    </Box>
  );
};

export default InvestmentEditPage;
