import { useRef } from 'react';

import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function lerpColor( color, rgb, alpha ) {
    var colorR = color.r;
    var colorG = color.g;
    var colorB = color.b;

    var outR = colorR + alpha * (rgb[0] - colorR);
    var outG = colorG + alpha * (rgb[1] - colorG);
    var outB = colorB + alpha * (rgb[2] - colorB);
    return {isColor: true, r: outR, g: outG, b: outB}
}

function isClose(vec1, vec2, threshold){
    var xDiff = Math.abs(vec1.x - vec2.x);
    var yDiff = Math.abs(vec1.y - vec2.y);
    var zDiff = Math.abs(vec1.z - vec2.z);

    if(xDiff < threshold && yDiff < threshold && zDiff < threshold){
        return true;
    } else {
        return false;
    }
}

function isCloseColor(color1, color2, threshold){
    // Color1 is an object with RGB while color2 is a list with its rgb values.
    // Definitely should make this consistent but iz w/e for now.
    var rDiff = Math.abs(color1.r - color2[0]);
    var gDiff = Math.abs(color1.g - color2[1]);
    var bDiff = Math.abs(color1.b - color2[2]);

    if(rDiff < threshold && gDiff < threshold && bDiff < threshold){
        return true;
    } else {
        return false;
    }
}

// Converts a "move this fraction of the way per frame at 60 fps" speed to the time that actually passed,
// so animations take equally long at any frame rate.
function lerpAlpha(speed, seconds){
    return 1 - Math.pow(1 - speed, seconds * 60);
}

function LightsAndCamera({sceneNumber, galleryReady, screenSize, audioPlaying}){
    const homeVec = new THREE.Vector3();
    const aboutVec = new THREE.Vector3();
    const artVec = new THREE.Vector3();
    const csVec = new THREE.Vector3();
    const musicVec = new THREE.Vector3();

    artVec.set(50,15,5);

    const swapSpeed = 0.05;

    const landingLight = useRef();
    const aboutLight = useRef();
    const artLight = useRef();
    const csLight = useRef();
    const musicLight = useRef();

    const maxIntensity = 5.5;

    const red = [237/255, 19/255, 41/255];
    const yellow = [222/255, 158/255, 49/255];
    const green = [19/255, 237/255, 114/255];
    const blue = [19/255, 114/255, 237/255];
    const purple = [55/255, 19/255, 237/255];
    const pink = [201/255, 19/255, 237/255];
    const colors = [red,yellow, green, blue, purple, pink];
    const gray = [180/255, 200/255, 207/255];
    let colorIdx = Math.floor(Math.random() * colors.length);
    let colorTimer = 0;
    const colorSwapTime = 0.75;
    const colorLerpSpeed = 0.025;

    const stopLerpThreshold = 0.05;

    const { invalidate } = useThree();
    const animating = useRef(false);

    function keepAnimating() {
        animating.current = true;
        invalidate();
    }

    useFrame((state, delta) => {
        // Nothing renders while the scene is idle, so the first delta afterwards covers the whole idle time.
        // Count that frame as 1/60 s, and cap the rest so a hitch doesn't make the camera jump.
        const seconds = animating.current ? Math.min(delta, 0.1) : 1/60;
        animating.current = false;

        const swapAlpha = lerpAlpha(swapSpeed, seconds);
        const colorAlpha = lerpAlpha(colorLerpSpeed, seconds);

        if(screenSize === 'xs'){
            homeVec.set(1.05, 0.1, 7);
            aboutVec.set(25.5,1.25,13);
            csVec.set(74.6,0,6.5);
            musicVec.set(100.8,0.425,7.25);
        } else if(screenSize === 'sm') {
            homeVec.set(0.6,0.15,6.5);
            aboutVec.set(25.5,0.5,11);
            csVec.set(74.4,-0.05,5.75);
            musicVec.set(100.7,0.85,6);
        } else if(screenSize === 'md'){
            homeVec.set(0.4,0.25,5.5);
            aboutVec.set(25.5,0.3,10.5);
            csVec.set(74.75,-0.05,5.5);
            musicVec.set(100.1,0.775,5.75);
        } else if (screenSize === 'lg'){
            homeVec.set(0,0.25,5);
            aboutVec.set(25.25,0.25,10);
            csVec.set(74.5,-0.05,5);
            musicVec.set(99.9,0.6,5.25);
        } else {
            homeVec.set(0,0.25,5);
            aboutVec.set(25,0.25,10);
            csVec.set(74.75,-0.05,5);
            musicVec.set(99.75,0.525,5);
        }

        if(audioPlaying){
            musicLight.current.color = lerpColor(musicLight.current.color, colors[colorIdx], colorAlpha);
            colorTimer += seconds;
            if(colorTimer >= colorSwapTime){
                colorIdx + 1 === colors.length ? colorIdx = 0 : colorIdx += 1;
                colorTimer = 0;
            }
            keepAnimating();
        } else if (!isCloseColor(musicLight.current.color, gray, 0.05)){
            musicLight.current.color = lerpColor(musicLight.current.color, gray, colorAlpha);
            keepAnimating();
        }

        // Modify Art Camera depending on if pictures are loaded
        if (galleryReady){
            artVec.set(50,0.25,5);
        }

        // Handle Scene Change
        if (sceneNumber === 0 && !isClose(state.camera.position, homeVec, stopLerpThreshold)){
            state.camera.position.lerp(homeVec, swapAlpha);
            keepAnimating();
            
        } else if(sceneNumber === 1 && !isClose(state.camera.position, aboutVec, stopLerpThreshold)){
            state.camera.position.lerp(aboutVec, swapAlpha);
            keepAnimating();
            
        } else if(sceneNumber === 2 && !isClose(state.camera.position, artVec, stopLerpThreshold)){
            state.camera.position.lerp(artVec, swapAlpha);
            keepAnimating();
            
        } else if(sceneNumber === 3 && !isClose(state.camera.position, csVec, stopLerpThreshold)){
            state.camera.position.lerp(csVec, swapAlpha);
            keepAnimating();
            
        } else if(sceneNumber === 4 && !isClose(state.camera.position, musicVec, stopLerpThreshold)){
            state.camera.position.lerp(musicVec, swapAlpha);
            keepAnimating();
            
        }

        return null;
    })

    return (
        <group>
            <ambientLight color = {"#00FFFF"} intensity = {0.04}/>
            
            <pointLight
                ref = {landingLight}
                position={[1, 1, 2.25]}
                intensity = {maxIntensity}
                color = {"#f792bc"}
                castShadow
                shadow-mapSize-height={512}
                shadow-mapSize-width={512}
            />
            <pointLight
                ref = {aboutLight}
                position={[25,1,8]}
                intensity = {maxIntensity}
                color = {"#6dd2ed"}
            />
            
            <pointLight
                ref = {artLight}
                position={[50,1,3]}
                intensity = {maxIntensity}
                color = {"#484761"}
            />
            <pointLight
                ref = {csLight}
                position={[74.5,0.4,4]}
                intensity = {maxIntensity}
                color = {"#db4056"}
            />
            <pointLight
                ref = {musicLight}
                position={[100.8,1,3.6]}
                intensity = {maxIntensity}
                color = {"#b4c8cf"}
            />
        </group>
    );
}

export default LightsAndCamera;