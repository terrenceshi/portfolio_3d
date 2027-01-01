import { useEffect, useMemo } from 'react';

import { useFrame, useThree } from '@react-three/fiber'
import { ChromaticAberrationEffect, Effect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect } from 'postprocessing'
import * as THREE from 'three'

// Settings for the PS1 style look
export const resolution = 1/3; // 3D pixels per CSS pixel, lower is chunkier
const aberration = 0.005; // red / blue split, strongest at the screen edges
const grain = 0.04; // noise strength
const levels = 10; // shades per color channel, fewer makes the dithering more visible
const grainFps = 12;

const fragmentShader = `
    uniform float grain;
    uniform float levels;
    uniform float seed;

    float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
    }

    // 4x4 ordered dithering pattern, from 0 to 1
    float bayer2(vec2 p) { p = mod(floor(p), 2.0); return mod(2.0 * p.x + 3.0 * p.y, 4.0); }
    float bayer4(vec2 p) { return (4.0 * bayer2(p) + bayer2(p / 2.0) + 0.5) / 16.0; }

    void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        // Work in display brightness, so that grain and color steps look even in the dark and bright areas
        vec3 color = pow(clamp(inputColor.rgb, 0.0, 1.0), vec3(1.0 / 2.2));

        color += (hash(gl_FragCoord.xy + seed) - 0.5) * grain;
        color = floor(color * levels + bayer4(gl_FragCoord.xy)) / levels;

        outputColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(2.2)), inputColor.a);
    }
`;

class GrainAndDitherEffect extends Effect {
    constructor() {
        super('GrainAndDitherEffect', fragmentShader, {
            uniforms: new Map([
                ['grain', new THREE.Uniform(grain)],
                ['levels', new THREE.Uniform(levels)],
                ['seed', new THREE.Uniform(0)]
            ])
        });
    }

    update() {
        this.uniforms.get('seed').value = Math.floor(Math.random() * 1000);
    }
}

function LofiEffects() {
    const { gl, scene, camera, size, invalidate } = useThree();

    const composer = useMemo(() => {
        const composer = new EffectComposer(gl, {frameBufferType: THREE.HalfFloatType});
        composer.addPass(new RenderPass(scene, camera));
        composer.addPass(new EffectPass(
            camera,
            new ChromaticAberrationEffect({
                offset: new THREE.Vector2(aberration, aberration),
                radialModulation: true,
                modulationOffset: 0.15
            }),
            new ToneMappingEffect(), // three.js skips its own tone mapping when drawing off-screen
            new GrainAndDitherEffect()
        ));
        return composer;
    }, [gl, scene, camera]);

    useEffect(() => () => composer.dispose(), [composer]);

    useEffect(() => {
        composer.setSize(size.width, size.height);
        invalidate();
    }, [composer, size, invalidate]);

    // A priority above 0 makes this replace the normal render
    useFrame((state, delta) => composer.render(delta), 1);

    // The scene only draws when something changes, so keep the grain alive with a few frames per second
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const timer = setInterval(() => {
            if (!document.hidden) {
                invalidate();
            }
        }, 1000 / grainFps);
        return () => clearInterval(timer);
    }, [invalidate]);

    return null;
}

export default LofiEffects;
