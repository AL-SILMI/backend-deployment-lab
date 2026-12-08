import React, { useState } from 'react';
import { Send, Braces, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import './ApiPlayground.css';

const PRESET_ENDPOINTS = [
  {
    label: 'Health Check',
    method: 'GET',
    endpoint: '/api/health',
    body: '',
  },
  {
    label: 'Get All Students',
    method: 'GET',
    endpoint: '/api/students',
    body: '',
  },
  {
    label: 'Get Student By ID',
    method: 'GET',
    endpoint: '/api/students/:id',
    body: '',
  },
  {
    label: 'Create Student',
    method: 'POST',
    endpoint: '/api/students',
    body: JSON.stringify(
      {
        studentId: 'CSE2026101',
        name: 'Ananya Rao',
        email: 'ananya.rao@university.edu',
        department: 'Computer Science',
        yearOfStudy: 2,
      },
      null,
      2
    ),
  },
  {
    label: 'Replace Student (PUT)',
    method: 'PUT',
    endpoint: '/api/students/:id',
    body: JSON.stringify(
      {
        studentId: 'CSE2026101',
        name: 'Ananya Rao',
        email: 'ananya.rao@university.edu',
        department: 'Artificial Intelligence',
        yearOfStudy: 3,
      },
      null,
      2
    ),
  },
  {
    label: 'Update Student (PATCH)',
    method: 'PATCH',
    endpoint: '/api/students/:id',
    body: JSON.stringify(
      {
        yearOfStudy: 4,
      },
      null,
      2
    ),
  },
  {
    label: 'Delete Student',
    method: 'DELETE',
    endpoint: '/api/students/:id',
    body: '',
  },
];

export default function ApiPlayground({ baseUrl, onExecuteRequest }) {
  const [method, setMethod] = useState('GET');
  const [endpoint, setEndpoint] = useState('/api/students');
  const [requestBody, setRequestBody] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [clientError, setClientError] = useState(null);
  const [response, setResponse] = useState(null);

  const handleSelectPreset = (preset) => {
    setMethod(preset.method);
    setEndpoint(preset.endpoint);
    setRequestBody(preset.body);
    setClientError(null);
  };

  const handleFormatJson = () => {
    if (!requestBody.trim()) return;
    try {
      const parsed = JSON.parse(requestBody);
      setRequestBody(JSON.stringify(parsed, null, 2));
      setClientError(null);
    } catch (err) {
      setClientError(`Invalid JSON in request body: ${err.message}`);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setClientError(null);

    let parsedBody = null;
    if (['POST', 'PUT', 'PATCH'].includes(method) && requestBody.trim()) {
      try {
        parsedBody = JSON.parse(requestBody);
      } catch (err) {
        setClientError(`Invalid JSON syntax: ${err.message}`);
        return;
      }
    }

    setIsSending(true);
    const result = await onExecuteRequest({
      method,
      endpoint: endpoint.trim() || '/',
      body: parsedBody,
    });
    setResponse(result);
    setIsSending(false);
  };

  const getStatusClass = (status) => {
    if (!status) return 'badge-error';
    if (status >= 200 && status < 300) return 'badge-success';
    if (status >= 400 && status < 500) return 'badge-warning';
    return 'badge-error';
  };

  return (
    <div className="playground-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">API Playground</h1>
          <p className="page-subtitle">
            Send live HTTP requests directly to your Express backend and inspect real status codes, latency, and JSON responses.
          </p>
        </div>
      </div>

      <div className="playground-layout">
        <div className="panel playground-presets">
          <h2 className="panel-title">Predefined Endpoints</h2>
          <div className="preset-list">
            {PRESET_ENDPOINTS.map((preset) => (
              <button
                key={`${preset.method}-${preset.endpoint}`}
                type="button"
                className={`preset-item ${
                  method === preset.method && endpoint === preset.endpoint ? 'active' : ''
                }`}
                onClick={() => handleSelectPreset(preset)}
              >
                <span className={`method-pill method-${preset.method}`}>
                  {preset.method}
                </span>
                <div className="preset-info">
                  <div className="preset-label">{preset.label}</div>
                  <div className="preset-path mono">{preset.endpoint}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="playground-main">
          <form className="panel request-builder" onSubmit={handleSend}>
            <div className="request-bar">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="input-control method-select mono"
                aria-label="HTTP Method"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>

              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="input-control endpoint-input mono"
                placeholder="/api/students"
                aria-label="API Endpoint"
              />

              <button
                type="submit"
                className="btn btn-primary send-btn"
                disabled={isSending}
              >
                <Send size={15} />
                <span>{isSending ? 'Sending...' : 'Send Request'}</span>
              </button>
            </div>

            <div className="target-url-preview mono">
              Target: {baseUrl}
              {endpoint.startsWith('/') ? endpoint : `/${endpoint}`}
            </div>

            {['POST', 'PUT', 'PATCH'].includes(method) && (
              <div className="body-editor-section">
                <div className="body-editor-header">
                  <span>Request Body (JSON)</span>
                  <button
                    type="button"
                    className="btn format-btn"
                    onClick={handleFormatJson}
                  >
                    <Braces size={13} />
                    Format JSON
                  </button>
                </div>
                <textarea
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="input-control json-textarea mono"
                  rows={8}
                  placeholder='{\n  "studentId": "CSE2026101",\n  "name": "Ananya Rao"\n}'
                />
              </div>
            )}

            {clientError && (
              <div className="playground-error">
                <AlertCircle size={15} />
                <span>{clientError}</span>
              </div>
            )}
          </form>

          <div className="panel response-viewer">
            <div className="response-header">
              <h2 className="panel-title">Response</h2>
              {response && (
                <div className="response-meta">
                  <span className={`badge ${getStatusClass(response.status)} mono`}>
                    {response.ok ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                    {response.status ? `${response.status} ${response.statusText}` : 'Network Error'}
                  </span>
                  <span className="badge badge-info mono">
                    <Clock size={13} />
                    {response.durationMs} ms
                  </span>
                </div>
              )}
            </div>

            {!response ? (
              <div className="response-empty">
                Select an endpoint or enter a route above and click <strong>Send Request</strong> to execute a live API call.
              </div>
            ) : (
              <>
                {response.error && (
                  <div className="playground-error" style={{ marginBottom: '12px' }}>
                    <AlertCircle size={15} />
                    <span>{response.error}</span>
                  </div>
                )}
                <pre className="json-output mono">
                  {response.data !== null
                    ? JSON.stringify(response.data, null, 2)
                    : '// No response body'}
                </pre>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
