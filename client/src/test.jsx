import { Button } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';

export const TestComponent = () => {
  return (
    <Button startIcon={<AddIcon />}>
      Test Button
    </Button>
  );
}; 