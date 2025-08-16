import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box, Typography, Divider, Button, TextField, FormControl, InputLabel,
  OutlinedInput, InputAdornment, IconButton, Paper, Grid, List, ListItem,
  ListItemIcon, ListItemText, Accordion, AccordionSummary, AccordionDetails,
  Link, Alert, AlertTitle, Collapse, CircularProgress, Card, CardContent,
  Chip, Avatar, ListItemAvatar, useMediaQuery
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon, Email as EmailIcon, Phone as PhoneIcon,
  Chat as ChatIcon, Help as HelpIcon, Article as ArticleIcon,
  VideoLibrary as VideoLibraryIcon, Security as SecurityIcon, Send as SendIcon,
  Business as BusinessIcon, Language as LanguageIcon, Search as SearchIcon
} from '@mui/icons-material';

// Types
interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

interface ContactMethod {
  type: string;
  value: string;
  icon: React.ReactNode;
  description: string;
}

interface HelpSupportProps {
  onSave?: () => void;
}

// FAQ data
const faqData: FAQItem[] = [
  {
    question: 'How do I reset my password?',
    answer: 'Go to the Security tab in your account settings and click on "Change Password".',
    category: 'Account',
  },
  {
    question: 'How do I enable two-factor authentication?',
    answer: 'Navigate to the Security tab and toggle on the Two-Factor Authentication option.',
    category: 'Security',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept credit/debit cards, UPI, and net banking.',
    category: 'Billing',
  },
  {
    question: 'How do I contact customer support?',
    answer: 'Email us at support@fintechapp.com or call +91 1234567890.',
    category: 'Support',
  },
];

// Contact methods
const contactMethods: ContactMethod[] = [
  {
    type: 'Email',
    value: 'support@fintechapp.com',
    icon: <EmailIcon color="primary" />,
    description: 'Get a response within 24 hours',
  },
  {
    type: 'Phone',
    value: '+91 12345 67890',
    icon: <PhoneIcon color="primary" />,
    description: '24/7 support available',
  },
  {
    type: 'Live Chat',
    value: 'Start Chat',
    icon: <ChatIcon color="primary" />,
    description: 'Chat with our support team',
  },
];

const HelpSupport: React.FC<HelpSupportProps> = ({ onSave }) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState<string | false>(false);
  const [messageSent, setMessageSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Formik for contact form
  const contactFormik = useFormik({
    initialValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      subject: Yup.string().required('Subject is required'),
      message: Yup.string().required('Message is required'),
    }),
    onSubmit: async (values, { resetForm }) => {
      setIsSubmitting(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('Contact form submitted:', values);
        setMessageSent(true);
        resetForm();
        if (onSave) onSave();
        setTimeout(() => setMessageSent(false), 5000);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  return (
    <Box>
      <Collapse in={messageSent}>
        <Alert severity="success" onClose={() => setMessageSent(false)} sx={{ mb: 3 }}>
          <AlertTitle>Message Sent</AlertTitle>
          We'll get back to you soon!
        </Alert>
      </Collapse>

      {/* Search Section */}
      <Paper elevation={0} sx={{ p: 4, mb: 4, bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h4" gutterBottom>How can we help?</Typography>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search help articles..."
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 1,
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'transparent' },
              '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.23)' },
              '&.Mui-focused fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* FAQ Section */}
      <Box mb={6}>
        <Typography variant="h5" gutterBottom>FAQs</Typography>
        <Divider sx={{ mb: 3 }} />
        
        <Paper elevation={0} sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
          {faqData.map((faq, index) => (
            <Accordion 
              key={index} 
              expanded={expanded === `panel${index}`} 
              onChange={handleAccordionChange(`panel${index}`)}
              elevation={0}
              sx={{
                '&:not(:last-child)': { borderBottom: `1px solid ${theme.palette.divider}` },
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontWeight: 'medium' }}>{faq.question}</Typography>
                <Chip 
                  label={faq.category} 
                  size="small" 
                  color="primary" 
                  variant="outlined"
                  sx={{ ml: 2, height: 20, fontSize: '0.7rem' }}
                />
              </AccordionSummary>
              <AccordionDetails>
                <Typography color="text.secondary">{faq.answer}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Paper>
      </Box>

      {/* Contact Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="h5" gutterBottom>Contact Us</Typography>
          <Divider sx={{ mb: 3 }} />
          
          <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
            <form onSubmit={contactFormik.handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="name"
                    label="Your Name"
                    value={contactFormik.values.name}
                    onChange={contactFormik.handleChange}
                    onBlur={contactFormik.handleBlur}
                    error={contactFormik.touched.name && Boolean(contactFormik.errors.name)}
                    helperText={contactFormik.touched.name && contactFormik.errors.name}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="email"
                    label="Email"
                    type="email"
                    value={contactFormik.values.email}
                    onChange={contactFormik.handleChange}
                    onBlur={contactFormik.handleBlur}
                    error={contactFormik.touched.email && Boolean(contactFormik.errors.email)}
                    helperText={contactFormik.touched.email && contactFormik.errors.email}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="subject"
                    label="Subject"
                    value={contactFormik.values.subject}
                    onChange={contactFormik.handleChange}
                    onBlur={contactFormik.handleBlur}
                    error={contactFormik.touched.subject && Boolean(contactFormik.errors.subject)}
                    helperText={contactFormik.touched.subject && contactFormik.errors.subject}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="message"
                    label="Message"
                    multiline
                    rows={4}
                    value={contactFormik.values.message}
                    onChange={contactFormik.handleChange}
                    onBlur={contactFormik.handleBlur}
                    error={contactFormik.touched.message && Boolean(contactFormik.errors.message)}
                    helperText={contactFormik.touched.message && contactFormik.errors.message}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={isSubmitting || !contactFormik.isValid || !contactFormik.dirty}
                    startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Typography variant="h5" gutterBottom>Other Ways to Reach Us</Typography>
          <Divider sx={{ mb: 3 }} />
          
          <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
            <List>
              {contactMethods.map((method, index) => (
                <ListItem key={index} sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'white' }}>
                      {method.icon}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary={method.type} 
                    secondary={
                      <>
                        <Typography component="span" variant="body2" color="text.primary" display="block">
                          {method.value}
                        </Typography>
                        {method.description}
                      </>
                    }
                  />
                </ListItem>
              ))}
            </List>
            
            <Box mt={4}>
              <Typography variant="subtitle2" gutterBottom>Our Office</Typography>
              <Box display="flex" alignItems="center" mb={1}>
                <BusinessIcon color="action" sx={{ mr: 1 }} />
                <Typography variant="body2">
                  123 Finance Street, Mumbai, India
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <LanguageIcon color="action" sx={{ mr: 1 }} />
                <Typography variant="body2">
                  <Link href="https://www.fintechapp.com" target="_blank" rel="noopener">
                    www.fintechapp.com
                  </Link>
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HelpSupport;
