'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function DesignerPage() {
  const containerRef = useRef(null);
  const [panelCount, setPanelCount] = useState(10);
  const [tiltAngle, setTiltAngle] = useState(35);
  const [azimuth, setAzimuth] = useState(180);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);

    // Lighting
    const sunLight = new THREE.DirectionalLight(0xffffff, 1);
    sunLight.position.set(10, 10, 5);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Ground
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x2d5016 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Solar panels group
    const panelsGroup = new THREE.Group();
    scene.add(panelsGroup);

    const createPanels = (count, angle) => {
      panelsGroup.clear();
      const panelWidth = 1.6;
      const panelHeight = 1;
      const spacing = 0.1;

      const cols = Math.ceil(Math.sqrt(count));
      const rows = Math.ceil(count / cols);

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);

        const panelGeometry = new THREE.BoxGeometry(panelWidth, 0.05, panelHeight);
        const panelMaterial = new THREE.MeshPhongMaterial({ color: 0x1f4788 });
        const panel = new THREE.Mesh(panelGeometry, panelMaterial);
        panel.castShadow = true;
        panel.receiveShadow = true;

        const x = (col - cols / 2) * (panelWidth + spacing) + panelWidth / 2;
        const z = (row - rows / 2) * (panelHeight + spacing) + panelHeight / 2;

        panel.position.set(x, 0.5, z);
        panel.rotation.x = (angle * Math.PI) / 180;

        panelsGroup.add(panel);
      }
    };

    createPanels(panelCount, tiltAngle);

    // Camera controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    renderer.domElement.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), deltaX * 0.01);
      camera.position.applyAxisAngle(camera.getWorldDirection(new THREE.Vector3()).cross(new THREE.Vector3(0, 1, 0)), deltaY * 0.01);

      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    renderer.domElement.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, [containerRef]);

  useEffect(() => {
    // This would update the panels when controls change
    // In a real implementation, you'd dispatch a message to the renderer
  }, [panelCount, tiltAngle, azimuth]);

  return (
    <div className="designer-container">
      <div className="designer-canvas" ref={containerRef}>
        {/* Three.js canvas renders here */}
      </div>
      
      <div className="designer-sidebar">
        <h3>⚙️ Design Settings</h3>

        <div className="control-group">
          <label>Number of Panels: {panelCount}</label>
          <input
            type="range"
            min="1"
            max="50"
            value={panelCount}
            onChange={(e) => setPanelCount(parseInt(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label>Tilt Angle: {tiltAngle}°</label>
          <input
            type="range"
            min="0"
            max="90"
            value={tiltAngle}
            onChange={(e) => setTiltAngle(parseInt(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label>Azimuth: {azimuth}°</label>
          <input
            type="range"
            min="0"
            max="360"
            value={azimuth}
            onChange={(e) => setAzimuth(parseInt(e.target.value))}
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%', marginTop: '2rem' }}>
          Save Design
        </button>

        <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }}>
          Generate Report
        </button>
      </div>
    </div>
  );
}
