// Global variables
let currentMode = null;
let webcamStream = null;
let isDetecting = false;
let detectionInterval = null;
let frameCount = 0;
let lastFrameTime = Date.now();

// DOM elements
const uploadBtn = document.getElementById('uploadBtn');
const webcamBtn = document.getElementById('webcamBtn');
const uploadSection = document.getElementById('uploadSection');
const webcamSection = document.getElementById('webcamSection');
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const previewArea = document.getElementById('previewArea');
const previewImage = document.getElementById('previewImage');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsArea = document.getElementById('resultsArea');
const resultImage = document.getElementById('resultImage');
const emotionResults = document.getElementById('emotionResults');
const loadingOverlay = document.getElementById('loadingOverlay');
const webcam = document.getElementById('webcam');
const overlay = document.getElementById('overlay');
const startWebcam = document.getElementById('startWebcam');
const stopWebcam = document.getElementById('stopWebcam');
const webcamResults = document.getElementById('webcamResults');
const faceCount = document.getElementById('faceCount');
const frameRate = document.getElementById('frameRate');

// Event listeners
uploadBtn.addEventListener('click', () => switchMode('upload'));
webcamBtn.addEventListener('click', () => switchMode('webcam'));

// File upload events
uploadArea.addEventListener('dragover', handleDragOver);
uploadArea.addEventListener('drop', handleDrop);
uploadArea.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);
analyzeBtn.addEventListener('click', analyzeImage);

// Webcam events
startWebcam.addEventListener('click', startWebcamDetection);
stopWebcam.addEventListener('click', stopWebcamDetection);

// Mode switching
function switchMode(mode) {
    currentMode = mode;
    
    // Hide all sections
    uploadSection.classList.add('hidden');
    webcamSection.classList.add('hidden');
    
    // Reset button styles
    uploadBtn.classList.remove('bg-purple-700', 'text-white');
    uploadBtn.classList.add('bg-white', 'text-purple-700');
    webcamBtn.classList.remove('bg-purple-700', 'text-white');
    webcamBtn.classList.add('bg-white', 'text-purple-700');
    
    // Show selected section and update button
    if (mode === 'upload') {
        uploadSection.classList.remove('hidden');
        uploadBtn.classList.remove('bg-white', 'text-purple-700');
        uploadBtn.classList.add('bg-purple-700', 'text-white');
    } else if (mode === 'webcam') {
        webcamSection.classList.remove('hidden');
        webcamBtn.classList.remove('bg-white', 'text-purple-700');
        webcamBtn.classList.add('bg-purple-700', 'text-white');
    }
}

// File handling
function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('border-purple-500', 'bg-purple-50');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('border-purple-500', 'bg-purple-50');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please select an image file', 'error');
        return;
    }
    
    // Validate file size (16MB)
    if (file.size > 16 * 1024 * 1024) {
        showNotification('File size must be less than 16MB', 'error');
        return;
    }
    
    // Preview image
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        uploadArea.classList.add('hidden');
        previewArea.classList.remove('hidden');
        resultsArea.classList.add('hidden');
    };
    reader.readAsDataURL(file);
}

// Image analysis
async function analyzeImage() {
    showLoading(true);
    
    try {
        const imageData = previewImage.src;
        
        const response = await fetch('/detect_emotion', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ image: imageData })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            displayResults(result);
        } else {
            showNotification(result.error || 'Analysis failed', 'error');
        }
    } catch (error) {
        showNotification('Network error: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function displayResults(result) {
    // Display processed image
    resultImage.innerHTML = `<img src="${result.image}" class="w-full rounded-lg shadow-lg" alt="Processed image">`;
    
    // Display emotion results
    emotionResults.innerHTML = '';
    
    if (result.faces.length === 0) {
        emotionResults.innerHTML = '<div class="text-center text-gray-500 py-4">No faces detected</div>';
    } else {
        result.faces.forEach((face, index) => {
            const emotionCard = createEmotionCard(face, index + 1);
            emotionResults.appendChild(emotionCard);
        });
    }
    
    resultsArea.classList.remove('hidden');
}

function createEmotionCard(face, faceNumber) {
    const card = document.createElement('div');
    card.className = 'bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4 shadow-md fade-in';
    
    const confidenceColor = face.confidence > 0.7 ? 'text-green-600' : 
                          face.confidence > 0.5 ? 'text-yellow-600' : 'text-red-600';
    
    card.innerHTML = `
        <div class="flex items-center justify-between mb-2">
            <h5 class="font-semibold text-gray-700">Face ${faceNumber}</h5>
            <span class="text-sm text-gray-500">Position: (${face.position.x}, ${face.position.y})</span>
        </div>
        <div class="flex items-center justify-between">
            <span class="text-2xl font-bold text-purple-700">${face.emotion}</span>
            <span class="${confidenceColor} font-semibold">${(face.confidence * 100).toFixed(1)}%</span>
        </div>
        <div class="mt-2">
            <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500" 
                     style="width: ${face.confidence * 100}%"></div>
            </div>
        </div>
    `;
    
    return card;
}

// Webcam functions
async function startWebcamDetection() {
    try {
        // Get webcam stream
        webcamStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640 },
                height: { ideal: 480 }
            } 
        });
        
        webcam.srcObject = webcamStream;
        
        // Wait for video to be ready
        webcam.onloadedmetadata = () => {
            // Set canvas dimensions
            overlay.width = webcam.videoWidth;
            overlay.height = webcam.videoHeight;
            
            // Start detection
            isDetecting = true;
            startWebcam.disabled = true;
            stopWebcam.disabled = false;
            
            // Start detection loop
            detectEmotionsWebcam();
        };
        
    } catch (error) {
        showNotification('Camera access denied: ' + error.message, 'error');
    }
}

