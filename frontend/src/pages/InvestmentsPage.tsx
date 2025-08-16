import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchInvestments, 
  deleteInvestment, 
  syncInvestments, 
  selectInvestments, 
  selectInvestmentsLoading, 
  selectInvestmentsError,
  selectInvestmentPerformance,
  clearError
} from '../features/investments/investmentsSlice';
import { AppDispatch, RootState } from '../app/store';
import { Investment, InvestmentType } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { showSnackbar } from '../features/ui/snackbarSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  TableSortLabel,
  TablePagination,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  useMediaQuery,
  Avatar,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Grid,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  MoreVert as MoreVertIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  ShowChart as ShowChartIcon,
  Savings as SavingsIcon,
  CurrencyBitcoin as CryptoIcon,
} from '@mui/icons-material';
import { useGetInvestmentsQuery, useDeleteInvestmentMutation } from '../services/api';

// Mock data for investment performance (in a real app, this would come from the API)
const mockPerformanceData = {
  '1d': 0.5,
  '1w': 2.3,
  '1m': 5.8,
  '3m': 12.4,
  '1y': 28.7,
  all: 45.2,
};

const InvestmentsPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  // Redux state
  const investments = useSelector(selectInvestments);
  const loading = useSelector(selectInvestmentsLoading);
  const error = useSelector(selectInvestmentsError);
  const performance = useSelector(selectInvestmentPerformance);
  
  // Local state
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<'name' | 'value' | 'return'>('value');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<InvestmentType | 'all'>('all');
  const [selectedInvestment, setSelectedInvestment] = useState<Investment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [timeframe, setTimeframe] = useState<'1m' | '3m' | '1y' | 'all'>('1m');
  const [syncing, setSyncing] = useState(false);
  
  // Fetch investments on component mount
  useEffect(() => {
    dispatch(fetchInvestments());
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
  const handleRequestSort = (property: 'name' | 'value' | 'return') => {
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
  
  // Handle search
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };
  
  // Handle filter by type
  const handleFilterTypeChange = (event: any) => {
    setFilterType(event.target.value);
    setPage(0);
  };
  
  // Handle delete investment
  const handleDeleteClick = (investment: Investment) => {
    setSelectedInvestment(investment);
    setDeleteDialogOpen(true);
  };
  
  const handleDeleteConfirm = async () => {
    if (selectedInvestment) {
      try {
        await dispatch(deleteInvestment(selectedInvestment.id)).unwrap();
        dispatch(showSnackbar({
          message: 'Investment deleted successfully',
          severity: 'success',
        }));
        setDeleteDialogOpen(false);
        setSelectedInvestment(null);
      } catch (error) {
        console.error('Failed to delete investment:', error);
      }
    }
  };
  
  // Handle sync investments
  const handleSyncInvestments = async () => {
    try {
      setSyncing(true);
      await dispatch(syncInvestments()).unwrap();
      dispatch(showSnackbar({
        message: 'Investments synced successfully',
        severity: 'success',
      }));
    } catch (error) {
      console.error('Failed to sync investments:', error);
    } finally {
      setSyncing(false);
    }
  };
  
  // Filter and sort investments
  const filteredInvestments = investments.filter((investment) => {
    const matchesSearch = investment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (investment.metadata?.code?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || investment.type === filterType;
    return matchesSearch && matchesType;
  });
  
  const sortedInvestments = [...filteredInvestments].sort((a, b) => {
    let comparison = 0;
    
    if (orderBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (orderBy === 'value') {
      comparison = (a.currentValue || 0) - (b.currentValue || 0);
    } else if (orderBy === 'return') {
      const returnA = (a.returns || 0) / (a.amount || 1) * 100;
      const returnB = (b.returns || 0) / (b.amount || 1) * 100;
      comparison = returnA - returnB;
    }
    
    return order === 'asc' ? comparison : -comparison;
  });
  
  // Pagination
  const paginatedInvestments = sortedInvestments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  
  // Get total portfolio value
  const totalPortfolioValue = investments.reduce((sum, inv) => sum + (inv.currentValue || 0), 0);
  const totalInvested = investments.reduce((sum, inv) => sum + (inv.amount || 0), 0);
  const totalReturns = totalPortfolioValue - totalInvested;
  const totalReturnPercentage = (totalReturns / totalInvested) * 100 || 0;
  
  // Get investment type icon
  const getInvestmentTypeIcon = (type: InvestmentType) => {
    switch (type) {
      case 'mutual_fund':
        return <ShowChartIcon />;
      case 'stocks':
        return <TrendingUpIcon />;
      case 'fixed_deposit':
      case 'ppf':
      case 'nps':
        return <SavingsIcon />;
      case 'crypto':
        return <CryptoIcon />;
      case 'bonds':
      case 'etf':
      case 'gold':
        return <AccountBalanceIcon />;
      default:
        return <AccountBalanceIcon />;
    }
  };
  
  // Get investment type label
  const getInvestmentTypeLabel = (type: InvestmentType) => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };
  
  // Get performance for the selected timeframe
  const getTimeframePerformance = () => {
    if (!performance) return 0;
    
    switch (timeframe) {
      case '1m':
        return performance.return1m || 0;
      case '3m':
        return performance.return3m || 0;
      case '1y':
        return performance.return1y || 0;
      case 'all':
        return performance.returnAllTime || 0;
      default:
        return 0;
    }
  };
  
  // Get investment color based on performance
  const getPerformanceColor = (value: number) => {
    if (value > 0) return 'success.main';
    if (value < 0) return 'error.main';
    return 'text.secondary';
  };
  
  // Get performance for the selected timeframe
  const getPerformance = (investment: Investment) => {
    // In a real app, this would come from the API
    const baseReturn = (investment.current_value - investment.amount_invested) / investment.amount_invested * 100;
    const multiplier = {
      '1m': 0.2,
      '3m': 0.5,
      '1y': 1.2,
      'all': 2.0,
    }[timeframe];
    
    return baseReturn * multiplier;
  };
  
  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight="bold">
            My Investments
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Track and manage your investment portfolio
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/investments/new')}
          size={isMobile ? 'medium' : 'large'}
        >
          Add Investment
        </Button>
      </Box>
      
      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">Total Portfolio Value</Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {formatCurrency(totalPortfolioValue)}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.light', width: 48, height: 48 }}>
                  <AccountBalanceIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">Total Returns</Typography>
                  <Box display="flex" alignItems="center">
                    <Typography variant="h5" fontWeight="bold" mr={1}>
                      {formatCurrency(totalPortfolioValue - investments.reduce((sum: number, inv: Investment) => sum + inv.amount_invested, 0))}
                    </Typography>
                    <Chip 
                      label={formatPercentage((totalPortfolioValue / investments.reduce((sum: number, inv: Investment) => sum + inv.amount_invested, 1) - 1) * 100)} 
                      size="small" 
                      color={totalPortfolioValue >= investments.reduce((sum: number, inv: Investment) => sum + inv.amount_invested, 1) ? 'success' : 'error'}
                      sx={{ height: 20, fontSize: '0.7rem' }}
                    />
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'success.light', width: 48, height: 48, color: 'success.contrastText' }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">Total Investments</Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {investments.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    across {new Set(investments.map((inv: Investment) => inv.investment_type)).size} categories
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'info.light', width: 48, height: 48, color: 'info.contrastText' }}>
                  <ShowChartIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Filters and Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
            <TextField
              placeholder="Search investments..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={handleSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 250, flexGrow: 1 }}
            />
            
            <FormControl variant="outlined" size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="investment-type-filter-label">Investment Type</InputLabel>
              <Select
                labelId="investment-type-filter-label"
                id="investment-type-filter"
                value={filterType}
                onChange={handleFilterTypeChange}
                label="Investment Type"
              >
                <MenuItem value="all">All Types</MenuItem>
                {Object.values(InvestmentType).map((type) => (
                  <MenuItem key={type} value={type}>
                    {getInvestmentTypeLabel(type)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <FormControl variant="outlined" size="small" sx={{ minWidth: 120 }}>
              <InputLabel id="timeframe-filter-label">Timeframe</InputLabel>
              <Select
                labelId="timeframe-filter-label"
                id="timeframe-filter"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as any)}
                label="Timeframe"
              >
                <MenuItem value="1m">1 Month</MenuItem>
                <MenuItem value="3m">3 Months</MenuItem>
                <MenuItem value="1y">1 Year</MenuItem>
                <MenuItem value="all">All Time</MenuItem>
              </Select>
            </FormControl>
            
            <Tooltip title="More filters">
              <IconButton>
                <FilterListIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>
      
      {/* Investments Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <TableSortLabel
                      active={orderBy === 'name'}
                      direction={orderBy === 'name' ? order : 'asc'}
                      onClick={() => handleRequestSort('name')}
                    >
                      Investment
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={orderBy === 'value'}
                      direction={orderBy === 'value' ? order : 'desc'}
                      onClick={() => handleRequestSort('value')}
                    >
                      Current Value
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={orderBy === 'return'}
                      direction={orderBy === 'return' ? order : 'desc'}
                      onClick={() => handleRequestSort('return')}
                    >
                      Returns ({timeframe === '1m' ? '1M' : timeframe === '3m' ? '3M' : timeframe === '1y' ? '1Y' : 'All'})
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">Allocation</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <CircularProgress />
                      <Typography variant="body2" color="text.secondary" mt={1}>
                        Loading investments...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : paginatedInvestments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Box sx={{ maxWidth: 300, mx: 'auto' }}>
                        <AccountBalanceIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                        <Typography variant="h6" gutterBottom>
                          No investments found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" mb={2}>
                          {searchTerm || filterType !== 'all' 
                            ? 'Try adjusting your search or filter criteria.'
                            : 'Get started by adding your first investment.'}
                        </Typography>
                        <Button 
                          variant="contained" 
                          startIcon={<AddIcon />}
                          onClick={() => navigate('/investments/new')}
                        >
                          Add Investment
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedInvestments.map((investment: Investment) => {
                    const performance = getPerformance(investment);
                    const allocation = (investment.current_value / totalPortfolioValue) * 100;
                    
                    return (
                      <TableRow 
                        key={investment.id}
                        hover
                        sx={{ '&:last-child td, &:last-child th': { border: 0 }, cursor: 'pointer' }}
                        onClick={() => navigate(`/investments/${investment.id}`)}
                      >
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <Avatar 
                              sx={{ 
                                bgcolor: 'primary.light', 
                                color: 'primary.contrastText',
                                width: 40, 
                                height: 40,
                                mr: 2
                              }}
                            >
                              {getInvestmentTypeIcon(investment.investment_type)}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2">{investment.name}</Typography>
                              <Box display="flex" alignItems="center" mt={0.5}>
                                <Chip 
                                  label={getInvestmentTypeLabel(investment.investment_type)}
                                  size="small"
                                  variant="outlined"
                                  sx={{ height: 20, fontSize: '0.7rem' }}
                                />
                                <Typography variant="caption" color="text.secondary" ml={1}>
                                  {investment.code}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="subtitle2">
                            {formatCurrency(investment.current_value)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {investment.units.toFixed(2)} units
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box display="flex" alignItems="center" justifyContent="flex-end">
                            {performance >= 0 ? (
                              <TrendingUpIcon sx={{ color: getPerformanceColor(performance), fontSize: 18, mr: 0.5 }} />
                            ) : (
                              <TrendingDownIcon sx={{ color: getPerformanceColor(performance), fontSize: 18, mr: 0.5 }} />
                            )}
                            <Typography 
                              variant="subtitle2" 
                              color={getPerformanceColor(performance)}
                            >
                              {formatPercentage(performance)}
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {formatCurrency(investment.current_value - investment.amount_invested)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Box display="flex" alignItems="center" justifyContent="flex-end">
                            <Box width={100} mr={1}>
                              <LinearProgress 
                                variant="determinate" 
                                value={Math.min(allocation, 100)} 
                                color={allocation > 10 ? 'primary' : 'secondary'}
                                sx={{ height: 8, borderRadius: 4 }}
                              />
                            </Box>
                            <Typography variant="body2" sx={{ minWidth: 45 }}>
                              {allocation.toFixed(1)}%
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton 
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Handle action menu
                            }}
                          >
                            <MoreVertIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
          
          {!isLoading && paginatedInvestments.length > 0 && (
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredInvestments.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ borderTop: `1px solid ${theme.palette.divider}` }}
            />
          )}
        </CardContent>
      </Card>
      
      {/* Performance Chart Section */}
      <Box mt={4}>
        <Typography variant="h6" gutterBottom>
          Performance Overview
        </Typography>
        <Card>
          <CardContent>
            <Box height={300}>
              {/* In a real app, this would be an interactive chart */}
              <Box 
                display="flex" 
                alignItems="center" 
                justifyContent="center" 
                height="100%"
                bgcolor="action.hover"
                borderRadius={1}
              >
                <Typography color="text.secondary">
                  Performance chart will be displayed here
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Delete Investment?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete {selectedInvestment?.name}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="primary">
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            variant="contained"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InvestmentsPage;
