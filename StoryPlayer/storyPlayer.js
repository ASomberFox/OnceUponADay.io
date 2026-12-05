// Show loading screen



/**
 * Load Story Data
 */
var frameIndex = 0;     // The current story frame.
var preloadList = [];   // List of all assets to preload.
var summaryData = [];
var storyFrames = [];   // Story data for each frame.
var scriptData = [];  // Script data for each frame.
var storyAssets = new Map();   // List of all story assets.
var characterList = []; // List of all character elements in the story.
var layerList = [];
var isTyping = false;
var blocked = false;
var backPage = localStorage.getItem('backPage');

function loadStory(script_path) {
    fetch(script_path)  // Fetch the script path.
        .then(response => response.json())  // Extract the data from the JSON file.
        .then(data => {

            console.log("Story frames: " + data.storyFrames);
            document.title = data.summary.Episode;  // Set the document title.

            preloadList = data.preload;         // Store the preload file data.
            console.log("Story assets: " + data.preload);

            let charCount = 0;
            let layerCount = 0;
            preloadList.forEach((obj) => {      // Load the data of each preload file.
                let ele = loadData(obj);
                // Note: Might want to add a charslot size variable to the JSON, so if the story needs more than 3 characters on screen at once,
                //      it can be set higher, default it should be set to 3.
                if (ele.className == 'character') {     // Add any assets marked as characters for a set to make target elements.
                    let genericChar = loadData({"type" : "character",
                                    "name" : "character" + charCount,
                                    "state": "neutral",
                                    "path" : "./imgs/char/missing.png",
                                    "transformation" : "translate(-50%, -50%)"});
                    $('Container').appendChild(genericChar);
                    characterList.push(genericChar);
                    charCount += 1;
                }

                // Note: Might want to add a layer size variable to the JSON, as most stories will not ever need layers, so
                //      only add layers when needed.
                if (ele.className == 'layer') {     // Add any assets marked as characters for a set to make target elements.
                    let genericLayer = loadData({"type" : "layer",
                                    "name" : "layer" + layerCount,
                                    "state": "neutral",
                                    "path" : "./imgs/char/missing.png",
                                    "transformation" : "translate(-50%, -50%)"});
                    $('Items').appendChild(genericLayer);
                    layerList.push(genericLayer);
                    layerCount += 1;
                }
                storyAssets.set(ele.id, ele);
            });            

            summaryData = data.summary;
            $('Chapter').textContent = summaryData.Chapter;
            $('Episode').textContent = summaryData.Episode;
            $('Series').textContent = summaryData.Series;
            $('Summary-Text').textContent = summaryData.Summary;

            $('Watermark').textContent = data.watermark;

            storyFrames = data.storyFrames;     // Store the story frames.

            return fetch(data.script)  // Fetch the script path.
        })
        .then(response => response.text())  // Extract the data from the text file.
        .then(script => {
            scriptData = script.split("\n");  // Split the script into lines.
        })
        .then(() => {
            console.log("Loading Complete!");
        })
        .then(() => {
            // Hide the loading screen.
            let anim = $('LS').animate([{opacity: 1}, {opacity: 0}],{duration: 500, fill: 'forwards'});
            anim.finished.then(() => {
                $('LS').style.visibility = 'hidden';
            })
        })
        .then(() => {    
            // Start the story.
            return new Promise((resolve) => {setTimeout(() => {resolve();}, 1500);
        });})
        .then(() => {(nextFrame())});
}

// 
function playStory() {

}

function nextFrame() {
    if (!blocked) {
        if (!isTyping) {
            console.log("Playing Frame: " + frameIndex);
            
            let target = storyFrames[frameIndex];

            // For each element in array, draw the frame then pass the next element into .then
            target.operations.reduce((a, c) => a
                                            .then(() => 
                                                storyFunctions.get(c.function)(...c.param)), Promise.resolve())
                                            // Drawframe or storyFunctions should all return a Promise

            console.log("Displaying Frame: " + frameIndex);
            frameIndex++;

            // If complete bring up loading screen
            // This is temp:
            if (frameIndex >= storyFrames.length) {
                endStory();
            }
        }
        else {
            isTyping = false;
        }
    }
}

function setScreenState() {
    $('Fullscreen').style.visibility = (document.fullscreenElement) ? 'hidden' : 'visible';
    $('Minscreen').style.visibility = (document.fullscreenElement) ? 'visible' : 'hidden';
}

function changeScreenState() {
    if (document.fullscreenElement) {
        document.exitFullscreen()
        .then(() => {setScreenState()});
    }
    else {
        document.documentElement.requestFullscreen()
        .then(() => {setScreenState()});
    }
}

// Enables play by spacebar
window.addEventListener('keydown', function(event) {
    if (event.key == ' ') {
        nextFrame();
    }
})

// Run Scritps
setScreenState();
loadStory(localStorage.getItem('script_path'));



// reference wait for event
// function waitForEvent(target, eventName) {
//   return new Promise((resolve) => {
//     target.addEventListener(eventName, resolve, { once: true });
//   });
// }

// // Usage inside an async function:
// async function handleUserFlow() {
//   const button = document.querySelector("#submit-btn");
  
//   console.log("Waiting for click...");
//   const event = await waitForEvent(button, "click");
  
//   console.log("Button clicked!", event);
// }

