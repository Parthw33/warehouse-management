import React from 'react';
import LaborTable from './components/LaborTable';

// TODO: Replace with actual role-based access logic
const isAdmin = true; // Placeholder for admin check

const LaborInformationPage = () => {
  if (!isAdmin) {
    return <div>Access Denied. Admins only.</div>;
  }

  return (
    <div>
      <LaborTable />
    </div>
  );
};

export default LaborInformationPage;
