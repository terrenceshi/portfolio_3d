import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Fade from '@mui/material/Fade';

function Landing({setSceneNumber}) {
  useEffect(() => {
    setSceneNumber(0);
  }, []);
  return (
    <Fade 
      in={true}
      timeout={{ enter: 1500 }}
      style={{ transitionDelay: '1750ms' }}
    >
      {/* The text is absolute, so save space for it to keep the footer below it on short screens */}
      <Box sx = {{flexShrink: 0, height: "calc(41.5vh + 110px)"}}>
        <Box sx = {{
          display: 'flex', 
          flexDirection: "column", 
          alignItems: 'flex-start',
          position: "absolute",
          left: "50%",
          top: "41.5%",
          transform: "translate(-50%, -50%)"
        }}>
          <Typography sx={{ typography: { sm: 'h2', xs: 'h3' } }}>
            Hi. I'm
          </Typography>
          <Typography sx={{ typography: { sm: 'h1', xs: 'h2' } }}>
            Terrence.
          </Typography>
        </Box>
      </Box>
    </Fade>
  );
}

export default Landing;
