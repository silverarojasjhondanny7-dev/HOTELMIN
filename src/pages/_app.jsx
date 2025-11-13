// src/pages/_app.js
import Head from 'next/head';
import '@/styles/globals.css';
import 'bootstrap/dist/css/bootstrap.min.css';

import { AuthProvider, useAuth } from '@/context/AuthContext';

function AppWrapper({ Component, pageProps }) {
  return (
    <>
      <Head>
        <link rel="icon" href="/hotel.svg" />
        <title>Hotel</title>
      </Head>
      <AuthProvider>
          <AppContent Component={Component} pageProps={pageProps} />
      </AuthProvider>
    </>
  );
}

function AppContent({ Component, pageProps }) {
  const { loading } = useAuth();
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }
  
  return <Component {...pageProps} />;
}

export default AppWrapper;