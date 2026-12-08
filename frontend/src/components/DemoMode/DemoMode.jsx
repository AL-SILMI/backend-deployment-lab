import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  AlertCircle,
  Terminal,
  Globe,
  RotateCcw,
} from 'lucide-react';
import { executeApiRequest } from '../../services/apiClient';
import './DemoMode.css';

export default function DemoMode({ baseUrl, onExecuteRequest, onUpdateBaseUrl }) {
  const [stepResults, setStepResults] = useState({});
  const [demoStudentId, setDemoStudentId] = useState(null);
  const [prodUrl, setProdUrl] = useState('https://your-backend.onrender.com');
  const [runningStep, setRunningStep] = useState(null);

  const recordStep = (stepNum, result) => {
    setStepResults((prev) => ({
      ...prev,
      [stepNum]: result,
    }));
  };

  const runStep = async (stepNum, action) => {
    setRunningStep(stepNum);
    try {
      await action();
    } finally {
      setRunningStep(null);
    }
  };

  const handleStep1Verify = () =>
    runStep(1, async () => {
      const res = await onExecuteRequest({ method: 'GET', endpoint: '/' });
      recordStep(1, res);
    });

  const handleStep2Health = () =>
    runStep(2, async () => {
      const res = await onExecuteRequest({ method: 'GET', endpoint: '/api/health' });
      recordStep(2, res);
    });

  const handleStep3Create = () =>
    runStep(3, async () => {
      const uniqueSuffix = String(Date.now()).slice(-4);
      const res = await onExecuteRequest({
        method: 'POST',
        endpoint: '/api/students',
        body: {
          studentId: `DEMO${uniqueSuffix}`,
          name: 'Seminar Demo Student',
          email: `demo.${uniqueSuffix}@university.edu`,
          department: 'Computer Science',
          yearOfStudy: 3,
        },
      });
      if (res.ok && res.data?.data?._id) {
        setDemoStudentId(res.data.data._id);
      }
      recordStep(3, res);
    });

  const handleStep4Retrieve = () =>
    runStep(4, async () => {
      const res = await onExecuteRequest({ method: 'GET', endpoint: '/api/students' });
      recordStep(4, res);
    });

  const handleStep5Update = () =>
    runStep(5, async () => {
      if (!demoStudentId) {
        recordStep(5, {
          ok: false,
          status: 0,
          durationMs: 0,
          error: 'Run Step 3 first to create a demo student and capture its _id.',
          data: null,
        });
        return;
      }
      const res = await onExecuteRequest({
        method: 'PATCH',
        endpoint: `/api/students/${demoStudentId}`,
        body: {
          department: 'Cloud & Backend Engineering',
          yearOfStudy: 4,
        },
      });
      recordStep(5, res);
    });

  const handleStep6Delete = () =>
    runStep(6, async () => {
      if (!demoStudentId) {
        recordStep(6, {
          ok: false,
          status: 0,
          durationMs: 0,
          error: 'Run Step 3 first to create a demo student to delete.',
          data: null,
        });
        return;
      }
      const res = await onExecuteRequest({
        method: 'DELETE',
        endpoint: `/api/students/${demoStudentId}`,
      });
      if (res.ok) {
        setDemoStudentId(null);
      }
      recordStep(6, res);
    });

  const handleStep8ProdTest = () =>
    runStep(8, async () => {
      const cleaned = prodUrl.trim().replace(/\/+$/, '');
      const res = await executeApiRequest({
        baseUrl: cleaned,
        method: 'GET',
        endpoint: '/api/health',
      });
      recordStep(8, res);
    });

  const handleReset = () => {
    setStepResults({});
    setDemoStudentId(null);
  };

  const renderResult = (stepNum) => {
    const res = stepResults[stepNum];
    if (!res) return null;

    return (
      <div className={`demo-result ${res.ok ? 'success' : 'error'}`}>
        <div className="demo-result-header">
          <div className="demo-result-status">
            {res.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>
              {res.ok
                ? `Success — HTTP ${res.status} (${res.durationMs} ms)`
                : res.error || `Failed — HTTP ${res.status}`}
            </span>
          </div>
        </div>
        {res.data && (
          <pre className="demo-json mono">{JSON.stringify(res.data, null, 2)}</pre>
        )}
      </div>
    );
  };

  return (
    <div className="demo-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Practical Demonstration Mode</h1>
          <p className="page-subtitle">
            Guided 8-step live seminar walkthrough — every action executes real HTTP requests against your backend.
          </p>
        </div>
        <button type="button" className="btn" onClick={handleReset}>
          <RotateCcw size={14} />
          Reset Demo Progress
        </button>
      </div>

      <div className="demo-steps-list">
        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 1</span>
              <h3>Start Backend</h3>
              <p>
                Run <code className="mono">cd backend && npm install && npm start</code> in your terminal.
                The Express server binds to <code className="mono">0.0.0.0:5000</code>.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStep1Verify}
              disabled={runningStep === 1}
            >
              <Terminal size={14} />
              {runningStep === 1 ? 'Checking...' : 'Verify Server'}
            </button>
          </div>
          {renderResult(1)}
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 2</span>
              <h3>Check Server Health</h3>
              <p>
                Send <code className="mono">GET {baseUrl}/api/health</code> to verify service status, environment, and MongoDB Atlas connection.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStep2Health}
              disabled={runningStep === 2}
            >
              <Play size={14} />
              {runningStep === 2 ? 'Running...' : 'Run Health Check'}
            </button>
          </div>
          {renderResult(2)}
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 3</span>
              <h3>Create a Student (POST)</h3>
              <p>
                Send <code className="mono">POST /api/students</code> with a JSON payload to persist a new student document in MongoDB.
                {demoStudentId && (
                  <span className="captured-id mono"> Captured _id: {demoStudentId}</span>
                )}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStep3Create}
              disabled={runningStep === 3}
            >
              <Play size={14} />
              {runningStep === 3 ? 'Creating...' : 'Create Demo Student'}
            </button>
          </div>
          {renderResult(3)}
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 4</span>
              <h3>Retrieve Students (GET)</h3>
              <p>
                Send <code className="mono">GET /api/students</code> to fetch all persisted student records from MongoDB Atlas.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStep4Retrieve}
              disabled={runningStep === 4}
            >
              <Play size={14} />
              {runningStep === 4 ? 'Fetching...' : 'Get Students'}
            </button>
          </div>
          {renderResult(4)}
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 5</span>
              <h3>Update Student (PATCH)</h3>
              <p>
                Send <code className="mono">PATCH /api/students/:id</code> to partially update the demo student created in Step 3.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStep5Update}
              disabled={runningStep === 5}
            >
              <Play size={14} />
              {runningStep === 5 ? 'Updating...' : 'Update Demo Student'}
            </button>
          </div>
          {renderResult(5)}
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 6</span>
              <h3>Delete Student (DELETE)</h3>
              <p>
                Send <code className="mono">DELETE /api/students/:id</code> to remove the demo student from MongoDB Atlas.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleStep6Delete}
              disabled={runningStep === 6}
            >
              <Play size={14} />
              {runningStep === 6 ? 'Deleting...' : 'Delete Demo Student'}
            </button>
          </div>
          {renderResult(6)}
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 7</span>
              <h3>Deploy Backend to Render</h3>
              <p>
                Push your repository to GitHub, connect it to a Render Web Service (Root: <code className="mono">backend</code>, Build: <code className="mono">npm install</code>, Start: <code className="mono">npm start</code>), and set <code className="mono">MONGODB_URI</code>, <code className="mono">NODE_ENV=production</code>, and <code className="mono">CLIENT_URL</code>.
              </p>
            </div>
          </div>
        </div>

        <div className="panel demo-step">
          <div className="demo-step-header">
            <div>
              <span className="step-tag mono">STEP 8</span>
              <h3>Test Production API</h3>
              <p>
                Enter your deployed Render backend URL below to test its live <code className="mono">/api/health</code> endpoint.
              </p>
            </div>
          </div>
          <div className="prod-test-bar">
            <input
              type="url"
              className="input-control mono"
              value={prodUrl}
              onChange={(e) => setProdUrl(e.target.value)}
              placeholder="https://backend-deployment-lab-api.onrender.com"
            />
            <button
              type="button"
              className="btn btn-violet"
              onClick={handleStep8ProdTest}
              disabled={runningStep === 8}
            >
              <Globe size={14} />
              {runningStep === 8 ? 'Testing...' : 'Test Render URL'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onUpdateBaseUrl(prodUrl.trim())}
            >
              Set as Active Base URL
            </button>
          </div>
          {renderResult(8)}
        </div>
      </div>
    </div>
  );
}
