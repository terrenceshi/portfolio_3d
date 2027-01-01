import { Suspense, useState, useEffect, useRef } from 'react';
import { Route, Routes } from 'react-router-dom';

import Navbar from "./components/Navbar.js"
import Footer from "./components/Footer.js"
import Scene from "./components/Scene.js"
import ErrorBoundary from "./components/ErrorBoundary.js"
import FakeLanding from "./components/FakeLanding.js"
import Landing from "./pages/Landing.js"
import About from "./pages/About.js"
import Art from "./pages/Art.js"
import Cs from "./pages/Cs.js"
import Music from "./pages/Music.js"

import Box from '@mui/material/Box';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useTheme } from "@mui/material/styles";
import Fade from '@mui/material/Fade';

const bigFontTheme = createTheme({
  palette: {
    mode: 'dark',
  },
  typography: {
    button: {
      textTransform: 'none'
    },
    fontSize: 18
  },
});
const smallFontTheme = createTheme({
  palette: {
    mode: 'dark',
  },
  typography: {
    button: {
      textTransform: 'none'
    },
    fontSize: 14
  },
});

function getWindowDimensions() {
  const { innerWidth: width, innerHeight: height } = window;
  return {
    width,
    height
  };
}

function App() {
  const [ sceneNumber, setSceneNumber ] = useState(0); //0 = landing, 1 = about, 2 = art, 3 = CS, 4 = music
  const [ galleryReady, setGalleryReady ] = useState(false);
  const [ screenSize, setScreenSize ] = useState('md');
  const [ canvasLoaded, setCanvasLoaded ] = useState(false);
  const [ atTop, setAtTop ] = useState(true);
  const [ audioPlaying, setAudioPlaying ] = useState(false);
  const [windowDimensions, setWindowDimensions] = useState(getWindowDimensions());

  const pageBox = useRef();

  const theme = useTheme();

  function handleResize() {
    setWindowDimensions(getWindowDimensions());

    var width = getWindowDimensions().width;
    if (width >= theme.breakpoints.values.xs && width < theme.breakpoints.values.sm) {
      setScreenSize('xs');
    } else if (width >= theme.breakpoints.values.sm && width < theme.breakpoints.values.md) {
      setScreenSize('sm');
    } else if (width >= theme.breakpoints.values.md && width < theme.breakpoints.values.lg) {
      setScreenSize('md');
    } else if (width >= theme.breakpoints.values.lg && width < theme.breakpoints.values.xl) {
      setScreenSize('lg');
    } else if (width >= theme.breakpoints.values.xl) {
      setScreenSize('xl');
    }
  }

  useEffect(() => {
    handleResize()
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Start every page at the top
  useEffect(() => {
    pageBox.current.scrollTop = 0;
  }, [sceneNumber]);

  return (
    <div className = "App">
      <ThemeProvider theme={windowDimensions.height <= 770 ? smallFontTheme : bigFontTheme}>
        <CssBaseline />

        <Fade 
          in={canvasLoaded}
          timeout={{ enter: 1500 }}
        >
          <Box>
            <Box sx = {{zIndex: 1003, position: "absolute"}}>
              <Navbar 
                atTop = {atTop} 
                setAtTop = {setAtTop}
              />
            </Box>

            {/* If the 3D scene can't load, show the page without it */}
            <ErrorBoundary onError = {() => setCanvasLoaded(true)}>
              <Suspense fallback = {null}>
                <Scene 
                  sceneNumber = {sceneNumber}
                  galleryReady = {galleryReady}
                  screenSize = {screenSize}
                  setCanvasLoaded = {setCanvasLoaded}
                  audioPlaying={audioPlaying}
                />
              </Suspense>
            </ErrorBoundary>

            {/* The page, with the footer at the bottom of the window or below the content, whichever is lower */}
            <Box 
              ref = {pageBox}
              onScroll={(e) => {
                if(e.currentTarget.scrollTop !== 0){
                  setAtTop(false);
                } else {
                  setAtTop(true);
                }
              }}
              sx = {{
                zIndex: 1001, 
                position: "relative",
                overflowX: "hidden",
                overflowY: "scroll",
                display: "flex", 
                width: "100%",
                height: "100vh",
                alignItems: "center",
                justifyContent: 'space-between',
                flexDirection: "column"
            }}>
              <Routes>
                <Route path="/" element={<Landing setSceneNumber={setSceneNumber}/>} />
                <Route path="/About" element={<About setSceneNumber={setSceneNumber}/>} />
                <Route path="/Art" element={
                  <Art 
                    galleryReady = {galleryReady}
                    setGalleryReady = {setGalleryReady} 
                    setSceneNumber={setSceneNumber}
                    windowDimensions = {windowDimensions}
                  />
                } />
                <Route path="/CS" element={<Cs setSceneNumber={setSceneNumber}/>} />
                <Route path="/Music" element={
                  <Music 
                    setSceneNumber={setSceneNumber}
                    audioPlaying={audioPlaying}
                    setAudioPlaying={setAudioPlaying}
                  />} 
                />
              </Routes>

              {/* Music has the player there instead. The key makes the footer fade back in below the art gallery */}
              {sceneNumber !== 4 &&
                <Box 
                  key = {sceneNumber === 2 && galleryReady ? "gallery" : "page"}
                  sx = {{pt: 4, pb: 10, flexShrink: 0, animation: "fadeIn 900ms"}}
                >
                  <Footer screenSize = {screenSize}/>
                </Box>
              }
            </Box>

          </Box>
        </Fade>

        <FakeLanding canvasLoaded = {canvasLoaded} screenSize = {screenSize}/>

      </ThemeProvider>

    </div>
  );
}

export default App;
