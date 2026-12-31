import { useEffect } from 'react';

import { useThree } from '@react-three/fiber'

const frameBudget = 12; // ms of work per frame before letting the browser breathe

// three.js only compiles shaders and uploads geometry / textures the first time a mesh is drawn,
// which froze the camera move on the first visit to each page. This draws every off-screen mesh once
// right after loading, spread over several frames. Nothing shows up, since they're outside the view.
function Preload() {
    const gl = useThree(state => state.gl);
    const scene = useThree(state => state.scene);
    const camera = useThree(state => state.camera);

    useEffect(() => {
        const meshes = [];
        scene.traverse(child => {
            if (child.isMesh && child.frustumCulled) {
                meshes.push(child);
            }
        });

        let frame;
        function step() {
            const start = performance.now();
            while (meshes.length && performance.now() - start < frameBudget) {
                const mesh = meshes.pop();
                mesh.frustumCulled = false;
                gl.render(scene, camera);
                mesh.frustumCulled = true;
            }
            if (meshes.length) {
                frame = requestAnimationFrame(step);
            }
        }
        frame = requestAnimationFrame(step);

        return () => cancelAnimationFrame(frame);
    }, [gl, scene, camera]);

    return null;
}

export default Preload;
