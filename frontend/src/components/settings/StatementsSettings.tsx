import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Box,
  Typography,
  Divider,
  Button,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  AlertTitle,
  Collapse,
  useMediaQuery,
  Grid,
  Chip,
  InputAdornment,
} from '@mui/material';
import {
  Description as DescriptionIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  FilterList as FilterListIcon,
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  FileDownload as FileDownloadIcon,
  Receipt as ReceiptIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as AccountBalanceIcon,
  AttachMoney as AttachMoneyIcon,
} from '@mui/icons-material';

// Types
interface Statement {
  id: string;
  type: 'account' | 'tax' | 'transaction' | 'portfolio';
  period: string;
  date: Date;
  status: 'available' | 'pending' | 'failed';
  fileUrl?: string;
  fileSize?: string;
  fileType: 'pdf' | 'csv' | 'excel';
}

interface StatementsSettingsProps {
  onSave?: () => void;
}

// Mock statements data
const mockStatements: Statement[] = [
  {
    id: 'STMT-2025-02',
    type: 'account',
    period: 'February 2025',
    date: new Date('2025-03-05'),
    status: 'available',
    fileUrl: '#',
    fileSize: '1.2 MB',
    fileType: 'pdf',
  },
  {
    id: 'STMT-2025-01',
    type: 'account',
    period: 'January 2025',
    date: new Date('2025-02-05'),
    status: 'available',
    fileUrl: '#',
    fileSize: '1.1 MB',
    fileType: 'pdf',
  },
  {
    id: 'STMT-2024-12',
    type: 'account',
    period: 'December 2024',
    date: new Date('2025-01-05'),
    status: 'available',
    fileUrl: '#',
    fileSize: '1.0 MB',
    fileType: 'pdf',
  },
  {
    id: 'TAX-2024',
    type: 'tax',
    period: 'Financial Year 2023-24',
    date: new Date('2024-06-30'),
    status: 'available',
    fileUrl: '#',
    fileSize: '2.5 MB',
    fileType: 'pdf',
  },
  {
    id: 'TRANS-2025-Q1',
    type: 'transaction',
    period: 'Q1 2025',
    date: new Date('2025-04-01'),
    status: 'pending',
    fileType: 'csv',
  },
  {
    id: 'PORTFOLIO-2025-02',
    type: 'portfolio',
    period: 'February 2025',
    date: new Date('2025-03-01'),
    status: 'available',
    fileUrl: '#',
    fileSize: '0.8 MB',
    fileType: 'pdf',
  },
];

