import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import open from 'open';

function getDirData(dirPath, name = 'root') {
  const stats = fs.statSync(dirPath);
  if (!stats.isDirectory()) {
    return { name, size: stats.size, children: [] };
  }

  let totalSize = 0;
  const children = [];
  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    if (file === 'node_modules' || file === '.git') continue; // ignore heavy dirs
    const fullPath = path.join(dirPath, file);
    const childData = getDirData(fullPath, file);
    if (childData) {
      children.push(childData);
      totalSize += childData.size;
    }
  }

  return { name, size: totalSize, children };
}

export async function runAnalyzer(dirArg) {
  const fullPath = path.resolve(process.cwd(), dirArg);

  if (!fs.existsSync(fullPath)) {
    console.error(chalk.red(`Error: Could not find directory at ${fullPath}`));
    process.exit(1);
  }

  console.log(chalk.blue(`Analyzing directory ${fullPath}...`));
  
  const data = getDirData(fullPath);
  
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>3D Bundle Analyzer</title>
    <style>body { margin: 0; overflow: hidden; background-color: #111; color: white; font-family: sans-serif; } #info { position: absolute; top: 10px; left: 10px; z-index: 100; }</style>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body>
    <div id="info">Hover over cubes to see file sizes.</div>
    <script>
      const data = ${JSON.stringify(data)};
      
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      document.body.appendChild(renderer.domElement);

      const light = new THREE.DirectionalLight(0xffffff, 1);
      light.position.set(10, 10, 10);
      scene.add(light);
      scene.add(new THREE.AmbientLight(0x404040));

      const cubes = [];
      
      function createCubes(node, x, y, z, level) {
        if (!node.children || node.children.length === 0) {
          // It's a file
          const size = Math.max(0.5, Math.log10(node.size + 1));
          const geometry = new THREE.BoxGeometry(size, size, size);
          const material = new THREE.MeshPhongMaterial({ color: Math.random() * 0xffffff });
          const cube = new THREE.Mesh(geometry, material);
          cube.position.set(x, y, z);
          cube.userData = { name: node.name, size: node.size };
          scene.add(cube);
          cubes.push(cube);
          return 1; // spacing
        }
        
        let count = 0;
        node.children.forEach((child, i) => {
           count += createCubes(child, x + (i * 2), y - (level * 2), z + (Math.random() * 2), level + 1);
        });
        return count || 1;
      }
      
      createCubes(data, 0, 0, 0, 1);

      camera.position.z = 20;

      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      window.addEventListener('mousemove', (event) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      });

      function animate() {
        requestAnimationFrame(animate);
        
        scene.rotation.y += 0.005;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(cubes);
        if (intersects.length > 0) {
           const obj = intersects[0].object;
           document.getElementById('info').innerText = obj.userData.name + ' - ' + obj.userData.size + ' bytes';
        }

        renderer.render(scene, camera);
      }
      animate();
    </script>
</body>
</html>
  `;

  const outputPath = path.resolve(process.cwd(), 'bundle-analyzer-3d-report.html');
  fs.writeFileSync(outputPath, htmlContent, 'utf-8');

  console.log(chalk.green(`\nSuccess! Report generated at ${outputPath}`));
  console.log(chalk.cyan(`Opening in default browser...`));
  
  await open(outputPath);
}
