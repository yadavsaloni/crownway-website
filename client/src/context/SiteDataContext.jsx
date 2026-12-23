import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const SiteDataContext = createContext(null);

export function SiteDataProvider({ children }) {
  const [siteData, setSiteData] = useState({
    settings: null,
    services: [],
    faqs: [],
    testimonials: [],
    featuredJobs: [],
    companyDocuments: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshSiteData = useCallback(async () => {
    try {
      const { data } = await api.get('/public/site-data');
      setSiteData(data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load website data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider value={{ ...siteData, loading, error, refreshSiteData }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}
