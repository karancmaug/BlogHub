import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Stack,
  Divider,
  CircularProgress,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import PhoneIcon from '@mui/icons-material/Phone';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import api from '../services/api';

const contactSchema = yup.object({
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Name is required'),
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  subject: yup.string().min(3, 'Subject must be at least 3 characters').required('Subject is required'),
  message: yup.string().min(10, 'Message must be at least 10 characters').required('Message is required'),
});

type ContactFormData = yup.InferType<typeof contactSchema>;

export default function ContactUsPage(): React.JSX.Element {
  const [loading, setLoading] = useState<boolean>(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: yupResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setLoading(true);
    try {
      await api.post('/posts/contact', data);
      toast.success('Thank you! Your message has been submitted to our support team.');
      reset();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to send message. Please try again.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="min-h-screen py-16 bg-[#FAF7F2]">
      <Container maxWidth="lg">

        <Box className="text-center mb-12">
          <Typography variant="overline" sx={{ color: '#EA580C', fontWeight: 800, letterSpacing: 2 }}>
            GET IN TOUCH
          </Typography>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mt: 1, mb: 2, color: '#111317' }}>
            Contact Us
          </Typography>
          <Typography variant="body1" sx={{ color: '#605B54', maxWidth: '36rem', mx: 'auto', fontSize: '1.1rem' }}>
            Have questions, feedback, or need assistance? Fill out the form below or reach out to our team directly.
          </Typography>
        </Box>

        <Grid container spacing={4}>

          <Grid size={{ xs: 12, md: 5 }}>
            <Paper elevation={0} sx={{ p: { xs: 4, sm: 5 }, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, color: '#111317' }}>
                  Contact Information
                </Typography>
                <Typography variant="body2" sx={{ color: '#605B54', mb: 4 }}>
                  Fill up the form and our administrative and support team will get back to you within 24 hours.
                </Typography>

                <Stack spacing={3}>
                  <Box className="flex items-start gap-4">
                    <Box sx={{ p: 1.5, bgcolor: '#FFF4ED', color: '#EA580C', borderRadius: 2 }}>
                      <EmailIcon />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111317' }}>
                        Email
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        support@bloghub.com
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        admin@bloghub.com
                      </Typography>
                    </Box>
                  </Box>

                  <Box className="flex items-start gap-4">
                    <Box sx={{ p: 1.5, bgcolor: '#FFF4ED', color: '#EA580C', borderRadius: 2 }}>
                      <PhoneIcon />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111317' }}>
                        Phone
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        +1 (555) 234-5678
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        Mon-Fri from 9am to 6pm EST
                      </Typography>
                    </Box>
                  </Box>

                  <Box className="flex items-start gap-4">
                    <Box sx={{ p: 1.5, bgcolor: '#FFF4ED', color: '#EA580C', borderRadius: 2 }}>
                      <LocationOnIcon />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111317' }}>
                        Office
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        100 Tech Innovation Blvd, Suite 400
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        San Francisco, CA 94107
                      </Typography>
                    </Box>
                  </Box>

                  <Box className="flex items-start gap-4">
                    <Box sx={{ p: 1.5, bgcolor: '#FFF4ED', color: '#EA580C', borderRadius: 2 }}>
                      <AccessTimeFilledIcon />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111317' }}>
                        Operating Hours
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#605B54' }}>
                        Monday - Friday: 9:00 AM - 6:00 PM
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Box>

              <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #EFE8DE' }}>
                <Typography variant="caption" sx={{ color: '#888277' }}>
                  Customer satisfaction is our utmost priority. We look forward to connecting with you!
                </Typography>
              </Box>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Paper elevation={0} sx={{ p: { xs: 4, sm: 5 }, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #EFE8DE' }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#111317', mb: 1 }}>
                Send us a Message
              </Typography>
              <Typography variant="body2" sx={{ color: '#605B54', mb: 3 }}>
                All fields marked with an asterisk (*) are required.
              </Typography>

              <Divider sx={{ mb: 4, borderColor: '#EBE4D8' }} />

              <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="name"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          required
                          fullWidth
                          label="Your Name"
                          placeholder="John Doe"
                          error={Boolean(errors.name)}
                          helperText={errors.name?.message}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          required
                          fullWidth
                          type="email"
                          label="Your Email"
                          placeholder="john@example.com"
                          error={Boolean(errors.email)}
                          helperText={errors.email?.message}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name="subject"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          required
                          fullWidth
                          label="Subject"
                          placeholder="Feedback regarding platform features..."
                          error={Boolean(errors.subject)}
                          helperText={errors.subject?.message}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name="message"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          required
                          fullWidth
                          multiline
                          rows={6}
                          label="Message"
                          placeholder="Write your detailed query or message here..."
                          error={Boolean(errors.message)}
                          helperText={errors.message?.message}
                        />
                      )}
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={loading}
                      endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                      sx={{
                        bgcolor: '#EA580C',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        py: 1.5,
                        px: 4,
                        boxShadow: '0 4px 14px rgba(234, 88, 12, 0.3)',
                        '&:hover': { bgcolor: '#C2410C' },
                      }}
                    >
                      {loading ? 'Sending...' : 'Send Message'}
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
