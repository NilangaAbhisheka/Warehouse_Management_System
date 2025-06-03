import React from 'react';
import { Container, Typography, Box, Grid, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import BusinessOverview from '../components/BusinessOverview';
import { Assessment } from '@mui/icons-material';

const BusinessOverviewPage = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Grid container justifyContent="space-between" alignItems="center" mb={3}>
          <Grid item>
            <Typography variant="h4" gutterBottom>
              Business Overview
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Key performance indicators and business metrics
            </Typography>
          </Grid>
          <Grid item>
            <Button
              component={Link}
              to="/business/financial-report"
              variant="contained"
              color="primary"
              startIcon={<Assessment />}
            >
              View Financial Report
            </Button>
          </Grid>
        </Grid>
        <BusinessOverview />
      </Box>
    </Container>
  );
};

export default BusinessOverviewPage; 