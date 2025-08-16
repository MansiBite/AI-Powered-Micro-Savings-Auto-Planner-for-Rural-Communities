import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  useMediaQuery,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import InvestmentForm from '../components/investments/InvestmentForm';

const InvestmentCreatePage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  
  // Handle form submission success
  const handleSuccess = () => {
    navigate('/investments');
  };
  
  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center">
          <IconButton onClick={() => navigate(-1)} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Add New Investment
          </Typography>
        </Box>
        
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            onClick={() => navigate('/investments')}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            type="submit"
            form="investment-form"
            startIcon={<AddIcon />}
          >
            Add Investment
          </Button>
        </Box>
      </Box>
      
      {/* Create Form */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <InvestmentForm onSuccess={handleSuccess} />
      </Paper>
    </Box>
  );
};

export default InvestmentCreatePage;
