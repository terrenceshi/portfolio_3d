import { useEffect, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography'
import ArrowLeftIcon from '@mui/icons-material/ArrowLeft';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import Skeleton from '@mui/material/Skeleton';
import Fade from '@mui/material/Fade';
import { styled } from '@mui/material';

const MuiImg = styled("img")({});

function objectMap(object, mapFn) {
    return Object.keys(object).reduce(function(result, key) {
        result[key] = mapFn(object[key])
        return result
    }, {})
}

const ArtBox = ({ artDict, setGalleryReady, windowDimensions }) => {
    const tile = useRef();
    const [scrolledTo, setScrolledTo] = useState(false);
    const [thumbnailLoaded, setThumbnailLoaded] = useState(false);
    const [dialogImagesLoaded, setDialogImagesLoaded] = useState(false);
    const numDialogImagesDone = useRef(0);
    const [open, setOpen] = useState(false);
    const [sliderX, setSliderX] = useState(0);
    
    let imgLst = artDict.images;
    let maxSliderX = (artDict.images.length - 1) * -100;

    const dialogMargin = 64;
    const dialogTextWidth = 300; // next to the image on md and up, below it on smaller screens

    function calcWidth(percent, usedWidth) {
        var height = windowDimensions.height * percent;
        var width = height * (artDict.width / artDict.height);
        return Math.min(width, windowDimensions.width - usedWidth);
    }

    const dialogImgSize = {
        lg: calcWidth(0.7, dialogMargin + dialogTextWidth), 
        md: calcWidth(0.55, dialogMargin + dialogTextWidth), 
        sm: calcWidth(0.55, dialogMargin), 
        xs: calcWidth(0.4, dialogMargin)
    };

    const thumbnailSize = {lg: 300, md: 250, sm: 190, xs: 320};

    // Pop the tile up the first time it's scrolled into view
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setScrolledTo(true);
                observer.disconnect();
            }
        }, {threshold: 0.15});
        observer.observe(tile.current);
        return () => observer.disconnect();
    }, []);

    // The gallery opens as soon as one thumbnail is done, and the rest fade in as they arrive.
    // Errors count as done, so a broken image can't keep the gallery hidden.
    function handleThumbnailDone() {
        setThumbnailLoaded(true);
        setGalleryReady(true);
    }

    function handleDialogImageDone() {
        numDialogImagesDone.current += 1;
        if(numDialogImagesDone.current >= imgLst.length){
            setDialogImagesLoaded(true);
        }
    }

    // The dialog's images are removed once it has closed, so they load again next time
    function handleDialogClosed() {
        numDialogImagesDone.current = 0;
        setDialogImagesLoaded(false);
    }

    return (
        <Box ref = {tile}>
            <Box sx = {{
                display: "flex", 
                position: "relative",
                opacity: scrolledTo ? 1 : 0,
                transform: scrolledTo ? "none" : "translateY(60px)",
                transition: "opacity 0.6s ease-out, transform 0.6s ease-out",
                "@media (prefers-reduced-motion: reduce)": {transform: "none"}
            }}>
                {!thumbnailLoaded && 
                    <Skeleton 
                        variant="rectangular" 
                        sx = {{position: "absolute", width: thumbnailSize, height: thumbnailSize}}
                    />
                }

                <MuiImg 
                    src={artDict.thumbnail || artDict.images[0]} 
                    alt = {artDict.title} 
                    sx = {{
                        width: thumbnailSize,
                        height: thumbnailSize,
                        objectFit: 'cover',
                        cursor: "pointer",
                        opacity: thumbnailLoaded ? 1 : 0,
                        transition: "opacity 0.5s",
                        "&:hover": {
                            filter: "brightness(50%)",
                            transition: "all 0.35s ease"
                        }
                    }}
                    onClick={() => {setSliderX(0); setOpen(true)}}
                    onLoad={handleThumbnailDone}
                    onError={handleThumbnailDone}
                />
            </Box>

            <Dialog
                open={open}
                onClose={() => {setOpen(false)}}
                TransitionProps = {{onExited: handleDialogClosed}}
                maxWidth = {false}
            >
                <Box sx = {{
                    display: "flex", 
                    flexDirection: {md: "row", sm: 'column', xs: 'column'}
                }}>
                    <Fade 
                    in={dialogImagesLoaded}
                    timeout={{ enter: 1500 }}
                    >
                        <Box sx = {{
                            display: dialogImagesLoaded ? "flex" : "none",
                            flexDirection: "row",
                            gap: 0,
                            width: dialogImgSize,
                            overflow: "hidden"
                        }}>
                            {imgLst.map((imgSrc,index)=>{
                                return(
                                    <MuiImg 
                                        src = {imgSrc} 
                                        key = {index}
                                        onLoad = {handleDialogImageDone}
                                        onError = {handleDialogImageDone}
                                        sx = {{
                                            minWidth: dialogImgSize,
                                            objectFit: 'cover',
                                            transform: `translateX(${sliderX}%)`, 
                                            transition: "transform 0.75s"
                                        }}
                                    />
                                )
                            })
                            }
                        </Box>
                    </Fade>
                    <Box sx = {{
                        display: dialogImagesLoaded ? "none" : "flex"
                    }}>
                        <Skeleton 
                            variant="rectangular" 
                            sx = {{
                                width: dialogImgSize,
                                height: objectMap(dialogImgSize, (value) => {
                                    return (artDict.height / artDict.width) * value;
                                })
                            }}
                        />
                    </Box>
                    <Box sx = {{
                        display: "flex", 
                        flexDirection: "column", 
                        p: {md: 4, sm: 3, xs: 2},
                        pt: {md: 3, sm: 2, xs: 1},
                        width: {md: dialogTextWidth, sm: "100%", xs: "100%"}, 
                        justifyContent: 'space-between',
                        gap: 1
                    }}>
                        <Box sx = {{display: "flex", flexDirection: "column", gap: 1}}>
                            <Typography sx={{ typography: { sm: 'h5', xs: 'h6' } }}>
                                {artDict.title}
                            </Typography>
                            <Typography 
                                variant = "body2" 
                                color = "text.secondary" 
                                sx = {{
                                    display: {md: 'block', sm: 'none', xs: 'none'},
                            }}>
                                {artDict.year}
                            </Typography>
                            <Typography sx = {{
                                display: {md: 'block', sm: 'none', xs: 'none'},
                                typography: "body2"
                            }}>
                                {artDict.description}
                            </Typography>
                        </Box>

                        <Box sx = {{
                            display: "flex", 
                            flexDirection: "row", 
                            justifyContent: 'space-between'
                        }}>
                            <IconButton 
                                onClick={() => setSliderX(sliderX + 100)}
                                disabled={sliderX === 0 || !dialogImagesLoaded}
                            >
                                <ArrowLeftIcon/>
                            </IconButton>
                            
                            <IconButton
                                onClick={() => setSliderX(sliderX - 100)}
                                disabled = {sliderX === maxSliderX || !dialogImagesLoaded}
                            >
                                <ArrowRightIcon/>
                            </IconButton>
                        </Box>
                    </Box>
                </Box>
            </Dialog>
        </Box>
    )
}
export default ArtBox;