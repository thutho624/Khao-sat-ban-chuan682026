import { useState, useEffect } from 'react';
import { checkBusinessHours } from '../lib/time';
import { BusinessHoursState } from '../types/feedback';

export function useBusinessHours() {
  const [businessState, setBusinessState] = useState<BusinessHoursState>(() => checkBusinessHours());
  const [bypassMode, setBypassMode] = useState<boolean>(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBusinessState(checkBusinessHours());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const isAllowedToSubmit = businessState.isBusinessHours || bypassMode;

  return {
    ...businessState,
    isAllowedToSubmit,
    bypassMode,
    setBypassMode,
  };
}
