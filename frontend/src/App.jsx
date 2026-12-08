import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import OverviewDashboard from './components/OverviewDashboard/OverviewDashboard';
import ApiPlayground from './components/ApiPlayground/ApiPlayground';
import StudentManagement from './components/StudentManagement/StudentManagement';
import ServerMonitoring from './components/ServerMonitoring/ServerMonitoring';
import DeploymentInfo from './components/DeploymentInfo/DeploymentInfo';
import DemoMode from './components/DemoMode/DemoMode';
import {
  executeApiRequest,
  getStoredBaseUrl,
  setStoredBaseUrl,
} from './services/apiClient';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [baseUrl, setBaseUrl] = useState(getStoredBaseUrl);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);

  const [healthState, setHealthState] = useState({
    status: 'connecting',
    database: 'connecting',
    environment: '',
    uptime: null,
    responseTimeMs: null,
    lastChecked: null,
    error: null,
    rawPayload: null,
  });

  const [studentCount, setStudentCount] = useState(null);
  const [studentError, setStudentError] = useState(null);
  const [activityLog, setActivityLog] = useState([]);

  const appendActivity = useCallback((method, endpoint, result) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      method,
      endpoint,
      status: result.status,
      durationMs: result.durationMs,
      time: new Date().toLocaleTimeString(),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  const runTrackedRequest = useCallback(
    async ({ method = 'GET', endpoint = '/api/health', body = null }) => {
      const result = await executeApiRequest({ baseUrl, method, endpoint, body });
      appendActivity(method, endpoint, result);
      return result;
    },
    [baseUrl, appendActivity]
  );

  const checkHealthAndCounts = useCallback(async () => {
    setIsCheckingHealth(true);
    setHealthState((prev) => ({ ...prev, status: 'connecting', error: null }));

    const healthRes = await executeApiRequest({
      baseUrl,
      method: 'GET',
      endpoint: '/api/health',
    });
    appendActivity('GET', '/api/health', healthRes);

    if (healthRes.networkError || !healthRes.data) {
      setHealthState({
        status: 'offline',
        database: 'disconnected',
        environment: 'unavailable',
        uptime: null,
        responseTimeMs: null,
        lastChecked: new Date().toISOString(),
        error: healthRes.error,
        rawPayload: null,
      });
      setStudentCount(null);
      setStudentError('Backend server is offline');
      setIsCheckingHealth(false);
      return;
    }

    const payload = healthRes.data;
    const dbConnected = payload.database === 'connected';

    setHealthState({
      status: dbConnected ? 'online' : 'db_unavailable',
      database: payload.database || 'disconnected',
      environment: payload.environment || 'unknown',
      uptime: payload.uptime ?? null,
      responseTimeMs: healthRes.durationMs,
      lastChecked: new Date().toISOString(),
      error: dbConnected
        ? null
        : payload.databaseError || 'MongoDB database is not connected.',
      rawPayload: payload,
    });

    if (dbConnected) {
      const studentsRes = await executeApiRequest({
        baseUrl,
        method: 'GET',
        endpoint: '/api/students',
      });
      if (studentsRes.ok && Array.isArray(studentsRes.data?.data)) {
        setStudentCount(studentsRes.data.data.length);
        setStudentError(null);
      } else {
        setStudentCount(null);
        setStudentError(studentsRes.error || 'Could not fetch students');
      }
    } else {
      setStudentCount(null);
      setStudentError('Database unavailable');
    }

    setIsCheckingHealth(false);
  }, [baseUrl, appendActivity]);

  useEffect(() => {
    checkHealthAndCounts();
  }, [checkHealthAndCounts]);

  const handleUpdateBaseUrl = (newUrl) => {
    const cleaned = setStoredBaseUrl(newUrl);
    setBaseUrl(cleaned);
  };

  const handleStudentCountChange = useCallback((count, err) => {
    setStudentCount(count);
    setStudentError(err);
  }, []);

  return (
    <div className="app-shell">
      <Navbar
        baseUrl={baseUrl}
        onUpdateBaseUrl={handleUpdateBaseUrl}
        healthState={healthState}
        onRefreshHealth={checkHealthAndCounts}
        isCheckingHealth={isCheckingHealth}
      />

      <div className="app-body">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          environment={healthState.environment}
        />

        <main className="main-content">
          {activeTab === 'overview' && (
            <OverviewDashboard
              healthState={healthState}
              studentCount={studentCount}
              studentError={studentError}
              baseUrl={baseUrl}
              activityLog={activityLog}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'playground' && (
            <ApiPlayground
              baseUrl={baseUrl}
              onExecuteRequest={runTrackedRequest}
            />
          )}

          {activeTab === 'students' && (
            <StudentManagement
              onExecuteRequest={runTrackedRequest}
              onStudentCountChange={handleStudentCountChange}
            />
          )}

          {activeTab === 'monitoring' && (
            <ServerMonitoring
              healthState={healthState}
              onRefreshHealth={checkHealthAndCounts}
              isCheckingHealth={isCheckingHealth}
            />
          )}

          {activeTab === 'deployment' && (
            <DeploymentInfo
              baseUrl={baseUrl}
              onUpdateBaseUrl={handleUpdateBaseUrl}
              environment={healthState.environment}
            />
          )}

          {activeTab === 'demo' && (
            <DemoMode
              baseUrl={baseUrl}
              onExecuteRequest={runTrackedRequest}
              onUpdateBaseUrl={handleUpdateBaseUrl}
            />
          )}
        </main>
      </div>
    </div>
  );
}
