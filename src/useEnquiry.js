import { useState } from 'react';

const emptyEnquiry = { name: '', mobile: '', from: '', to: '', shifting: '', date: '', notes: '' };

// Shared so route forms, services, cities and areas can prefill the enquiry.
export default function useEnquiry(initial) {
  const [enquiry, setEnquiry] = useState({ ...emptyEnquiry, ...initial });
  const update = (changes) => setEnquiry((current) => ({ ...current, ...changes }));
  const goToEnquiry = () => {
    document.getElementById('enquiry').scrollIntoView();
    document.getElementById('name').focus({ preventScroll: true });
  };
  const startEnquiry = (changes) => {
    update(changes);
    goToEnquiry();
  };
  return { enquiry, update, goToEnquiry, startEnquiry };
}
