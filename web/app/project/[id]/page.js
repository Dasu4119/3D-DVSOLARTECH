'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '../../../lib/api-client';

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (params.id !== 'new') {
      loadProject();
    } else {
      setLoading(false);
    }
  }, [params.id]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getProject(params.id);
      setProject(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      latitude: parseFloat(formData.get('latitude')),
      longitude: parseFloat(formData.get('longitude')),
      arrayType: formData.get('arrayType'),
    };

    try {
      const newProject = await apiClient.createProject(data);
      router.push(`/project/${newProject.id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p style={{ color: 'white' }}>Loading...</p>;

  if (params.id === 'new') {
    return (
      <div style={{ maxWidth: '600px', margin: '2rem auto', color: 'white' }}>
        <h1>Create New Project</h1>
        <form onSubmit={handleCreateProject} style={{ background: 'rgba(255,255,255,0.1)', padding: '2rem', borderRadius: '10px' }}>
          <div className="form-group">
            <label>Project Title</label>
            <input type="text" name="title" required placeholder="e.g., Residential Solar Array" />
          </div>

          <div className="form-group">
            <label>Description</label>
            <input type="text" name="description" placeholder="Project description" />
          </div>

          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" required placeholder="City, State" />
          </div>

          <div className="form-group">
            <label>Latitude</label>
            <input type="number" name="latitude" required step="0.0001" placeholder="37.7749" />
          </div>

          <div className="form-group">
            <label>Longitude</label>
            <input type="number" name="longitude" required step="0.0001" placeholder="-122.4194" />
          </div>

          <div className="form-group">
            <label>Array Type</label>
            <select name="arrayType">
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>

          {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Create Project
          </button>
        </form>
      </div>
    );
  }

  if (error) return <p style={{ color: '#ff6b6b' }}>Error: {error}</p>;

  if (!project) return <p style={{ color: 'white' }}>Project not found</p>;

  return (
    <div style={{ color: 'white' }}>
      <Link href="/dashboard">← Back to Dashboard</Link>
      
      <div style={{ background: 'rgba(255,255,255,0.1)', padding: '2rem', borderRadius: '10px', marginTop: '2rem' }}>
        <h1>{project.title}</h1>
        <p>{project.description}</p>
        
        <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
          <div>
            <strong>Location:</strong> {project.location}
          </div>
          <div>
            <strong>Type:</strong> {project.arrayType}
          </div>
          <div>
            <strong>Status:</strong> {project.status}
          </div>
          <div>
            <strong>Coordinates:</strong> {project.latitude.toFixed(4)}, {project.longitude.toFixed(4)}
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link href="/designer" className="btn btn-primary">
            Open 3D Designer
          </Link>
          <button className="btn btn-secondary">
            Generate Report
          </button>
          <button className="btn btn-secondary">
            View Analytics
          </button>
        </div>
      </div>
    </div>
  );
}
