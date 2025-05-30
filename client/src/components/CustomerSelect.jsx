import React, { useState, useEffect } from 'react';
import { useCustomer } from '../context/CustomerContext';
import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box
} from '@mui/material';

const CustomerSelect = ({ value, onChange, error, helperText, disabled }) => {
  const { customers, loading, fetchCustomers } = useCustomer();
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    fetchCustomers(1, 10, inputValue);
  }, [inputValue]);

  return (
    <Autocomplete
      value={value}
      onChange={(event, newValue) => {
        onChange(newValue);
      }}
      inputValue={inputValue}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      options={customers}
      getOptionLabel={(option) =>
        option ? `${option.shopName} (${option.customerId})` : ''
      }
      isOptionEqualToValue={(option, value) => option._id === value._id}
      loading={loading}
      disabled={disabled}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Select Customer"
          error={error}
          helperText={helperText}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <React.Fragment>
                {loading ? (
                  <CircularProgress color="inherit" size={20} />
                ) : null}
                {params.InputProps.endAdornment}
              </React.Fragment>
            )
          }}
        />
      )}
      renderOption={(props, option) => {
        const { key, ...otherProps } = props;
        return (
          <Box component="li" key={key} {...otherProps}>
            <Box>
              <Box sx={{ fontWeight: 'bold' }}>{option.shopName}</Box>
              <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                {option.customerId} • {option.contactNumber1}
              </Box>
              <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                {option.address.city}, {option.address.state}
              </Box>
            </Box>
          </Box>
        );
      }}
    />
  );
};

export default CustomerSelect; 