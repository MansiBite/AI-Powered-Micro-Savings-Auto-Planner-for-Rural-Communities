import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Divider,
  Card,
  CardContent,
  Slider,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Chip,
  FormHelperText,
  useTheme,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Savings as SavingsIcon,
  AccountBalance as AccountBalanceIcon,
  School as EducationIcon,
  Home as HomeIcon,
  MedicalServices as MedicalIcon,
  FlightTakeoff as TravelIcon,
} from '@mui/icons-material';

interface InvestmentProfileTabProps {
  userProfile: any;
  onSave: (data: any) => Promise<boolean>;
  isMobile: boolean;
}

const riskLevels = [
  { value: 1, label: 'Very Conservative' },
  { value: 2, label: 'Conservative' },
  { value: 3, label: 'Moderate' },
  { value: 4, label: 'Growth' },
  { value: 5, label: 'Aggressive' },
];

const investmentHorizons = [
  { value: 'short', label: 'Less than 1 year' },
  { value: 'medium', label: '1-5 years' },
  { value: 'long', label: '5-10 years' },
  { value: 'very-long', label: '10+ years' },
];

const investmentGoals = [
  { value: 'retirement', label: 'Retirement', icon: <AccountBalanceIcon /> },
  { value: 'education', label: 'Education', icon: <EducationIcon /> },
  { value: 'house', label: 'Buy a House', icon: <HomeIcon /> },
  { value: 'medical', label: 'Medical Expenses', icon: <MedicalIcon /> },
  { value: 'travel', label: 'Travel', icon: <TravelIcon /> },
  { value: 'emergency', label: 'Emergency Fund', icon: <SavingsIcon /> },
];

