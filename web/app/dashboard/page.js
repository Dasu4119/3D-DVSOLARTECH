'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '../lib/api-client';

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getProjects();
      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <h1>📊 Dashboard</h1>
      
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/project/new" className="btn btn-primary">
          Create New Project
        </Link>
      </div>

      {loading && <p>Loading projects...</p>}
      {error && <p style={{ color: '#ff6b6b' }}>Error: {error}</p>}

      {projects.length === 0 ? (
        <p>No projects yet. <Link href="/project/new">Create one now!</Link></p>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <Link href={`/project/${project.id}`} key={project.id}>
              <div className="project-card">
                <h3>{project.title}</h3>
                <p>{project.description || 'No description'}</p>
                <p>📍 {project.location}</p>
                <p>Status: <strong>{project.status}</strong></p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
