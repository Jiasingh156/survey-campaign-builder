import React from 'react';
import { CampaignProvider } from './context/CampaignContext';
import BuilderWorkspace from './components/layout/BuilderWorkspace';

export default function App() {
  return (
    <CampaignProvider>
      <BuilderWorkspace />
    </CampaignProvider>
  );
}