const InvestmentProfileTab: React.FC<InvestmentProfileTabProps> = ({ 
  userProfile, 
  onSave, 
  isMobile 
}) => {
  const theme = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    riskTolerance: 3,
    investmentHorizon: 'medium',
    annualIncome: '',
    investmentExperience: '',
    investmentKnowledge: '',
    selectedGoals: [] as string[],
    investmentAmount: '',
    monthlyInvestment: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form data when userProfile changes
  useEffect(() => {
    if (userProfile?.investmentProfile) {
      setFormData({
        riskTolerance: userProfile.investmentProfile.riskTolerance || 3,
        investmentHorizon: userProfile.investmentProfile.investmentHorizon || 'medium',
        annualIncome: userProfile.investmentProfile.annualIncome?.toString() || '',
        investmentExperience: userProfile.investmentProfile.investmentExperience || 'beginner',
        investmentKnowledge: userProfile.investmentProfile.investmentKnowledge || 'basic',
        selectedGoals: userProfile.investmentProfile.selectedGoals || [],
        investmentAmount: userProfile.investmentProfile.investmentAmount?.toString() || '',
        monthlyInvestment: userProfile.investmentProfile.monthlyInvestment?.toString() || '',
      });
    }
  }, [userProfile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSliderChange = (name: string, value: number | number[]) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGoalToggle = (goal: string) => {
    setFormData(prev => {
      const selected = [...prev.selectedGoals];
      const index = selected.indexOf(goal);
      
      if (index === -1) {
        selected.push(goal);
      } else {
        selected.splice(index, 1);
      }
      
      return {
        ...prev,
        selectedGoals: selected,
      };
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.annualIncome) {
      newErrors.annualIncome = 'Annual income is required';
    } else if (isNaN(Number(formData.annualIncome)) || Number(formData.annualIncome) < 0) {
      newErrors.annualIncome = 'Please enter a valid amount';
    }
    
    if (formData.investmentAmount && (isNaN(Number(formData.investmentAmount)) || Number(formData.investmentAmount) < 0)) {
      newErrors.investmentAmount = 'Please enter a valid amount';
    }
    
    if (formData.monthlyInvestment && (isNaN(Number(formData.monthlyInvestment)) || Number(formData.monthlyInvestment) < 0)) {
      newErrors.monthlyInvestment = 'Please enter a valid amount';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    const formattedData = {
      investmentProfile: {
        ...formData,
        annualIncome: formData.annualIncome ? Number(formData.annualIncome) : null,
        investmentAmount: formData.investmentAmount ? Number(formData.investmentAmount) : null,
        monthlyInvestment: formData.monthlyInvestment ? Number(formData.monthlyInvestment) : null,
      },
    };
    
    const success = await onSave(formattedData);
    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original values
    if (userProfile?.investmentProfile) {
      setFormData({
        riskTolerance: userProfile.investmentProfile.riskTolerance || 3,
        investmentHorizon: userProfile.investmentProfile.investmentHorizon || 'medium',
        annualIncome: userProfile.investmentProfile.annualIncome?.toString() || '',
        investmentExperience: userProfile.investmentProfile.investmentExperience || 'beginner',
        investmentKnowledge: userProfile.investmentProfile.investmentKnowledge || 'basic',
        selectedGoals: userProfile.investmentProfile.selectedGoals || [],
        investmentAmount: userProfile.investmentProfile.investmentAmount?.toString() || '',
        monthlyInvestment: userProfile.investmentProfile.monthlyInvestment?.toString() || '',
      });
    }
    setErrors({});
    setIsEditing(false);
  };

  const formatCurrency = (value: string) => {
    if (!value) return '';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(value));
  };

  const parseCurrency = (value: string) => {
    return value.replace(/[^0-9]/g, '');
  };

  const getRiskLevelLabel = (value: number) => {
    const level = riskLevels.find(level => level.value === value);
    return level ? level.label : '';
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Investment Profile
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Customize your investment preferences and goals
          </Typography>
        </Box>
        {!isEditing ? (
          <Button
            variant="outlined"
            onClick={() => setIsEditing(true)}
            startIcon={<TrendingUpIcon />}
          >
            Edit Profile
          </Button>
        ) : (
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              onClick={handleCancel}
              startIcon={<TrendingDownIcon />}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
              startIcon={<TrendingUpIcon />}
            >
              Save Changes
            </Button>
          </Box>
        )}
      </Box>
      
      <Divider sx={{ mb: 3 }} />
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Risk Tolerance
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {isEditing 
                  ? 'How comfortable are you with investment risk?'
                  : `Your risk tolerance level: ${getRiskLevelLabel(formData.riskTolerance)}`
                }
              </Typography>
              
              {isEditing ? (
                <Box sx={{ px: 2, pt: 3, pb: 2 }}>
                  <Slider
                    value={formData.riskTolerance}
                    min={1}
                    max={5}
                    step={1}
                    marks={riskLevels}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => getRiskLevelLabel(value)}
                    onChange={(e, value) => handleSliderChange('riskTolerance', value as number)}
                    disabled={!isEditing}
                  />
                  <Box display="flex" justifyContent="space-between" mt={1}>
                    <Typography variant="caption" color="error">
                      Low Risk
                    </Typography>
                    <Typography variant="caption" color="success.main">
                      High Risk
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Box>
                  <Box width="100%" height={8} bgcolor="grey.200" borderRadius={4} overflow="hidden" mb={1}>
                    <Box 
                      width={`${(formData.riskTolerance / 5) * 100}%`} 
                      height="100%" 
                      bgcolor={formData.riskTolerance >= 3 ? 'success.main' : 'warning.main'}
                    />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {riskLevels.find(l => l.value === formData.riskTolerance)?.label}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
          
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Investment Horizon
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {isEditing 
                  ? 'How long do you plan to invest this money?'
                  : `Your investment horizon: ${investmentHorizons.find(h => h.value === formData.investmentHorizon)?.label}`
                }
              </Typography>
              
              {isEditing ? (
                <FormControl component="fieldset" fullWidth>
                  <RadioGroup
                    name="investmentHorizon"
                    value={formData.investmentHorizon}
                    onChange={handleInputChange}
                  >
                    {investmentHorizons.map((horizon) => (
                      <FormControlLabel
                        key={horizon.value}
                        value={horizon.value}
                        control={<Radio />}
                        label={horizon.label}
                        disabled={!isEditing}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              ) : (
                <Chip 
                  label={investmentHorizons.find(h => h.value === formData.investmentHorizon)?.label}
                  color="primary"
                  variant="outlined"
                />
              )}
            </CardContent>
          </Card>
          
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Financial Information
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Annual Income (INR)"
                    name="annualIncome"
                    value={formData.annualIncome ? formatCurrency(formData.annualIncome) : ''}
                    onChange={(e) => {
                      const value = parseCurrency(e.target.value);
                      handleInputChange({
                        target: { name: 'annualIncome', value },
                      } as React.ChangeEvent<HTMLInputElement>);
                    }}
                    disabled={!isEditing}
                    error={!!errors.annualIncome}
                    helperText={errors.annualIncome}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Initial Investment (INR)"
                    name="investmentAmount"
                    value={formData.investmentAmount ? formatCurrency(formData.investmentAmount) : ''}
                    onChange={(e) => {
                      const value = parseCurrency(e.target.value);
                      handleInputChange({
                        target: { name: 'investmentAmount', value },
                      } as React.ChangeEvent<HTMLInputElement>);
                    }}
                    disabled={!isEditing}
                    error={!!errors.investmentAmount}
                    helperText={errors.investmentAmount || 'Optional'}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Monthly Investment (INR)"
                    name="monthlyInvestment"
                    value={formData.monthlyInvestment ? formatCurrency(formData.monthlyInvestment) : ''}
                    onChange={(e) => {
                      const value = parseCurrency(e.target.value);
                      handleInputChange({
                        target: { name: 'monthlyInvestment', value },
                      } as React.ChangeEvent<HTMLInputElement>);
                    }}
                    disabled={!isEditing}
                    error={!!errors.monthlyInvestment}
                    helperText={errors.monthlyInvestment || 'Optional'}
                    margin="normal"
                  />
                </Grid>
              </Grid>
              
              <Box mt={2}>
                <FormControl component="fieldset" fullWidth margin="normal">
                  <FormLabel component="legend">Investment Experience</FormLabel>
                  <RadioGroup
                    row
                    name="investmentExperience"
                    value={formData.investmentExperience}
                    onChange={handleInputChange}
                  >
                    <FormControlLabel 
                      value="beginner" 
                      control={<Radio />} 
                      label="Beginner" 
                      disabled={!isEditing}
                    />
                    <FormControlLabel 
                      value="intermediate" 
                      control={<Radio />} 
                      label="Intermediate" 
                      disabled={!isEditing}
                    />
                    <FormControlLabel 
                      value="advanced" 
                      control={<Radio />} 
                      label="Advanced" 
                      disabled={!isEditing}
                    />
                  </RadioGroup>
                </FormControl>
              </Box>
              
              <Box mt={2}>
                <FormControl component="fieldset" fullWidth margin="normal">
                  <FormLabel component="legend">Investment Knowledge</FormLabel>
                  <RadioGroup
                    row
                    name="investmentKnowledge"
                    value={formData.investmentKnowledge}
                    onChange={handleInputChange}
                  >
                    <FormControlLabel 
                      value="basic" 
                      control={<Radio />} 
                      label="Basic" 
                      disabled={!isEditing}
                    />
                    <FormControlLabel 
                      value="intermediate" 
                      control={<Radio />} 
                      label="Intermediate" 
                      disabled={!isEditing}
                    />
                    <FormControlLabel 
                      value="advanced" 
                      control={<Radio />} 
                      label="Advanced" 
                      disabled={!isEditing}
                    />
                  </RadioGroup>
                </FormControl>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Investment Goals
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {isEditing 
                  ? 'Select your primary investment goals (select all that apply)'
                  : 'Your investment goals:'
                }
              </Typography>
              
              <Grid container spacing={2}>
                {investmentGoals.map((goal) => (
                  <Grid item xs={6} sm={4} key={goal.value}>
                    <Box
                      onClick={() => isEditing && handleGoalToggle(goal.value)}
                      sx={{
                        p: 2,
                        border: 1,
                        borderRadius: 1,
                        borderColor: formData.selectedGoals.includes(goal.value) 
                          ? theme.palette.primary.main 
                          : 'divider',
                        bgcolor: formData.selectedGoals.includes(goal.value) 
                          ? theme.palette.primary.light + '20' 
                          : 'background.paper',
                        cursor: isEditing ? 'pointer' : 'default',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        transition: 'all 0.2s',
                        '&:hover': {
                          borderColor: isEditing ? theme.palette.primary.main : 'divider',
                          bgcolor: isEditing ? theme.palette.action.hover : 'background.paper',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          color: formData.selectedGoals.includes(goal.value) 
                            ? theme.palette.primary.main 
                            : 'text.secondary',
                          mb: 1,
                        }}
                      >
                        {React.cloneElement(goal.icon, {
                          fontSize: 'large',
                        })}
                      </Box>
                      <Typography variant="body2">
                        {goal.label}
                      </Typography>
                      {formData.selectedGoals.includes(goal.value) && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Box
                            component="span"
                            sx={{
                              color: 'white',
                              fontSize: 12,
                              lineHeight: 1,
                              mt: '1px',
                            }}
                          >
                            ✓
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
              
              {isEditing && formData.selectedGoals.length === 0 && (
                <FormHelperText error>
                  Please select at least one investment goal
                </FormHelperText>
              )}
              
              {isEditing && (
                <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
                  <Button
                    variant="outlined"
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSave}
                    disabled={formData.selectedGoals.length === 0}
                  >
                    Save Changes
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default InvestmentProfileTab;