function stopWebcamDetection() {
    isDetecting = false;
    
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
    }
    
    if (detectionInterval) {
        clearInterval(detectionInterval);
        detectionInterval = null;
    }
    
    webcam.srcObject = null;
    
    // Clear overlay
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    
    // Reset UI
    startWebcam.disabled = false;
    stopWebcam.disabled = true;
    webcamResults.innerHTML = `
        <div class="text-center text-gray-500 py-8">
            <i class="fas fa-user-circle text-6xl mb-4"></i>
            <p>Start camera to begin detection</p>
        </div>
    `;
    faceCount.textContent = '0';
    frameRate.textContent = '0 FPS';
}

async function detectEmotionsWebcam() {
    if (!isDetecting) return;
    
    try {
        // Create canvas to capture current frame
        const canvas = document.createElement('canvas');
        canvas.width = webcam.videoWidth;
        canvas.height = webcam.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(webcam, 0, 0);
        
        // Convert to base64
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        
        // Send to server for analysis
        const response = await fetch('/detect_emotion', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ image: imageData })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            displayWebcamResults(result);
            updateFrameRate();
        }
        
    } catch (error) {
        console.error('Webcam detection error:', error);
    }
    
    // Continue detection loop
    if (isDetecting) {
        setTimeout(() => detectEmotionsWebcam(), 100); // 10 FPS
    }
}

function displayWebcamResults(result) {
    // Update face count
    faceCount.textContent = result.count;
    
    // Clear previous results
    webcamResults.innerHTML = '';
    
    if (result.faces.length === 0) {
        webcamResults.innerHTML = `
            <div class="text-center text-gray-500 py-4">
                <i class="fas fa-search text-4xl mb-2"></i>
                <p>No faces detected</p>
            </div>
        `;
    } else {
        result.faces.forEach((face, index) => {
            const emotionCard = createWebcamEmotionCard(face, index + 1);
            webcamResults.appendChild(emotionCard);
        });
    }
    
    // Draw overlay on video
    drawOverlay(result);
}

function createWebcamEmotionCard(face, faceNumber) {
    const card = document.createElement('div');
    card.className = 'bg-gradient-to-r from-blue-100 to-green-100 rounded-lg p-3 shadow-md pulse-animation';
    
    const confidenceColor = face.confidence > 0.7 ? 'text-green-600' : 
                          face.confidence > 0.5 ? 'text-yellow-600' : 'text-red-600';
    
    // Get emotion emoji
    const emotionEmoji = getEmotionEmoji(face.emotion);
    
    card.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
                <span class="text-2xl">${emotionEmoji}</span>
                <div>
                    <div class="font-semibold text-gray-700">Face ${faceNumber}</div>
                    <div class="text-sm font-bold text-blue-700">${face.emotion}</div>
                </div>
            </div>
            <div class="text-right">
                <span class="${confidenceColor} font-bold">${(face.confidence * 100).toFixed(0)}%</span>
            </div>
        </div>
    `;
    
    return card;
}

function getEmotionEmoji(emotion) {
    const emojis = {
        'Happy': '😊',
        'Sad': '😢',
        'Angry': '😠',
        'Fear': '😨',
        'Surprise': '😲',
        'Disgust': '🤢',
        'Neutral': '😐',
        'Face Detected': '👤'
    };
    return emojis[emotion] || '😐';
}

function drawOverlay(result) {
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    
    // Scale factors
    const scaleX = overlay.width / webcam.videoWidth;
    const scaleY = overlay.height / webcam.videoHeight;
    
    result.faces.forEach(face => {
        const x = face.position.x * scaleX;
        const y = face.position.y * scaleY;
        const width = face.position.width * scaleX;
        const height = face.position.height * scaleY;
        
        // Draw rectangle
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);
        
        // Draw emotion label
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(x, y - 25, width, 25);
        ctx.fillStyle = '#000000';
        ctx.font = '16px Arial';
        ctx.fillText(`${face.emotion} (${(face.confidence * 100).toFixed(0)}%)`, x + 5, y - 5);
    });
}

function updateFrameRate() {
    frameCount++;
    const currentTime = Date.now();
    const elapsed = currentTime - lastFrameTime;
    
    if (elapsed >= 1000) {
        const fps = Math.round((frameCount * 1000) / elapsed);
        frameRate.textContent = `${fps} FPS`;
        frameCount = 0;
        lastFrameTime = currentTime;
    }
}

// UI utilities
function showLoading(show) {
    if (show) {
        loadingOverlay.classList.remove('hidden');
    } else {
        loadingOverlay.classList.add('hidden');
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 fade-in ${
        type === 'error' ? 'bg-red-500 text-white' : 
        type === 'success' ? 'bg-green-500 text-white' : 
        'bg-blue-500 text-white'
    }`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${
                type === 'error' ? 'fa-exclamation-circle' : 
                type === 'success' ? 'fa-check-circle' : 
                'fa-info-circle'
            } mr-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Set default mode to upload
    switchMode('upload');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
    }
});
