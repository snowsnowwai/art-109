const webcamVideo = document.querySelector("#webcam")

async function startWebcam(){
    try {
        const stream = await navigator.mediaDevvices.getUserMedia({
            video: true,
            audio: false
        })

        webcamVideo.srcObject = stream;

    } catch (error) {
        console.log("error accessing webcam", error);
    }
}

startWebcam();