const StatementsSettings: React.FC<StatementsSettingsProps> = ({ onSave }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [orderBy, setOrderBy] = useState<keyof Statement>('date');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<number | null>(new Date().getFullYear());
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Handle sort
  const handleRequestSort = (property: keyof Statement) => {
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

  // Filter statements
  const filteredStatements = mockStatements.filter((statement) => {
    const matchesType = selectedType === 'all' || statement.type === selectedType;
    const matchesYear = !selectedYear || new Date(statement.date).getFullYear() === selectedYear;
    const matchesSearch = statement.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         statement.period.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesType && matchesYear && matchesSearch;
  });

  // Sort statements
  const sortedStatements = [...filteredStatements].sort((a, b) => {
    if (a[orderBy] < b[orderBy]) {
      return order === 'asc' ? -1 : 1;
    }
    if (a[orderBy] > b[orderBy]) {
      return order === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Pagination
  const paginatedStatements = sortedStatements.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Get statement type details
  const getStatementTypeDetails = (type: string) => {
    switch (type) {
      case 'account':
        return { label: 'Account Statement', icon: <ReceiptIcon />, color: 'primary' };
      case 'tax':
        return { label: 'Tax Document', icon: <DescriptionIcon />, color: 'secondary' };
      case 'transaction':
        return { label: 'Transaction History', icon: <CreditCardIcon />, color: 'success' };
      case 'portfolio':
        return { label: 'Portfolio Summary', icon: <AccountBalanceIcon />, color: 'info' };
      default:
        return { label: 'Document', icon: <DescriptionIcon />, color: 'default' };
    }
  };

  // Get status chip
  const getStatusChip = (status: string) => {
    switch (status) {
      case 'available':
        return <Chip label="Available" color="success" size="small" variant="outlined" />;
      case 'pending':
        return <Chip label="Generating" color="warning" size="small" variant="outlined" />;
      case 'failed':
        return <Chip label="Failed" color="error" size="small" variant="outlined" />;
      default:
        return <Chip label={status} size="small" variant="outlined" />;
    }
  };

  // Handle generate statement
  const handleGenerateStatement = () => {
    setIsGenerating(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsGenerating(false);
      setShowSuccess(true);
      if (onSave) onSave();
      
      // Hide success message after 5 seconds
      setTimeout(() => setShowSuccess(false), 5000);
    }, 2000);
  };

  // Handle download
  const handleDownload = (statement: Statement) => {
    console.log('Downloading statement:', statement.id);
    // In a real app, this would trigger a download
  };

  // Available years for filter
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <Box>
      <Collapse in={showSuccess}>
        <Alert
          severity="success"
          sx={{ mb: 3 }}
          onClose={() => setShowSuccess(false)}
        >
          <AlertTitle>Statement Generated</AlertTitle>
          Your statement is being prepared. You'll receive a notification when it's ready to download.
        </Alert>
      </Collapse>

      {/* Header and Actions */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Typography variant="h5">Account Statements</Typography>
        <Box display="flex" gap={1} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Filters'}
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={isGenerating ? <CircularProgress size={20} color="inherit" /> : <FileDownloadIcon />}
            onClick={handleGenerateStatement}
            disabled={isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Generate Statement'}
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Collapse in={showFilters}>
        <Paper elevation={0} sx={{ p: 2, mb: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search statements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as string)}
                  label="Type"
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="account">Account Statements</MenuItem>
                  <MenuItem value="tax">Tax Documents</MenuItem>
                  <MenuItem value="transaction">Transaction History</MenuItem>
                  <MenuItem value="portfolio">Portfolio Summary</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    views={['year']}
                    label="Year"
                    value={selectedYear}
                    onChange={(newValue) => setSelectedYear(newValue?.getFullYear() || null)}
                    renderInput={(params) => <TextField {...params} size="small" />}
                  />
                </LocalizationProvider>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3} display="flex" justifyContent="flex-end">
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => {
                  setSelectedType('all');
                  setSelectedYear(new Date().getFullYear());
                  setSearchTerm('');
                }}
              >
                Reset Filters
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Collapse>

      {/* Statements Table */}
      <Paper elevation={0} sx={{ width: '100%', mb: 2, border: `1px solid ${theme.palette.divider}`, borderRadius: 1, overflow: 'hidden' }}>
        <TableContainer>
          <Table size={isMobile ? 'small' : 'medium'}>
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'type'}
                    direction={orderBy === 'type' ? order : 'asc'}
                    onClick={() => handleRequestSort('type')}
                  >
                    Type
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'period'}
                    direction={orderBy === 'period' ? order : 'asc'}
                    onClick={() => handleRequestSort('period')}
                  >
                    Period
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'date'}
                    direction={orderBy === 'date' ? order : 'desc'}
                    onClick={() => handleRequestSort('date')}
                  >
                    Generated On
                  </TableSortLabel>
                </TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedStatements.length > 0 ? (
                paginatedStatements.map((statement) => {
                  const typeDetails = getStatementTypeDetails(statement.type);
                  
                  return (
                    <TableRow hover key={statement.id}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Box sx={{ color: `${typeDetails.color}.main` }}>
                            {typeDetails.icon}
                          </Box>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {typeDetails.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {statement.id}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{statement.period}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {statement.fileType.toUpperCase()}
                          {statement.fileSize && ` • ${statement.fileSize}`}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {statement.date.toLocaleDateString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {statement.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {getStatusChip(statement.status)}
                      </TableCell>
                      <TableCell align="right">
                        {statement.status === 'available' ? (
                          <Tooltip title="Download">
                            <IconButton 
                              size="small" 
                              onClick={() => handleDownload(statement)}
                              color="primary"
                            >
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          <Tooltip title="Generating...">
                            <span>
                              <IconButton size="small" disabled>
                                <CircularProgress size={20} />
                              </IconButton>
                            </span>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <DescriptionIcon color="action" sx={{ fontSize: 48, mb: 1 }} />
                    <Typography variant="subtitle1" gutterBottom>
                      No statements found
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto' }}>
                      No statements match your current filters. Try adjusting your search or generate a new statement.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* Pagination */}
        {filteredStatements.length > 0 && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredStatements.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        )}
      </Paper>

      {/* Information Alert */}
      <Alert severity="info" sx={{ mt: 3 }}>
        <AlertTitle>Need help with your statements?</AlertTitle>
        <Typography variant="body2" component="div">
          Your statements are available for download for up to 7 years. For older statements, please contact our support team.
        </Typography>
        <Button
          variant="text"
          size="small"
          color="info"
          startIcon={<HelpIcon />}
          sx={{ mt: 1 }}
        >
          Learn more about statements
        </Button>
      </Alert>
    </Box>
  );
};

export default StatementsSettings;
