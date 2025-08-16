import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchGoals, 
  deleteGoal, 
  selectGoals, 
  selectGoalsLoading, 
  selectGoalsError,
  clearError
} from '../features/goals/goalsSlice';
import { AppDispatch, RootState } from '../app/store';
import { formatCurrency, formatDate, formatPercentage } from '../utils/formatters';
import { showSnackbar } from '../features/ui/snackbarSlice';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  useMediaQuery,
  LinearProgress,
  Chip,
  Menu,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  FilterList as FilterListIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { Goal } from '../services/api/goalsApi';

const GoalsPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // Redux state
  const goals = useSelector(selectGoals);
  const loading = useSelector(selectGoalsLoading);
  const error = useSelector(selectGoalsError);
  
  // Local state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [orderBy, setOrderBy] = useState<keyof Goal>('targetDate');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  
  // Fetch goals on component mount
  useEffect(() => {
    dispatch(fetchGoals());
  }, [dispatch]);
  
  // Show error message if any
  useEffect(() => {
    if (error) {
      dispatch(showSnackbar({
        message: error,
        severity: 'error',
      }));
      dispatch(clearError());
    }
  }, [error, dispatch]);
  
  // Handle sort request
  const handleRequestSort = (property: keyof Goal) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  
  // Handle change page
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };
  
  // Handle change rows per page
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Handle delete goal
  const handleDeleteClick = (goal: Goal) => {
    setSelectedGoal(goal);
    setDeleteDialogOpen(true);
  };
  
  const handleDeleteConfirm = async () => {
    if (selectedGoal) {
      try {
        await dispatch(deleteGoal(selectedGoal.id)).unwrap();
        dispatch(showSnackbar({
          message: 'Goal deleted successfully',
          severity: 'success',
        }));
        setDeleteDialogOpen(false);
        setSelectedGoal(null);
      } catch (error) {
        console.error('Failed to delete goal:', error);
      }
    }
  };
  
  // Handle menu open/close
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, goal: Goal) => {
    setAnchorEl(event.currentTarget);
    setSelectedGoal(goal);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  // Calculate goal progress
  const calculateProgress = (goal: Goal) => {
    return Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100);
  };
  
  // Get status for a goal based on progress and target date
  const getGoalStatus = (goal: Goal): 'on_track' | 'at_risk' | 'behind' | 'completed' => {
    const progress = calculateProgress(goal);
    const today = new Date();
    const targetDate = new Date(goal.targetDate);
    const daysRemaining = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const monthsRemaining = daysRemaining / 30;
    
    if (progress >= 100) return 'completed';
    
    const requiredMonthlyContribution = (goal.targetAmount - goal.currentAmount) / Math.max(1, monthsRemaining);
    const isOnTrack = goal.monthlyContribution >= requiredMonthlyContribution * 0.9;
    const isAtRisk = goal.monthlyContribution >= requiredMonthlyContribution * 0.7;
    
    if (isOnTrack) return 'on_track';
    if (isAtRisk) return 'at_risk';
    return 'behind';
  };
  
  // Filter and sort goals
  const filteredGoals = React.useMemo(() => {
    return goals.filter((goal) => {
      const matchesSearch = goal.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || getGoalStatus(goal) === statusFilter;
      const matchesPriority = priorityFilter === 'all' || goal.riskLevel === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [goals, searchTerm, statusFilter, priorityFilter]);
  
  const sortedGoals = React.useMemo(() => {
    return [...filteredGoals].sort((a, b) => {
      let comparison = 0;
      
      if (orderBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (orderBy === 'targetDate') {
        comparison = new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
      } else if (orderBy === 'targetAmount') {
        comparison = a.targetAmount - b.targetAmount;
      } else if (orderBy === 'progress') {
        comparison = calculateProgress(a) - calculateProgress(b);
      } else if (a[orderBy] < b[orderBy]) {
        comparison = -1;
      } else if (a[orderBy] > b[orderBy]) {
        comparison = 1;
      }
      
      return order === 'asc' ? comparison : -comparison;
    });
  }, [filteredGoals, orderBy, order]);
  
  // Get paginated goals
  const paginatedGoals = React.useMemo(() => {
    return sortedGoals.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [sortedGoals, page, rowsPerPage]);
  
  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_track':
        return 'success';
      case 'at_risk':
        return 'warning';
      case 'behind':
        return 'error';
      case 'completed':
        return 'info';
      default:
        return 'default';
    }
  };
  
  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };
  
  // Get status label
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'on_track':
        return 'On Track';
      case 'at_risk':
        return 'At Risk';
      case 'behind':
        return 'Behind';
      case 'completed':
        return 'Completed';
      default:
        return status
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
    }
  };
  
  // Handle search
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };
  
  // Handle filter change
  const handleFilterChange = (filter: string, value: string) => {
    if (filter === 'priority') {
      setPriorityFilter(value);
    } else if (filter === 'status') {
      setStatusFilter(value);
    }
    setPage(0);
  };
  
  // Handle action menu open/close
  const handleActionMenuOpen = (event: React.MouseEvent<HTMLElement>, goalId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedGoalId(goalId);
  };
  
  const handleActionMenuClose = () => {
    setAnchorEl(null);
    setSelectedGoalId(null);
  };
  
  // Handle edit goal
  const handleEditGoal = (goalId: string) => {
    navigate(`/goals/${goalId}/edit`);
    handleActionMenuClose();
  };
  
  // Handle delete goal
  const handleDeleteGoal = (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
      setSelectedGoal(goal);
      setDeleteDialogOpen(true);
    }
    handleActionMenuClose();
  };
  
  // Loading state
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }
  
  // Error state
  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load goals. Please try again later.
        </Alert>
        <Button 
          variant="contained" 
          color="primary"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </Box>
    );
  }
  
  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Financial Goals
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => navigate('/goals/new')}
        >
          New Goal
        </Button>
      </Box>
      
      {/* Filters and Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
          <TextField
            size="small"
            placeholder="Search goals..."
            value={searchTerm}
            onChange={handleSearch}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 250, flex: 1 }}
          />
          
          <Box display="flex" gap={1} flexWrap="wrap">
            <TextField
              select
              size="small"
              label="Priority"
              value={priorityFilter}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              sx={{ minWidth: 120 }}
            >
              <MenuItem value="all">All Priorities</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </TextField>
            
            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="on_track">On Track</MenuItem>
              <MenuItem value="at_risk">At Risk</MenuItem>
              <MenuItem value="behind">Behind</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </TextField>
          </Box>
        </Box>
      </Paper>
      
      {/* Goals Table */}
      <Paper sx={{ width: '100%', overflow: 'hidden', mb: 3 }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader aria-label="goals table">
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'name'}
                    direction={orderBy === 'name' ? order : 'asc'}
                    onClick={() => handleRequestSort('name')}
                  >
                    Goal Name
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel
                    active={orderBy === 'targetAmount'}
                    direction={orderBy === 'targetAmount' ? order : 'asc'}
                    onClick={() => handleRequestSort('targetAmount')}
                  >
                    Target Amount
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel
                    active={orderBy === 'currentAmount'}
                    direction={orderBy === 'currentAmount' ? order : 'asc'}
                    onClick={() => handleRequestSort('currentAmount')}
                  >
                    Saved
                  </TableSortLabel>
                </TableCell>
                <TableCell>Progress</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'priority'}
                    direction={orderBy === 'priority' ? order : 'asc'}
                    onClick={() => handleRequestSort('priority')}
                  >
                    Priority
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'status'}
                    direction={orderBy === 'status' ? order : 'asc'}
                    onClick={() => handleRequestSort('status')}
                  >
                    Status
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'targetDate'}
                    direction={orderBy === 'targetDate' ? order : 'asc'}
                    onClick={() => handleRequestSort('targetDate')}
                  >
                    Target Date
                  </TableSortLabel>
                </TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedGoals.length > 0 ? (
                paginatedGoals.map((goal) => {
                  const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
                  const progressColor = 
                    progress >= 100 ? 'success' :
                    progress >= 70 ? 'info' :
                    progress >= 40 ? 'warning' : 'error';
                  
                  return (
                    <TableRow 
                      key={goal.id}
                      hover
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      <TableCell component="th" scope="row">
                        <Typography 
                          component={Link} 
                          to={`/goals/${goal.id}`}
                          color="primary"
                          sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                        >
                          {goal.name}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{formatCurrency(goal.targetAmount)}</TableCell>
                      <TableCell align="right">
                        <Box display="flex" flexDirection="column">
                          <span>{formatCurrency(goal.currentAmount)}</span>
                          <Typography variant="caption" color="textSecondary">
                            {progress.toFixed(1)}% of target
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Box width="100%" mr={1}>
                            <LinearProgress 
                              variant="determinate" 
                              value={Math.min(progress, 100)} 
                              color={progressColor as any}
                              sx={{ height: 8, borderRadius: 4 }}
                            />
                          </Box>
                          <Typography variant="body2" color="textSecondary" minWidth={40}>
                            {Math.min(progress, 100)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}
                          color={getPriorityColor(goal.priority) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={getStatusLabel(goal.status)}
                          color={getStatusColor(goal.status) as any}
                          size="small"
                          variant={goal.status === 'completed' ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell>{formatDate(goal.targetDate)}</TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View">
                            <IconButton 
                              size="small" 
                              color="primary"
                              component={Link}
                              to={`/goals/${goal.id}`}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Actions">
                            <IconButton 
                              size="small"
                              onClick={(e) => handleActionMenuOpen(e, goal.id)}
                            >
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Box textAlign="center" py={2}>
                      <Typography variant="subtitle1" color="textSecondary" gutterBottom>
                        No goals found
                      </Typography>
                      <Typography variant="body2" color="textSecondary" paragraph>
                        {searchTerm || priorityFilter !== 'all' || statusFilter !== 'all' 
                          ? 'Try adjusting your search or filter criteria.' 
                          : 'Get started by creating your first financial goal.'}
                      </Typography>
                      {!searchTerm && priorityFilter === 'all' && statusFilter === 'all' && (
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<AddIcon />}
                          onClick={() => navigate('/goals/new')}
                        >
                          Create Goal
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredGoals.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
      
      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleActionMenuClose}
        onClick={handleActionMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => selectedGoalId && navigate(`/goals/${selectedGoalId}`)}>
          <VisibilityIcon fontSize="small" sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={() => selectedGoalId && handleEditGoal(selectedGoalId)}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => selectedGoalId && handleDeleteGoal(selectedGoalId)}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default GoalsPage;
