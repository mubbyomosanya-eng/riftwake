import * as THREE from 'three';

export class Environment {
  constructor() {
    this.group = new THREE.Group();
    this._buildLights();
    this._buildGround();
    this._buildPillars();
  }

  _buildLights() {
    this.group.add(new THREE.HemisphereLight(0x89a4ff, 0x1a1f2e, 0.7));

    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(8, 14, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 40;
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0005;
    this.group.add(sun);
  }

  _buildGround() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({
        color: 0x1b2333,
        roughness: 0.95,
        metalness: 0.05,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.group.add(ground);
  }

  _buildPillars() {
    const geo = new THREE.CylinderGeometry(0.6, 0.8, 4, 8);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x2a3348,
      roughness: 0.8,
      metalness: 0.1,
    });

    const positions = [
      [-9, 2, -9],
      [9, 2, -9],
      [-9, 2, 9],
      [9, 2, 9],
      [0, 2, -13],
      [0, 2, 13],
    ];

    for (const [x, y, z] of positions) {
      const p = new THREE.Mesh(geo, mat);
      p.position.set(x, y, z);
      p.castShadow = true;
      p.receiveShadow = true;
      this.group.add(p);
    }
  }

  addTo(scene) {
    scene.add(this.group);
  }
}
