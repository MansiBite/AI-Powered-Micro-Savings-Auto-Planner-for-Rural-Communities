import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Divider,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  useMediaQuery,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Menu,
  MenuItem,
  Avatar,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  TrendingUp as TrendingUpIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material';
import { useGetGoalQuery } from '../services/api';
import { formatCurrency, formatDate, calculateProgress } from '../utils/formatters';

// Tab panel component
function TabPanel({ children, value, index, ...other }: any) {
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const GoalDetailPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // State
  const [tabValue, setTabValue] = useState(0);
  const [showAddFundsDialog, setShowAddFundsDialog] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  // Fetch goal data
  const { data: goal, isLoading, error } = useGetGoalQuery(id!);
  
  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  // Handle menu actions
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const handleEditGoal = () => {
    navigate(`/goals/${id}/edit`);
    handleMenuClose();
  };
  
  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
    handleMenuClose();
  };
  
  // Calculate progress and time remaining
  const progress = goal ? calculateProgress(goal.currentAmount, goal.targetAmount) : 0;
  const monthsRemaining = goal ? Math.ceil(
    (new Date(goal.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)
  ) : 0;
  
  // Loading state
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }
  
  // Error state
  if (error || !goal) {
    return (
      <Box textAlign="center" py={10}>
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load goal details.
        </Alert>
        <Button 
          variant="contained" 
          onClick={() => navigate('/goals')}
          startIcon={<ArrowBackIcon />}
        >
          Back to Goals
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
          <Typography variant="h4">{goal.name}</Typography>
        </Box>
        
        <Box display="flex" gap={1}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowAddFundsDialog(true)}
          >
            Add Funds
          </Button>
          <IconButton onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Box>
      
      {/* Progress Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Box mb={3}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="h6">Progress</Typography>
                <Chip label={`${progress.toFixed(1)}%`} color="primary" />
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={Math.min(progress, 100)} 
                sx={{ height: 10, borderRadius: 5, mb: 2 }}
              />
              <Box display="flex" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">
                  {formatCurrency(goal.currentAmount)} saved
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatCurrency(goal.targetAmount)} target
                </Typography>
              </Box>
            </Box>
            
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Remaining
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(goal.targetAmount - goal.currentAmount)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Monthly Target
                    </Typography>
                    <Typography variant="h6">
                      {monthsRemaining > 0 
                        ? formatCurrency(Math.ceil((goal.targetAmount - goal.currentAmount) / monthsRemaining))
                        : 'Completed'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Target Date
                    </Typography>
                    <Typography variant="h6">
                      {formatDate(goal.targetDate)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Priority
                    </Typography>
                    <Chip 
                      label={goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}
                      color={
                        goal.priority === 'high' ? 'error' :
                        goal.priority === 'medium' ? 'warning' : 'info'
                      }
                      size="small"
                    />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  <Button
                    variant="outlined"
                    startIcon={<TrendingUpIcon />}
                    onClick={() => setShowAddFundsDialog(true)}
                  >
                    Add Funds
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<EditIcon />}
                    onClick={handleEditGoal}
                  >
                    Edit Goal
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={handleDeleteClick}
                  >
                    Delete Goal
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
      
      {/* Tabs */}
      <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 2 }}>
        <Tab label="Overview" />
        <Tab label="Transactions" />
        <Tab label="Milestones" />
      </Tabs>
      
      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>About This Goal</Typography>
          <Typography paragraph>{goal.description || 'No description provided.'}</Typography>
          
          <Divider sx={{ my: 3 }} />
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>Goal Details</Typography>
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                <Typography variant="body2" color="text.secondary">Start Date</Typography>
                <Typography>{formatDate(goal.createdAt)}</Typography>
                
                <Typography variant="body2" color="text.secondary">Target Date</Typography>
                <Typography>{formatDate(goal.targetDate)}</Typography>
                
                <Typography variant="body2" color="text.secondary">Status</Typography>
                <Box>
                  <Chip 
                    label={goal.status.split('_').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')}
                    color={
                      goal.status === 'on_track' ? 'success' :
                      goal.status === 'at_risk' ? 'warning' :
                      goal.status === 'behind' ? 'error' : 'default'
                    }
                    size="small"
                  />
                </Box>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>Progress</Typography>
              <Box display="flex" justifyContent="center" my={4}>
                <Box position="relative" display="inline-flex">
                  <CircularProgress 
                    variant="determinate" 
                    value={Math.min(progress, 100)} 
                    size={150}
                    thickness={4}
                    color={
                      progress >= 100 ? 'success' :
                      progress >= 70 ? 'info' :
                      progress >= 40 ? 'warning' : 'error'
                    }
                  />
                  <Box
                    top={0}
                    left={0}
                    bottom={0}
                    right={0}
                    position="absolute"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Typography variant="h4">{progress.toFixed(1)}%</Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Transactions</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No transactions found
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Milestones</Typography>
          <Box>
            {[25, 50, 75, 100].map((milestone) => {
              const isCompleted = progress >= milestone;
              return (
                <Box key={milestone} mb={3}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Avatar 
                      sx={{ 
                        bgcolor: isCompleted ? 'success.main' : 'grey.300',
                        color: isCompleted ? 'white' : 'text.secondary',
                        mr: 2,
                        width: 32,
                        height: 32,
                        fontSize: '0.875rem'
                      }}
                    >
                      {isCompleted ? <CheckCircleIcon fontSize="small" /> : milestone}
                    </Avatar>
                    <Typography variant="subtitle1">{milestone}% Milestone</Typography>
                    <Box flexGrow={1} />
                    <Chip 
                      label={isCompleted ? 'Completed' : 'Pending'} 
                      color={isCompleted ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                  <Box ml={6}>
                    <LinearProgress 
                      variant="determinate" 
                      value={isCompleted ? 100 : 0}
                      sx={{ height: 8, borderRadius: 4, mb: 1 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {isCompleted 
                        ? `Completed on ${formatDate(goal.createdAt)}` 
                        : `Target: ${formatCurrency((goal.targetAmount * milestone) / 100)}`}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Paper>
      </TabPanel>
      
      {/* Add Funds Dialog */}
      <Dialog 
        open={showAddFundsDialog} 
        onClose={() => setShowAddFundsDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Funds to {goal.name}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Amount"
            type="number"
            fullWidth
            variant="outlined"
            InputProps={{
              startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
            }}
          />
          <TextField
            margin="dense"
            label="Date"
            type="date"
            fullWidth
            variant="outlined"
            InputLabelProps={{
              shrink: true,
            }}
            defaultValue={new Date().toISOString().split('T')[0]}
          />
          <TextField
            margin="dense"
            label="Notes"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddFundsDialog(false)}>Cancel</Button>
          <Button variant="contained" color="primary">
            Add Funds
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Delete Goal</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the goal "{goal.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
      >
        <MenuItem onClick={handleEditGoal}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit Goal
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete Goal
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default GoalDetailPage;
